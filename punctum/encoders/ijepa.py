from __future__ import annotations
import sys
import torch
from .base import image_layers_to_grid, strict_vision_load


class IJEPA:
    def __init__(self, spec, root, device):
        self.spec, self.device = spec, device
        weight, source = spec.files(root)
        sys.path.insert(0, str(source))
        from src.models.vision_transformer import vit_giant

        self.model = vit_giant(img_size=[384], patch_size=16)
        raw = torch.load(weight, map_location="cpu", weights_only=False)
        state = raw.get("target_encoder", raw.get("encoder", raw))
        state = {
            str(k).removeprefix("module."): v
            for k, v in state.items()
            if not str(k).endswith("pos_embed")
        }
        self.load_report = strict_vision_load(
            self.model, state, allow_missing=("pos_embed",)
        )
        del raw, state
        self.model.to(device).eval().requires_grad_(False)

    @torch.inference_mode()
    def extract(self, frames):
        chunks = []
        mean = frames.new_tensor((0.485, 0.456, 0.406))[None, :, None, None]
        std = frames.new_tensor((0.229, 0.224, 0.225))[None, :, None, None]
        for clip in ((frames - mean) / std).split(self.spec.frame_batch):
            collected = {}
            hooks = []
            for idx in self.spec.layers:

                def capture(_m, _i, o, index=idx):
                    collected[index] = o

                hooks.append(self.model.blocks[idx].register_forward_hook(capture))
            try:
                self.model(clip)
            finally:
                for hook in hooks:
                    hook.remove()
            if set(collected) != set(self.spec.layers):
                raise RuntimeError("I-JEPA missing an intermediate block")
            chunks.append(
                [self.model.norm(collected[i]).float() for i in self.spec.layers]
            )
        return image_layers_to_grid(chunks, self.spec)

    def visual_parameters(self):
        return sum(p.numel() for p in self.model.parameters())
