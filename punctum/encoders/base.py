from dataclasses import dataclass
from pathlib import Path
import torch
import torch.nn.functional as F


@dataclass(frozen=True)
class Spec:
    name: str
    weight: str
    source: str
    size: int
    patch: int
    layers: tuple[int, int, int, int]
    dim: int
    family: str
    frame_batch: int = 4

    def files(self, root: Path):
        return root / self.weight, root / self.source


def canonicalize(native: torch.Tensor, dim: int) -> torch.Tensor:
    if native.ndim != 4 or native.shape[0] < 1 or native.shape[-1] != dim:
        raise RuntimeError(
            f"expected [T,H,W,{dim}] native encoder tokens, got {tuple(native.shape)}"
        )
    value = F.interpolate(
        native.permute(3, 0, 1, 2)[None].float(),
        size=(32, 24, 24),
        mode="trilinear",
        align_corners=False,
    )
    result = value[0].permute(1, 2, 3, 0).reshape(18432, dim).contiguous()
    if not torch.isfinite(result).all():
        raise RuntimeError("non-finite native encoder features")
    return result


def image_layers_to_grid(
    chunks: list[list[torch.Tensor]], spec: Spec
) -> list[torch.Tensor]:
    if not chunks or sum(x[0].shape[0] for x in chunks) != 64:
        raise RuntimeError("image encoder must process all 64 uniformly sampled frames")
    side = spec.size // spec.patch
    result = []
    for depth in range(4):
        sequence = torch.cat([x[depth] for x in chunks], dim=0)
        if tuple(sequence.shape) != (64, side * side, spec.dim):
            raise RuntimeError(
                f"{spec.name} layer {spec.layers[depth]}: expected [64,{side**2},{spec.dim}], got {tuple(sequence.shape)}"
            )
        native = sequence.reshape(32, 2, side, side, spec.dim).mean(dim=1)
        result.append(canonicalize(native, spec.dim))
    return result


def strict_vision_load(
    model, state, allow_missing=(), required_prefix=("blocks.", "patch_embed.")
):
    own = model.state_dict()
    compatible = {
        k: v
        for k, v in state.items()
        if k in own and tuple(v.shape) == tuple(own[k].shape)
    }
    covered = sum(own[k].numel() for k in compatible)
    denominator = sum(v.numel() for v in own.values())
    missing = [
        k
        for k in own
        if k not in compatible and not any(k.startswith(s) for s in allow_missing)
    ]
    required = [k for k in missing if k.startswith(required_prefix)]
    if covered / max(denominator, 1) < 0.98 or required:
        raise RuntimeError(
            f"vision checkpoint coverage {covered/max(denominator,1):.3%}, "
            f"missing core {required[:8]}; refusing partially random backbone"
        )
    model.load_state_dict(compatible, strict=False)
    return {
        "coverage": covered / max(denominator, 1),
        "missing": missing[:12],
        "ignored_extra_keys": len(state) - len(compatible),
    }
