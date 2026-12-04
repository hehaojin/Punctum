from __future__ import annotations
from pathlib import Path
import random
import numpy as np
import pandas as pd
import torch
from torch.utils.data import Dataset, DataLoader

FIELDS = ["path", "label", "generator", "split"]
EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv", ".webm", ".m4v"}


def validate_frame(frame, source=False, labeled=False):
    if set(FIELDS) - set(frame):
        raise ValueError("Manifest requires path, label, generator and split columns")
    frame = frame.copy().reset_index(drop=True)
    if not len(frame):
        raise ValueError("Manifest contains no videos")
    for key in ("path", "generator", "split"):
        if frame[key].isna().any() or frame[key].astype(str).str.strip().eq("").any():
            raise ValueError(f"Manifest contains missing or empty {key} values")
    if frame.path.duplicated().any():
        raise ValueError("Manifest contains duplicate video paths")
    labels = pd.to_numeric(frame.label, errors="raise")
    if not labels.isin([-1, 0, 1]).all():
        raise ValueError("Labels must be real=0 or generated=1")
    frame["label"] = labels.astype(int)
    if labeled and not frame.label.isin([0, 1]).all():
        raise ValueError("Labeled evaluation requires a label for every video")
    if source:
        if set(frame.split) != {"train", "val"}:
            raise ValueError("Source training manifest must contain train and val splits only")
        for split in ("train", "val"):
            if set(frame.loc[frame.split.eq(split), "label"]) != {0, 1}:
                raise ValueError(f"{split} must contain both real and generated videos")
    return frame


def read_manifest(path, data_root=None, source=False, labeled=False):
    path = Path(path).resolve()
    frame = pd.read_csv(path, dtype=str, keep_default_na=False)
    if "path" not in frame:
        raise ValueError("Manifest requires a path column")
    if frame.path.isna().any() or frame.path.astype(str).str.strip().eq("").any():
        raise ValueError("Manifest contains missing or empty path values")
    base = Path(data_root).resolve() if data_root else path.parent
    frame["path"] = frame.path.map(
        lambda p: str((base / p).resolve()) if not Path(p).is_absolute() else str(Path(p).resolve())
    )
    if "label" not in frame:
        frame["label"] = -1
    if "generator" not in frame:
        frame["generator"] = np.where(frame.label.astype(int).eq(0), "real", "unknown")
    if "split" not in frame:
        frame["split"] = "target"
    frame["split"] = frame.split.replace({"validation": "val", "test": "target"})
    return validate_frame(frame, source, labeled)


def discover(inputs, recursive=False):
    videos = []
    for item in inputs:
        path = Path(item).expanduser().resolve()
        if path.is_file():
            if path.suffix.lower() not in EXTENSIONS:
                raise ValueError(f"Unsupported video extension: {path}")
            videos.append(path)
        elif path.is_dir():
            candidates = path.rglob("*") if recursive else path.iterdir()
            videos.extend(p for p in candidates if p.is_file() and p.suffix.lower() in EXTENSIONS)
        else:
            raise FileNotFoundError(path)
    rows = [
        dict(path=str(p), label=-1, generator="unknown", split="target") for p in sorted(videos)
    ]
    return validate_frame(pd.DataFrame(rows, columns=FIELDS))


class CachedVideos(Dataset):
    def __init__(self, frame, cache_root):
        from .features import FeatureCache

        self.frame = frame.reset_index(drop=True)
        self.cache = FeatureCache(cache_root)

    def __len__(self):
        return len(self.frame)

    def __getitem__(self, index):
        row = self.frame.iloc[index]
        values = self.cache.get(row.path)
        features = {
            k: torch.from_numpy(np.asarray(values[k]).copy()) for k in ("tokens", "global_mean")
        }
        return (
            features,
            torch.tensor(int(row.label), dtype=torch.long),
            str(row.generator),
            str(row.path),
        )


def seed_worker(worker_id):
    value = int(torch.initial_seed() % 2**32)
    np.random.seed(value)
    random.seed(value + worker_id)


def make_loader(frame, cache_root, seed, epoch=None, shuffle=False, workers=2):
    generator = torch.Generator().manual_seed(int(seed) + (0 if epoch is None else int(epoch)))
    options = dict(
        batch_size=1,
        shuffle=shuffle,
        num_workers=workers,
        pin_memory=torch.cuda.is_available(),
        drop_last=False,
        worker_init_fn=seed_worker,
        generator=generator,
        persistent_workers=False,
    )
    if workers:
        options["prefetch_factor"] = 1
    return DataLoader(CachedVideos(frame, cache_root), **options)


def to_device(features, device):
    return {k: v.to(device, non_blocking=True) for k, v in features.items()}
