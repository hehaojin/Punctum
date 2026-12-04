from __future__ import annotations

import json
from pathlib import Path

import torch

from .base import canonicalize, strict_vision_load
from .generic_hf import _load_safetensors


class VideoMAEv2:
    def __init__(self, spec, root: Path, device):
        from transformers import AutoConfig, AutoModel

        self.spec, self.device = spec, device
        weight, folder = spec.files(root)
        for filename in (
            "config.json",
            "preprocessor_config.json",
            "modeling_config.py",
            "modeling_videomaev2.py",
        ):
            if not (folder / filename).is_file():
                raise FileNotFoundError(folder / filename)
        config = AutoConfig.from_pretrained(
            str(folder), local_files_only=True, trust_remote_code=True
        )
        self.model = AutoModel.from_config(config, trust_remote_code=True)
        cfg = config.model_config
        geometry = (
            int(cfg["img_size"]),
            int(cfg["patch_size"]),
            int(cfg["num_frames"]),
            int(cfg["tubelet_size"]),
            int(cfg["embed_dim"]),
            int(cfg["depth"]),
        )
        expected = (spec.size, spec.patch, 16, 2, spec.dim, max(spec.layers) + 1)
        if geometry != expected:
            raise RuntimeError(
                f"VideoMAEv2 config geometry {geometry} differs from expected {expected}"
            )

        shards = sorted(folder.glob("*safetensors"))
        if not shards or weight not in shards:
            raise FileNotFoundError(f"VideoMAEv2 shard not found: {weight}")
        raw = _load_safetensors(shards)
        own = self.model.state_dict()
        options = []
        for prefix in ("module.", "backbone.", ""):
            candidate = (
                {
                    k.removeprefix(prefix): v
                    for k, v in raw.items()
                    if k.startswith(prefix)
                }
                if prefix
                else raw
            )
            score = sum(
                v.numel()
                for k, v in candidate.items()
                if k in own and tuple(v.shape) == tuple(own[k].shape)
            )
            options.append((score, prefix, candidate))
        _, prefix, selected = max(options, key=lambda item: item[0])
        self.load_report = strict_vision_load(
            self.model,
            selected,
            required_prefix=("model.blocks.", "model.patch_embed.", "model.pos_embed"),
        )
        self.load_report["prefix"] = prefix
        del raw, selected, options
        self.model.to(device).eval().requires_grad_(False)

        processor = json.loads(
            (folder / "preprocessor_config.json").read_text(encoding="utf-8")
        )
        self.mean = torch.tensor(
            processor.get("image_mean", (0.5, 0.5, 0.5)), device=device
        ).view(1, 3, 1, 1)
        self.std = torch.tensor(
            processor.get("image_std", (0.5, 0.5, 0.5)), device=device
        ).view(1, 3, 1, 1)
        if (self.std <= 0).any():
            raise RuntimeError("VideoMAEv2 image normalization std must be positive")

    @torch.inference_mode()
    def extract(self, frames):
        normalized = (frames - self.mean) / self.std
        levels = [[] for _ in range(4)]
        for clip in normalized.split(16):
            if clip.shape[0] != 16:
                raise RuntimeError("VideoMAEv2 requires exactly 16 frames per clip")
            collected, hooks = {}, []
            for index in self.spec.layers:

                def capture(_mod, _inp, out, key=index):
                    collected[key] = out[0] if isinstance(out, (tuple, list)) else out

                hooks.append(
                    self.model.model.blocks[index].register_forward_hook(capture)
                )
            try:
                self.model(pixel_values=clip.permute(1, 0, 2, 3)[None].contiguous())
            finally:
                for hook in hooks:
                    hook.remove()
            if set(collected) != set(self.spec.layers):
                raise RuntimeError(
                    f"VideoMAEv2 forward skipped blocks: {list(collected)}"
                )
            for depth, index in enumerate(self.spec.layers):
                hidden = collected[index]
                if hidden.ndim != 3 or hidden.shape != (1, 2048, self.spec.dim):
                    raise RuntimeError(
                        f"VideoMAEv2 block {index} invalid shape: {tuple(hidden.shape)}"
                    )
                levels[depth].append(
                    hidden[0].float().reshape(8, 16, 16, self.spec.dim)
                )
        return [
            canonicalize(torch.cat(level, dim=0), self.spec.dim) for level in levels
        ]

    def visual_parameters(self):
        return sum(p.numel() for p in self.model.parameters())
