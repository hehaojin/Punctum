from __future__ import annotations

import hashlib
import importlib
import sys
import types

import torch

from .base import canonicalize, strict_vision_load


def load_vision_class(source):
    module_dir = (
        source
        / "InternVideo2"
        / "multi_modality"
        / "models"
        / "backbones"
        / "internvideo2"
    )
    for filename in ("internvideo2.py", "pos_embed.py"):
        if not (module_dir / filename).is_file():
            raise FileNotFoundError(
                f"InternVideo2 official source missing: {module_dir / filename}"
            )

    name = (
        "_punctum_internvideo2_"
        + hashlib.sha256(str(module_dir.resolve()).encode()).hexdigest()[:16]
    )
    if name not in sys.modules:
        package = types.ModuleType(name)
        package.__path__ = [str(module_dir)]
        package.__package__ = name
        sys.modules[name] = package

        unused = types.ModuleType(name + ".flash_attention_class")

        class UnavailableFlashAttention(torch.nn.Module):
            def __init__(self, *args, **kwargs):
                raise RuntimeError(
                    "flash attention path was used despite use_flash_attn=False"
                )

        unused.FlashAttention = UnavailableFlashAttention
        sys.modules[unused.__name__] = unused

    upstream = importlib.import_module(name + ".internvideo2")
    return upstream.PretrainInternVideo2


class InternVideo2:
    def __init__(self, spec, root, device):
        self.spec, self.device = spec, device
        weight, source = spec.files(root)
        PretrainInternVideo2 = load_vision_class(source)
        self.model = PretrainInternVideo2(
            img_size=224,
            patch_size=14,
            embed_dim=1408,
            depth=40,
            num_heads=16,
            mlp_ratio=48 / 11,
            num_frames=4,
            tubelet_size=1,
            use_flash_attn=False,
            use_fused_rmsnorm=False,
            use_fused_mlp=False,
            sep_image_video_pos_embed=True,
        )
        raw = torch.load(weight, map_location="cpu", weights_only=False)
        state = raw.get("model", raw.get("module", raw))
        if not isinstance(state, dict):
            raise RuntimeError("InternVideo2 checkpoint has no model state dict")
        own = self.model.state_dict()
        options = []
        for prefix in ("module.vision_encoder.", "vision_encoder.", "module.", ""):
            candidate = (
                {
                    k.removeprefix(prefix): v
                    for k, v in state.items()
                    if k.startswith(prefix)
                }
                if prefix
                else state
            )
            matches = sum(
                v.numel()
                for k, v in candidate.items()
                if k in own and tuple(v.shape) == tuple(own[k].shape)
            )
            options.append((matches, candidate, prefix))
        _, selected, prefix = max(options, key=lambda item: item[0])
        self.load_report = strict_vision_load(
            self.model,
            selected,
            required_prefix=("patch_embed.", "blocks.", "pos_embed"),
        )
        self.load_report["prefix"] = prefix
        del state, raw, selected, options
        self.model.to(device).eval().requires_grad_(False)

    @torch.inference_mode()
    def extract(self, frames):
        mean = frames.new_tensor((0.485, 0.456, 0.406))[None, :, None, None]
        std = frames.new_tensor((0.229, 0.224, 0.225))[None, :, None, None]
        depths = [[] for _ in range(4)]
        for clip in ((frames - mean) / std).split(4):
            collected, hooks = {}, []
            for index in self.spec.layers:

                def capture(_mod, _inp, out, key=index):
                    collected[key] = out[0] if isinstance(out, (tuple, list)) else out

                hooks.append(self.model.blocks[index].register_forward_hook(capture))
            try:
                self.model(
                    clip.permute(1, 0, 2, 3)[None].contiguous(),
                    mask=None,
                    use_image=False,
                )
            finally:
                for hook in hooks:
                    hook.remove()
            if set(collected) != set(self.spec.layers):
                raise RuntimeError(
                    f"InternVideo2 forward skipped blocks: {list(collected)}"
                )
            for depth, index in enumerate(self.spec.layers):
                hidden = collected[index]
                if hidden.ndim == 3 and hidden.shape[0] == 1:
                    hidden = hidden[0]
                if (
                    hidden.ndim != 2
                    or hidden.shape[0] not in (1024, 1025)
                    or hidden.shape[-1] != self.spec.dim
                ):
                    raise RuntimeError(
                        f"InternVideo2 block {index} invalid shape: {tuple(hidden.shape)}"
                    )
                depths[depth].append(hidden[-1024:].float().reshape(4, 16, 16, -1))
        return [
            canonicalize(torch.cat(level, dim=0), self.spec.dim) for level in depths
        ]

    def visual_parameters(self):
        return sum(p.numel() for p in self.model.parameters())
