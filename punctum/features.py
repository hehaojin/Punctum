from __future__ import annotations

import contextlib
import gc
import hashlib
import json
import os
from pathlib import Path
import socket
import time

import numpy as np

from .backbone import LAYERS
from .selection import FEATURE_DIM, GRID_TOKENS, TOKEN_BUDGET, region_ids


def _digest(value):
    data = json.dumps(value, sort_keys=True, ensure_ascii=True, allow_nan=False).encode()
    return hashlib.sha256(data).hexdigest()


def _sha(path):
    digest = hashlib.sha256()
    with Path(path).open("rb") as stream:
        for block in iter(lambda: stream.read(8 * 1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def _read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def _atomic_json(path, value):
    path = Path(path)
    temp = path.with_name(path.name + f".{os.getpid()}.tmp")
    temp.write_text(
        json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8"
    )
    os.replace(temp, path)


def _source_identity(repo):
    repo = Path(repo).resolve()
    if not (repo / "hubconf.py").is_file():
        raise FileNotFoundError(f"V-JEPA source does not contain hubconf.py: {repo}")
    excluded = {".git", "__pycache__", ".venv", "venv", ".cache", "site-packages"}
    files = {
        p.relative_to(repo).as_posix(): _sha(p)
        for p in sorted(repo.rglob("*.py"))
        if not excluded.intersection(p.relative_to(repo).parts)
    }
    return _digest(files)


def _process_exists(pid):
    if not isinstance(pid, int) or pid < 1:
        return False
    if os.name == "nt":
        import ctypes
        from ctypes import wintypes

        kernel = ctypes.windll.kernel32
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
        handle = kernel.OpenProcess(0x1000, False, pid)
        if not handle:
            return False
        kernel.CloseHandle(handle)
        return True
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


@contextlib.contextmanager
def _lease(path, timeout=300):
    path = Path(path)
    started = time.monotonic()
    while True:
        try:
            path.mkdir()
            break
        except FileExistsError:
            owner_path = path / "owner.json"
            if owner_path.is_file():
                owner = _read_json(owner_path)
                if owner.get("host") == socket.gethostname() and not _process_exists(
                    owner.get("pid")
                ):
                    try:
                        owner_path.unlink()
                        path.rmdir()
                    except FileNotFoundError:
                        pass
                    continue
            if time.monotonic() - started > timeout:
                raise RuntimeError(f"Feature cache is locked by another extraction: {path}")
            time.sleep(0.2)
    try:
        _atomic_json(path / "owner.json", dict(host=socket.gethostname(), pid=os.getpid()))
        yield
    finally:
        (path / "owner.json").unlink()
        path.rmdir()


def extraction_metadata(cache_root, bundle, vjepa_repo, full_hash=False):
    root, bundle = Path(cache_root), Path(bundle).resolve()
    checkpoint = bundle / "backbone.pt"
    if not checkpoint.is_file():
        raise FileNotFoundError(checkpoint)
    stat = checkpoint.stat()
    checkpoint_stat = dict(path=str(checkpoint), bytes=stat.st_size, mtime_ns=stat.st_mtime_ns)
    old_file = root / "metadata.json"
    old = _read_json(old_file) if old_file.is_file() else {}
    recorded = old.get("backbone_file", {})
    if (
        not full_hash
        and all(recorded.get(k) == v for k, v in checkpoint_stat.items())
        and recorded.get("sha256")
    ):
        checkpoint_sha = recorded["sha256"]
    else:
        checkpoint_sha = _sha(checkpoint)
    algorithm = dict(
        grid=[32, 24, 24],
        layers=list(LAYERS),
        channels=FEATURE_DIM,
        frames=64,
        image_size=384,
        resize_short=439,
        interpolation="bicubic_antialias",
        frame_sampling="rounded_uniform_endpoints",
        encoder_dtype="bfloat16",
        matching_channels=64,
        reduction="contiguous_channel_mean",
        matching_radius=2,
        temporal_lags=[1],
        directions="maximum",
        normalization_epsilon=1e-12,
        ranking="full_grid_tie_midrank",
        rank_aggregation="maximum_across_layers",
        regions=[8, 2, 2],
        quota=8,
        budget=TOKEN_BUDGET,
        ties="ascending_full_grid_index",
        output_order="ascending_full_grid_index",
        cached_dtype="float16",
        global_mean="complete_grid_float32_mean_to_float16",
    )
    implementation = {
        name: _sha(Path(__file__).parent / name) for name in ("backbone.py", "selection.py")
    }
    source_sha = _source_identity(vjepa_repo)
    identity = _digest(
        dict(
            backbone=checkpoint_sha,
            source=source_sha,
            algorithm=algorithm,
            implementation=implementation,
        )
    )
    return dict(
        identity=identity,
        backbone_file={**checkpoint_stat, "sha256": checkpoint_sha},
        source_sha256=source_sha,
        algorithm=algorithm,
    )


def validate_arrays(feature):
    tokens, mean = feature["tokens"], feature["global_mean"]
    selected = feature["dense_indices"]
    if tokens.shape != (4, TOKEN_BUDGET, FEATURE_DIM) or mean.shape != (4, FEATURE_DIM):
        raise ValueError(
            "Feature cache must contain four layers of 256 positions and full-grid means"
        )
    if tokens.dtype != np.float16 or mean.dtype != np.float16:
        raise ValueError("Selected features and global means must retain the FP16 interface")
    if selected.shape != (TOKEN_BUDGET,) or selected.dtype != np.int32:
        raise ValueError("Selected position indices must be an int32 vector of length 256")
    if selected[0] < 0 or selected[-1] >= GRID_TOKENS or not (np.diff(selected) > 0).all():
        raise ValueError("Selected position indices must be unique, legal and sorted")
    if not np.array_equal(np.bincount(region_ids(selected), minlength=32), np.full(32, 8)):
        raise ValueError("Each spatiotemporal region must contain exactly eight selected positions")
    if not np.isfinite(tokens).all() or not np.isfinite(mean).all():
        raise ValueError("Feature cache contains nonfinite values")


class FeatureCache:
    def __init__(self, root, identity=None):
        self.root = Path(root)
        self.metadata = (
            _read_json(self.root / "metadata.json")
            if (self.root / "metadata.json").is_file()
            else {}
        )
        self.identity = identity or self.metadata.get("identity")
        if identity and self.metadata and self.metadata.get("identity") != identity:
            raise ValueError("Cache extraction identity differs; choose another cache directory")

    @property
    def metadata_identity(self):
        return self.identity

    def path_for(self, path):
        return self.root / (hashlib.sha256(str(path).encode()).hexdigest() + ".npz")

    def exists(self, path):
        return self.path_for(path).is_file()

    def get(self, path):
        path = str(path)
        saved = self.path_for(path)
        if not saved.is_file():
            raise FileNotFoundError(f"Video has no completed feature cache: {path}")
        with np.load(saved, allow_pickle=False) as arrays:
            metadata = json.loads(str(arrays["metadata"].item()))
            if (
                metadata.get("path") != path
                or not self.identity
                or metadata.get("identity") != self.identity
            ):
                raise ValueError(f"Video or extraction identity differs in feature cache: {saved}")
            raw = Path(path)
            if raw.is_file():
                stat = raw.stat()
                if (
                    stat.st_size != metadata["video_bytes"]
                    or stat.st_mtime_ns != metadata["video_mtime_ns"]
                ):
                    raise ValueError(f"Video changed after feature extraction: {path}")
            result = {key: arrays[key].copy() for key in ("tokens", "global_mean", "dense_indices")}
        validate_arrays(result)
        return result

    def put(self, path, feature, stat):
        if not self.identity:
            raise ValueError("Cannot write features without a bound extraction identity")
        validate_arrays(feature)
        destination = self.path_for(path)
        metadata = dict(
            path=str(path),
            identity=self.identity,
            video_bytes=stat.st_size,
            video_mtime_ns=stat.st_mtime_ns,
        )
        temp = destination.with_name(destination.name + f".{os.getpid()}.tmp")
        try:
            with temp.open("wb") as stream:
                np.savez_compressed(
                    stream,
                    tokens=feature["tokens"],
                    global_mean=feature["global_mean"],
                    dense_indices=feature["dense_indices"],
                    metadata=np.asarray(json.dumps(metadata)),
                )
            os.replace(temp, destination)
        finally:
            if temp.exists():
                temp.unlink()


def extract_features(
    frame, cache_root, bundle, vjepa_repo, device="cuda:0", progress=None, full_hash=False
):
    from .backbone import Backbone

    rows = frame.to_dict("records") if hasattr(frame, "to_dict") else list(frame)
    if not rows or any("path" not in row for row in rows):
        raise ValueError("Provide a nonempty video manifest with a path column")
    paths = [str(row["path"]) for row in rows]
    if len(set(paths)) != len(paths):
        raise ValueError("Manifest contains duplicate videos")
    root = Path(cache_root)
    root.mkdir(parents=True, exist_ok=True)
    metadata = extraction_metadata(root, bundle, vjepa_repo, full_hash=full_hash)
    with _lease(root / ".metadata.lock"):
        path = root / "metadata.json"
        if path.is_file():
            if _read_json(path).get("identity") != metadata["identity"]:
                raise ValueError(
                    "Existing cache uses different weights, source or selection settings"
                )
            if _read_json(path) != metadata:
                _atomic_json(path, metadata)
        else:
            _atomic_json(path, metadata)
    cache = FeatureCache(root, metadata["identity"])
    encoder = None
    try:
        for index, path in enumerate(paths, 1):
            with _lease(cache.path_for(path).with_suffix(".lock")):
                reused = cache.exists(path)
                if reused:
                    cache.get(path)
                else:
                    source = Path(path)
                    if not source.is_file():
                        raise FileNotFoundError(source)
                    before = source.stat()
                    if encoder is None:
                        encoder = Backbone(vjepa_repo, Path(bundle) / "backbone.pt", device=device)
                    feature = encoder.extract(path)
                    after = source.stat()
                    if before.st_size != after.st_size or before.st_mtime_ns != after.st_mtime_ns:
                        raise ValueError(f"Video changed during extraction: {path}")
                    cache.put(path, feature, after)
            if progress:
                progress(index, len(paths), path, reused)
            elif index == 1 or index % 25 == 0 or index == len(paths):
                print(f"[features] {index}/{len(paths)}; cached={reused}; {path}", flush=True)
    finally:
        if encoder is not None:
            del encoder
            gc.collect()
    cache.frame = frame.copy() if hasattr(frame, "copy") else list(rows)
    return cache


def validate_cache(frame, root, identity=None):
    cache = FeatureCache(root, identity)
    rows = frame.to_dict("records") if hasattr(frame, "to_dict") else list(frame)
    for row in rows:
        cache.get(row["path"])
    return cache
