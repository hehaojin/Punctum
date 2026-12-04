from __future__ import annotations
import sys
import torch
from .base import image_layers_to_grid


class DINOv2:
    def __init__(self, spec, root, device):
        self.spec, self.device = spec, device
        weight, source = spec.files(root)
        sys.path.insert(0, str(source))
        from dinov2.models.vision_transformer import vit_giant2

        self.model = vit_giant2(
            img_size=518,
            patch_size=14,
            init_values=1.0,
            ffn_layer="swiglufused",
            block_chunks=0,
            num_register_tokens=4,
            interpolate_antialias=True,
            interpolate_offset=0.0,
        )
        payload = torch.load(weight, map_location="cpu", weights_only=False)
        state = payload.get("model", payload)
        state = {str(k).removeprefix("module."): v for k, v in state.items()}
        self.model.load_state_dict(state, strict=True)
        del payload, state
        self.model.to(device).eval().requires_grad_(False)

    @torch.inference_mode()
    def extract(self, frames):
        mean = frames.new_tensor((0.485, 0.456, 0.406))[None, :, None, None]
        std = frames.new_tensor((0.229, 0.224, 0.225))[None, :, None, None]
        normalized = (frames - mean) / std
        chunks = []
        for clip in normalized.split(self.spec.frame_batch):
            out = self.model.get_intermediate_layers(
                clip,
                n=list(self.spec.layers),
                reshape=False,
                return_class_token=False,
                norm=True,
            )
            if len(out) != 4:
                raise RuntimeError("DINOv2 did not return all 4 depths")
            chunks.append([v.float() for v in out])
        return image_layers_to_grid(chunks, self.spec)

    def visual_parameters(self):
        return sum(p.numel() for p in self.model.parameters())
