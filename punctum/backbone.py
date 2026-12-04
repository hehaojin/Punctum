from __future__ import annotations

import contextlib
import gc
import hashlib
import os
from pathlib import Path
import sys
import tempfile

import numpy as np
import torch
from torch.nn import functional as F

from .selection import FEATURE_DIM, GRID_TOKENS, select_features

LAYERS = (11, 23, 37, 47)


def video_reader(path):
    import decord

    reader = decord.VideoReader(str(path), ctx=decord.cpu(0))
    if len(reader) < 1:
        raise ValueError(f"Video contains no decodable frame: {path}")
    fps = float(reader.get_avg_fps())
    if not np.isfinite(fps) or fps <= 0:
        fps = 25.0
    return reader, fps, max((len(reader) - 1) / fps, 1.0 / fps)


def uniform_indices(length):
    if length < 1:
        raise ValueError("Cannot sample an empty video")
    return np.rint(np.linspace(0, max(length - 1, 0), 64)).astype(np.int64)


def decode(reader, indices):
    frames = reader.get_batch(indices).asnumpy()
    return torch.from_numpy(frames).permute(0, 3, 1, 2).float().div_(255.0)


def resize_center(frames):
    height, width = frames.shape[-2:]
    if min(height, width) <= 0:
        raise ValueError("Invalid video frame dimensions")
    short = round((256.0 / 224.0) * 384)
    scale = short / min(height, width)
    new_h, new_w = round(height * scale), round(width * scale)
    value = F.interpolate(
        frames, size=(new_h, new_w), mode="bicubic", align_corners=False, antialias=True
    )
    top, left = (new_h - 384) // 2, (new_w - 384) // 2
    return value[:, :, top : top + 384, left : left + 384]


@contextlib.contextmanager
def _load_lock(checkpoint):
    if os.name == "nt":
        yield
        return
    import fcntl

    key = hashlib.sha256(str(Path(checkpoint).resolve()).encode()).hexdigest()[:16]
    path = Path(tempfile.gettempdir()) / f"punctum_backbone_{key}.lock"
    with path.open("a+") as stream:
        fcntl.flock(stream, fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(stream, fcntl.LOCK_UN)


class Backbone:
    def __init__(self, repo, checkpoint, device="cuda:0"):
        self.device = torch.device(device)
        if self.device.type != "cuda" or not torch.cuda.is_available():
            raise RuntimeError("Video feature extraction requires a CUDA GPU with BF16 support")
        with torch.cuda.device(self.device):
            if not torch.cuda.is_bf16_supported():
                raise RuntimeError("The selected GPU does not support BF16 inference")
        repo, checkpoint = Path(repo).resolve(), Path(checkpoint).resolve()
        hubconf = repo / "hubconf.py"
        if not hubconf.is_file() or "vjepa2_1_vit_gigantic_384" not in hubconf.read_text(
            encoding="utf-8"
        ):
            raise FileNotFoundError(
                "Provide a local V-JEPA repository with the gigantic 384 entrypoint"
            )
        if not checkpoint.is_file():
            raise FileNotFoundError(checkpoint)
        torch.manual_seed(2026)
        torch.cuda.manual_seed_all(2026)
        torch.backends.cuda.matmul.allow_tf32 = False
        torch.backends.cudnn.allow_tf32 = False
        sys.path.insert(0, str(repo))
        with _load_lock(checkpoint):
            returned = torch.hub.load(
                str(repo), "vjepa2_1_vit_gigantic_384", source="local", pretrained=False
            )
            self.model = returned[0] if isinstance(returned, (tuple, list)) else returned
            del returned
            gc.collect()
            payload = torch.load(
                checkpoint, map_location="cpu", weights_only=False, mmap=os.name != "nt"
            )
            if "target_encoder" not in payload:
                raise ValueError("Backbone checkpoint must contain target_encoder weights")
            state = {
                str(k).replace("module.", "").replace("backbone.", ""): v
                for k, v in payload["target_encoder"].items()
            }
            self.model.load_state_dict(state, strict=True)
            if (
                tuple(self.model.hierarchical_layers) != LAYERS
                or self.model.embed_dim != FEATURE_DIM
            ):
                raise ValueError("The backbone must expose four layers with 1664 channels")
            self.model.out_layers = list(LAYERS)
            self.model.to(device=self.device, dtype=torch.bfloat16).eval().requires_grad_(False)
            torch.cuda.synchronize(self.device)
            del payload, state
            gc.collect()
            if os.name != "nt":
                import ctypes

                try:
                    ctypes.CDLL(None).malloc_trim(0)
                except (AttributeError, OSError):
                    pass

    @torch.inference_mode()
    def __call__(self, frames):
        mean = torch.tensor((0.485, 0.456, 0.406), device=self.device)[None, :, None, None]
        std = torch.tensor((0.229, 0.224, 0.225), device=self.device)[None, :, None, None]
        value = (
            ((frames.to(self.device) - mean) / std).permute(1, 0, 2, 3).unsqueeze(0).contiguous()
        )
        major, _ = torch.cuda.get_device_capability(self.device)
        with torch.autocast(device_type="cuda", dtype=torch.bfloat16, cache_enabled=major >= 7):
            output = self.model(value)
        if not isinstance(output, (tuple, list)) or len(output) != 4:
            raise RuntimeError("Expected four hierarchical backbone outputs")
        layers = []
        for item in output:
            if tuple(item.shape) != (1, GRID_TOKENS, FEATURE_DIM):
                raise RuntimeError(f"Unexpected backbone output shape: {tuple(item.shape)}")
            layers.append(item[0].float())
        return layers

    @torch.inference_mode()
    def extract(self, path):
        reader, fps, duration = video_reader(path)
        indices = uniform_indices(len(reader))
        layers = self(resize_center(decode(reader, indices)))
        feature = select_features(layers)
        feature.update(frame_indices=indices, fps=np.asarray(fps), duration=np.asarray(duration))
        return feature
