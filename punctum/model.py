from __future__ import annotations
from contextlib import contextmanager
from collections.abc import Mapping
import torch
from torch import nn
from torch.nn import functional as F

LAYERS = (11, 23, 37, 47)


@contextmanager
def initialization_seed(seed):
    with torch.random.fork_rng(devices=[]):
        torch.manual_seed(int(seed))
        yield


def checkpoint_state(payload):
    for key in ("model", "state_dict", "model_state_dict"):
        if isinstance(payload.get(key), Mapping):
            return payload[key]
    if payload and all(isinstance(value, torch.Tensor) for value in payload.values()):
        return payload
    raise ValueError("Checkpoint does not contain a model state")


def qformer_config(payload):
    args = payload.get("args", {})
    if not isinstance(args, Mapping):
        args = vars(args)
    config = payload.get("model_config", {})
    if not isinstance(config, Mapping):
        config = vars(config)
    result = dict(
        hidden_size=768,
        num_hidden_layers=12,
        num_attention_heads=12,
        intermediate_size=3072,
        encoder_hidden_size=1408,
        hidden_dropout_prob=0.1,
        attention_probs_dropout_prob=0.1,
        cross_attention_frequency=2,
    )
    aliases = {
        "hidden_size": "hidden_size",
        "num_hidden_layers": "num_hidden_layers",
        "num_attention_heads": "num_attention_heads",
        "intermediate_size": "intermediate_size",
        "input_dim": "encoder_hidden_size",
        "dropout": "hidden_dropout_prob",
        "cross_attention_frequency": "cross_attention_frequency",
    }
    for old, new in aliases.items():
        if old in args:
            result[new] = args[old]
    if "input_dim" in payload:
        result["encoder_hidden_size"] = payload["input_dim"]
    for old, new in aliases.items():
        if old in config:
            result[new] = config[old]
        if new in config:
            result[new] = config[new]
    state = checkpoint_state(payload)
    if "query_tokens" in state:
        result["hidden_size"] = int(state["query_tokens"].shape[-1])
    result["attention_probs_dropout_prob"] = result["hidden_dropout_prob"]
    return result


def validate_qformer(config):
    expected = dict(
        hidden_size=768,
        num_hidden_layers=12,
        num_attention_heads=12,
        intermediate_size=3072,
        encoder_hidden_size=1408,
        cross_attention_frequency=2,
    )
    for key, value in expected.items():
        if config[key] != value:
            raise ValueError(f"Q-Former {key}: expected {value}, found {config[key]}")


class ResidualAdapter(nn.Module):
    def __init__(self, dimension=1408, bottleneck=32):
        super().__init__()
        self.norm = nn.LayerNorm(dimension)
        self.down = nn.Linear(dimension, bottleneck)
        self.up = nn.Linear(bottleneck, dimension)
        nn.init.zeros_(self.up.weight)
        nn.init.zeros_(self.up.bias)

    def forward(self, value):
        return value.float() + self.up(F.gelu(self.down(self.norm(value.float()))))


class GlobalDepthFusion(nn.Module):
    def __init__(self, dimension=1408):
        super().__init__()
        self.global_norm = nn.LayerNorm(dimension)
        self.global_projection = nn.Linear(dimension, 64)
        self.global_scorer = nn.Linear(64, 1, bias=False)
        nn.init.zeros_(self.global_scorer.weight)

    def forward(self, aligned, global_mean):
        logits = self.global_scorer(
            F.gelu(self.global_projection(self.global_norm(global_mean.float())))
        ).squeeze(-1)[:, :, None]
        weights = logits.expand(aligned.shape[:3]).softmax(1)
        return (weights[:, :, :, None] * aligned.float()).sum(1), weights


class QueryReader(nn.Module):
    def __init__(self, config, body=None):
        super().__init__()
        from transformers.models.blip_2.configuration_blip_2 import Blip2QFormerConfig
        from transformers.models.blip_2.modeling_blip_2 import Blip2QFormerModel

        hf = Blip2QFormerConfig(**config)
        if hasattr(hf, "use_qformer_text_input"):
            hf.use_qformer_text_input = False
        self.qformer = Blip2QFormerModel(hf)
        if body is not None:
            self.qformer.load_state_dict(body, strict=True)
        self.qformer.requires_grad_(False)
        initial = torch.zeros(1, 48, int(config["hidden_size"]))
        nn.init.normal_(initial, mean=0.0, std=getattr(hf, "initializer_range", 0.02))
        self.query_tokens = nn.Parameter(initial[:, :32].detach().clone())

    def hidden(self, tokens, queries, mask):
        return self.qformer(
            query_embeds=queries,
            encoder_hidden_states=tokens,
            encoder_attention_mask=mask,
            output_attentions=False,
            return_dict=True,
        ).last_hidden_state


