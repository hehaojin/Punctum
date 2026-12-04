from __future__ import annotations
import json
from pathlib import Path
import torch
from .base import image_layers_to_grid, strict_vision_load


def _load_safetensors(paths):
    from safetensors import safe_open

    state = {}
    for path in paths:
        with safe_open(str(path), framework="pt", device="cpu") as handle:
            for key in handle.keys():
                if key in state:
                    raise RuntimeError(f"duplicate shard tensor: {key}")
                state[key] = handle.get_tensor(key)
    return state


class HFImageEncoder:
    def __init__(self, spec, root: Path, device):
        from transformers import CLIPVisionConfig, CLIPVisionModel

        self.spec, self.device = spec, device
        weight, folder = spec.files(root)
        config_path = folder / "config.json"
        if not config_path.is_file():
            raise FileNotFoundError(
                f"{spec.name}: config.json required beside weight: {config_path}"
            )
        cfg = json.loads(config_path.read_text(encoding="utf-8"))
        vision = cfg.get("vision_config", cfg)
        config = CLIPVisionConfig(**vision)
        self.model = CLIPVisionModel(config)
        actual = (
            int(config.image_size),
            int(config.patch_size),
            int(config.hidden_size),
            int(config.num_hidden_layers),
        )
        expected = (spec.size, spec.patch, spec.dim, max(spec.layers) + 1)
        if actual != expected:
            raise RuntimeError(
                f"{spec.name}: config={actual}, required={expected}; cannot reinterpret downloaded weights"
            )
        if not weight.is_file():
            raise FileNotFoundError(weight)
        raw = _load_safetensors([weight])
        own = self.model.state_dict()
        prefixes = (
            "module.",
            "model.",
            "visual.",
            "vision_model.",
            "module.vision_model.",
            "model.vision_model.",
            "",
        )
        variants = []
        for prefix in prefixes:
            candidate = (
                {
                    k.removeprefix(prefix): v
                    for k, v in raw.items()
                    if k.startswith(prefix)
                }
                if prefix
                else raw
            )
            count = sum(
                v.numel()
                for k, v in candidate.items()
                if k in own and tuple(v.shape) == tuple(own[k].shape)
            )
            variants.append((count, prefix, candidate))
        count, prefix, state = max(variants, key=lambda item: item[0])
        if count == 0:
            raise RuntimeError(
                f"{spec.name}: no vision tensors matched HuggingFace config; check local config and weight family"
            )
        self.load_report = strict_vision_load(
            self.model, state, required_prefix=("vision_model.",)
        )
        self.load_report["selected_prefix"] = prefix
        del raw, state, variants
        self.model.to(device).eval().requires_grad_(False)
        processor_file = folder / "preprocessor_config.json"
        if not processor_file.is_file():
            raise FileNotFoundError(
                f"{spec.name}: {processor_file} required for native mean/std"
            )
        processor = json.loads(processor_file.read_text(encoding="utf-8"))
        default_mean = (0.48145466, 0.4578275, 0.40821073)
        default_std = (0.26862954, 0.26130258, 0.27577711)
        self.mean = torch.tensor(
            processor.get("image_mean", default_mean), device=device
        ).view(1, 3, 1, 1)
        self.std = torch.tensor(
            processor.get("image_std", default_std), device=device
        ).view(1, 3, 1, 1)
        if (self.std <= 0).any():
            raise RuntimeError("invalid image normalization standard deviation")

    @torch.inference_mode()
    def extract(self, frames):
        chunks = []
        for clip in ((frames - self.mean) / self.std).split(self.spec.frame_batch):
            output = self.model(
                pixel_values=clip, output_hidden_states=True, return_dict=True
            )
            layers = []
            for index in self.spec.layers:
                value = output.hidden_states[index + 1]
                side = self.spec.size // self.spec.patch
                prefix = value.shape[1] - side**2
                if prefix not in (0, 1):
                    raise RuntimeError(
                        f"{self.spec.name}: invalid visual prefix {prefix}"
                    )
                layers.append(value[:, prefix:].float())
            chunks.append(layers)
        return image_layers_to_grid(chunks, self.spec)

    def visual_parameters(self):
        return sum(p.numel() for p in self.model.parameters())
