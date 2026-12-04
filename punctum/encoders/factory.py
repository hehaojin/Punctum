from __future__ import annotations

from importlib import import_module
from pathlib import Path

from . import ENCODERS
from .base import Spec
from ..runtime import precision

DEPTHS = (9, 19, 29, 39)
NATIVE = {
    "dinov2": ("dinov2", "DINOv2", 336, 14, DEPTHS, 1536, "image", 4),
    "ijepa": ("ijepa", "IJEPA", 384, 16, DEPTHS, 1408, "image", 2),
    "openclip": ("generic_hf", "HFImageEncoder", 224, 14, DEPTHS, 1408, "image", 4),
    "internvideo2": ("internvideo2", "InternVideo2", 224, 14, DEPTHS, 1408, "video", 4),
    "videomaev2": ("videomaev2", "VideoMAEv2", 224, 14, DEPTHS, 1408, "video", 16),
    "xclip": ("xclip", "XCLIP", 224, 14, (5, 11, 17, 23), 1024, "video", 8),
}


def build(name, checkpoint, source=None, device="cuda:0"):
    if name not in ENCODERS:
        raise ValueError(f"Unknown encoder: {name}")
    checkpoint = Path(checkpoint).expanduser()
    checkpoint = checkpoint.parent.resolve(strict=True) / checkpoint.name
    if not checkpoint.is_file():
        raise ValueError(f"Expected a checkpoint file: {checkpoint}")
    if source is None:
        if name not in {"openclip", "videomaev2"}:
            raise ValueError(f"{name} requires --source")
        source = checkpoint.parent
    source = Path(source).expanduser().resolve(strict=True)
    if not source.is_dir():
        raise ValueError(f"Expected an encoder source or snapshot directory: {source}")
    if name == "vjepa2b":
        from ..backbone import Backbone

        return Backbone(source, checkpoint, device=device)
    module, class_name, *geometry = NATIVE[name]
    spec = Spec(name, str(checkpoint), str(source), *geometry)
    encoder_type = getattr(import_module(f".{module}", __package__), class_name)
    precision()
    encoder = encoder_type(spec, source, device)
    encoder.model.float().eval().requires_grad_(False)
    return encoder
