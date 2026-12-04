from __future__ import annotations

import argparse
from pathlib import Path

from . import ENCODERS


def extract(encoder_name, video, checkpoint, source, output, device):
    import numpy as np
    import torch
    from torch.nn import functional as F

    from ..backbone import LAYERS, decode, resize_center, uniform_indices
    from ..runtime import validate_device
    from .factory import build

    import decord

    video, output = Path(video), Path(output)
    if not video.is_file():
        raise FileNotFoundError(video)
    if output.suffix.lower() != ".npz":
        raise ValueError("The output path must end in .npz")
    if output.exists():
        raise FileExistsError(output)
    device = validate_device(device, require_cuda=encoder_name == "vjepa2b")
    reader = decord.VideoReader(str(video), ctx=decord.cpu(0), num_threads=1)
    indices = uniform_indices(len(reader))
    frames = decode(reader, indices)
    encoder = build(encoder_name, checkpoint, source, device)
    with torch.inference_mode():
        if encoder_name == "vjepa2b":
            features = encoder(resize_center(frames))
            layer_indices = LAYERS
            width = encoder.model.embed_dim
        else:
            size = encoder.spec.size
            height, width = frames.shape[-2:]
            scale = round(256 / 224 * size) / min(height, width)
            new_height, new_width = round(height * scale), round(width * scale)
            frames = F.interpolate(
                frames, size=(new_height, new_width), mode="bicubic",
                align_corners=False, antialias=True,
            )
            top, left = (new_height - size) // 2, (new_width - size) // 2
            frames = frames[:, :, top : top + size, left : left + size]
            with torch.autocast(device_type=device.type, enabled=False):
                features = encoder.extract(frames.to(device, dtype=torch.float32))
            layer_indices = encoder.spec.layers
            width = encoder.spec.dim
        if len(features) != 4 or any(
            item.shape != (18432, width)
            or item.dtype != torch.float32
            or not torch.isfinite(item).all()
            for item in features
        ):
            raise RuntimeError(f"{encoder_name} did not return four finite grid layers")
        layers = np.stack([item.cpu().numpy() for item in features])

    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("xb") as stream:
        try:
            np.savez(
                stream,
                encoder=encoder_name,
                path=str(video.resolve()),
                layers=layers,
                layer_indices=np.asarray(layer_indices, dtype=np.int32),
                frame_indices=indices,
                grid_shape=np.asarray((32, 24, 24), dtype=np.int32),
            )
        except BaseException:
            stream.close()
            output.unlink(missing_ok=True)
            raise
    return layers.shape


def main(argv=None):
    parser = argparse.ArgumentParser(description="Export four dense layers from a frozen encoder.")
    parser.add_argument("--encoder", choices=ENCODERS, required=True)
    parser.add_argument("--video", type=Path, required=True)
    parser.add_argument("--checkpoint", type=Path, required=True)
    parser.add_argument("--source", type=Path, help="Local upstream checkout or model snapshot")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--device", default="cuda:0")
    args = parser.parse_args(argv)
    try:
        shape = extract(args.encoder, args.video, args.checkpoint, args.source, args.output, args.device)
    except (OSError, RuntimeError, ValueError) as exc:
        parser.exit(1, f"error: {exc}\n")
    print(f"{args.encoder} {shape} saved to {args.output}")


if __name__ == "__main__":
    main()
