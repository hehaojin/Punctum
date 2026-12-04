from __future__ import annotations

import numpy as np
import torch
from torch.nn import functional as F

GRID_SHAPE = (32, 24, 24)
GRID_TOKENS = 18432
FEATURE_DIM = 1664
TOKEN_BUDGET = 256


def region_ids(dense_indices):
    dense = np.asarray(dense_indices, dtype=np.int64)
    if dense.size and (dense.min() < 0 or dense.max() >= GRID_TOKENS):
        raise ValueError("Position indices must lie within the full spatiotemporal grid")
    time = dense // 576
    height = dense % 576 // 24
    width = dense % 24
    return (((time // 4) * 2 + height // 12) * 2 + width // 12).astype(np.int64)


def midrank(values):
    value = np.asarray(values, dtype=np.float32).reshape(-1)
    if not value.size or not np.isfinite(value).all():
        raise ValueError("Novelty scores must be finite and nonempty")
    order = np.argsort(value, kind="stable")
    ordered = value[order]
    starts = np.r_[0, np.flatnonzero(ordered[1:] != ordered[:-1]) + 1]
    ends = np.r_[starts[1:], value.size]
    ranked = np.empty(value.size, dtype=np.float32)
    for start, end in zip(starts, ends):
        ranked[order[start:end]] = (start + end - 1) * 0.5 / max(value.size - 1, 1)
    return ranked


def novelty(features):
    value = features.float()
    if tuple(value.shape) != (GRID_TOKENS, FEATURE_DIM):
        raise ValueError(f"Expected dense features with shape {(GRID_TOKENS, FEATURE_DIM)}")
    reduced = value.reshape(GRID_TOKENS, 64, FEATURE_DIM // 64).mean(dim=-1)
    normalized = F.normalize(reduced, dim=-1, eps=1e-12).reshape(*GRID_SHAPE, 64)
    forward = torch.full(GRID_SHAPE, -2.0, device=value.device, dtype=torch.float32)
    backward = torch.full_like(forward, -2.0)

    def slices(delta, length):
        if delta >= 0:
            return slice(0, length - delta), slice(delta, length)
        return slice(-delta, length), slice(0, length + delta)

    for dh in range(-2, 3):
        qh, kh = slices(dh, GRID_SHAPE[1])
        for dw in range(-2, 3):
            qw, kw = slices(dw, GRID_SHAPE[2])
            similarity = (normalized[:-1, qh, qw] * normalized[1:, kh, kw]).sum(dim=-1)
            forward[:-1, qh, qw] = torch.maximum(forward[:-1, qh, qw], similarity)
            backward[1:, kh, kw] = torch.maximum(backward[1:, kh, kw], similarity)
    best = torch.maximum(forward, backward)
    if torch.any(best < -1.5):
        raise RuntimeError("Temporal matching left an unmatched position")
    return (1.0 - best).reshape(-1)


def select_indices(ranks):
    value = np.asarray(ranks, dtype=np.float32)
    if value.shape != (4, GRID_TOKENS) or not np.isfinite(value).all():
        raise ValueError("Expected four complete finite rank vectors")
    dense = np.arange(GRID_TOKENS, dtype=np.int64)
    regions = region_ids(dense)
    scores = value.max(axis=0)
    selected = []
    for region in range(32):
        candidates = np.flatnonzero(regions == region)
        order = np.lexsort((dense[candidates], -scores[candidates]))
        selected.append(candidates[order[:8]])
    indices = np.sort(np.concatenate(selected)).astype(np.int32)
    if indices.shape != (TOKEN_BUDGET,) or np.unique(indices).size != TOKEN_BUDGET:
        raise RuntimeError("Regional selection did not retain 256 unique positions")
    return indices


@torch.inference_mode()
def select_features(layers):
    if len(layers) != 4:
        raise ValueError("Expected four feature layers")
    ranks = np.stack([midrank(novelty(layer).cpu().numpy()) for layer in layers])
    selected = select_indices(ranks)
    positions = torch.as_tensor(selected, device=layers[0].device, dtype=torch.long)
    tokens = torch.stack([layer.index_select(0, positions).float() for layer in layers])
    global_mean = torch.stack([layer.float().mean(dim=0) for layer in layers])
    return dict(
        tokens=tokens.half().cpu().numpy(),
        global_mean=global_mean.half().cpu().numpy(),
        dense_indices=selected,
    )