class PunctumModel(nn.Module):
    def __init__(self, config, seed=2027, body=None, input_dim=1664, selected_tokens=256):
        super().__init__()
        self.reader_config = dict(config)
        self.seed = int(seed)
        self.selected_tokens = int(selected_tokens)
        self.input_dim = int(input_dim)
        encoder_dim = int(config["encoder_hidden_size"])
        hidden = int(config["hidden_size"])
        with initialization_seed(seed + 9101):
            self.visual_bridge = nn.Linear(input_dim, encoder_dim, bias=False)
            nn.init.orthogonal_(self.visual_bridge.weight)
        with initialization_seed(seed + 101):
            self.legacy = QueryReader(config, body)
        self.adapters = nn.ModuleDict()
        for layer in LAYERS:
            with initialization_seed(seed + 1000 + layer):
                self.adapters[str(layer)] = ResidualAdapter(encoder_dim)
        with initialization_seed(seed + 3000):
            self.depth_fusion = GlobalDepthFusion(encoder_dim)
        with initialization_seed(seed + 5100):
            self.legacy.classifier = nn.Sequential(nn.LayerNorm(hidden), nn.Linear(hidden, 2))
        self.legacy.classifier.requires_grad_(False)
        with torch.random.fork_rng(devices=[]):
            torch.random.default_generator.manual_seed(seed + 6101)
            self.classification_head = nn.Sequential(nn.LayerNorm(hidden), nn.Linear(hidden, 1))
        self.force_frozen_eval()

    def force_frozen_eval(self):
        self.legacy.qformer.eval()

    def forward_queries(self, batch, apply_dropout=False, view="clean"):
        if view != "clean":
            raise ValueError(f"Unsupported feature view: {view}")
        if tuple(batch["tokens"].shape[1:]) != (4, self.selected_tokens, self.input_dim):
            raise ValueError(
                f"Expected features with shape [batch, 4, {self.selected_tokens}, {self.input_dim}]"
            )
        if tuple(batch["global_mean"].shape[1:]) != (4, self.input_dim):
            raise ValueError("Expected a complete-grid mean for each of the four layers")
        indices = [0, 1, 2, 3]
        tokens = self.visual_bridge(batch["tokens"][:, indices].float())
        global_mean = self.visual_bridge(batch["global_mean"][:, indices].float())
        aligned = torch.stack(
            [self.adapters[str(layer)](tokens[:, i]) for i, layer in enumerate(LAYERS)], 1
        )
        fused, weights = self.depth_fusion(aligned, global_mean)
        mask = torch.ones(fused.shape[:2], device=fused.device, dtype=torch.long)
        queries = self.legacy.query_tokens.expand(len(fused), -1, -1)
        if self.training and torch.is_grad_enabled():
            from torch.utils.checkpoint import checkpoint

            queries = checkpoint(self.legacy.hidden, fused, queries, mask, use_reentrant=False)
        else:
            queries = self.legacy.hidden(fused, queries, mask)
        logits = self.classification_head(queries.mean(1))
        entropy = -(weights.clamp_min(1e-12) * weights.clamp_min(1e-12).log()).sum(1).mean(1)
        diagnostics = dict(
            query_logits=logits[:, None, :].expand(-1, queries.shape[1], -1),
            layer_weights=weights.mean(2),
            layer_entropy=entropy,
            encoder_keep_fraction=torch.ones(len(queries), device=queries.device),
        )
        return logits, queries, diagnostics

    def forward(self, batch, apply_dropout=False, view="clean"):
        return self.forward_queries(batch, apply_dropout, view)[0]


def from_initialization(payload, seed=2027):
    config = qformer_config(payload)
    validate_qformer(config)
    state = checkpoint_state(payload)
    body = {
        name[len("qformer.") :]: value
        for name, value in state.items()
        if name.startswith("qformer.")
    }
    if not body:
        raise ValueError("Initialization checkpoint has no qformer.* weights")
    return PunctumModel(config, seed=seed, body=body)


def trainable_state(model):
    return {
        name: value.detach().cpu()
        for name, value in model.state_dict().items()
        if not name.startswith("legacy.qformer.")
    }


def load_trainable(model, state):
    incompatible = model.load_state_dict(dict(state), strict=False)
    allowed = [name for name in model.state_dict() if name.startswith("legacy.qformer.")]
    if incompatible.unexpected_keys or sorted(incompatible.missing_keys) != sorted(allowed):
        raise ValueError(f"Model checkpoint keys differ: {incompatible}")


def svm_loss(model, feature, target, train_samples, regularization=1.0):
    if int(train_samples) < 1 or float(regularization) <= 0:
        raise ValueError("SVM reference count and regularization must be positive")
    logits, _, _ = model.forward_queries(feature, apply_dropout=True)
    margin = logits.float().reshape(-1)
    signed = target.float() * 2 - 1
    hinge = F.relu(1 - signed * margin).square().mean()
    penalty = model.classification_head[-1].weight.float().square().sum() / (
        2 * float(regularization) * int(train_samples)
    )
    total = hinge + penalty
    return total, dict(
        squared_hinge=float(hinge.detach()),
        svm_l2=float(penalty.detach()),
        total=float(total.detach()),
    )
