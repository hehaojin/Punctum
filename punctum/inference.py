from __future__ import annotations
import gc
from pathlib import Path
import numpy as np
import torch
from .bundle import check_bundle, load_model
from .data import FIELDS, make_loader, validate_frame
from .features import FeatureCache, extract_features, validate_cache
from .runtime import atomic_csv, digest, file_lock, file_sha
from .scoring import ReferenceScorer


def verify_cached_weights(cache, bundle):
    metadata = cache.metadata
    recorded = metadata.get("backbone_file", {})
    backbone = Path(bundle).resolve() / "backbone.pt"
    stat = backbone.stat()
    same = (
        recorded.get("path") == str(backbone)
        and recorded.get("bytes") == stat.st_size
        and recorded.get("mtime_ns") == stat.st_mtime_ns
    )
    if not same and file_sha(backbone) != recorded.get("sha256"):
        raise ValueError("Feature cache was extracted with different backbone weights")
    implementation = {
        name: file_sha(Path(__file__).parent / name) for name in ("backbone.py", "selection.py")
    }
    expected = digest(
        dict(
            backbone=recorded.get("sha256"),
            source=metadata.get("source_sha256"),
            algorithm=metadata.get("algorithm"),
            implementation=implementation,
        )
    )
    if expected != metadata.get("identity"):
        raise ValueError("Feature cache selection or extraction implementation differs")


def export_representations(
    model, frame, cache_root, output, *, seed=2027, device="cuda:0", workers=2, model_identity=None
):
    from functools import partial
    from .training import export_queries

    cache = FeatureCache(cache_root)
    identity = digest(dict(model=model_identity, cache=cache.metadata_identity))
    queries, rows = export_queries(
        model,
        frame,
        output,
        seed=seed,
        device=device,
        workers=workers,
        loader_factory=partial(make_loader, cache_root=cache_root),
        identity=identity,
    )
    return queries, rows, np.load(Path(output) / "margin.npy", mmap_mode="r")


def prepare_features(
    frame, cache_root, weights, *, vjepa_repo=None, device="cuda:0", cached_only=False
):
    if cached_only or vjepa_repo is None:
        cache = validate_cache(frame, cache_root)
        verify_cached_weights(cache, weights)
        return cache
    return extract_features(frame, cache_root, weights, vjepa_repo, device=device)


def predict(
    frame,
    weights,
    *,
    output="outputs/prediction",
    cache_dir="outputs/features",
    vjepa_repo=None,
    device="cuda:0",
    workers=2,
    cached_only=False,
):
    frame = validate_frame(frame).sort_values("path").reset_index(drop=True)
    weights = check_bundle(weights)
    root = Path(output)
    with file_lock(root / ".prediction.lock"):
        prepare_features(
            frame, cache_dir, weights, vjepa_repo=vjepa_repo, device=device, cached_only=cached_only
        )
        model = load_model(weights, device)
        try:
            model_identity = digest(
                {n: file_sha(weights / n) for n in ("punctum.pt", "qformer.pt")}
            )
            queries, rows, margins = export_representations(
                model,
                frame,
                cache_dir,
                root / "representations",
                device=device,
                workers=workers,
                model_identity=model_identity,
            )
            scores = ReferenceScorer.load(weights).predict(queries)
            result = rows[FIELDS].copy()
            for key, value in scores.items():
                result[key] = value
            result["prediction_label"] = np.where(result.prediction.eq(1), "generated", "real")
            result["svm_margin"] = np.asarray(margins)
            atomic_csv(root / "predictions.csv", result)
            return result
        finally:
            del model
            gc.collect()
            if torch.cuda.is_available():
                torch.cuda.empty_cache()
