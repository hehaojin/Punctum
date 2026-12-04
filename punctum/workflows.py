from __future__ import annotations
import gc
from functools import partial
from pathlib import Path
import shutil
import os
import numpy as np
import torch
from .inference import export_representations, verify_cached_weights
from .bundle import ASSETS
from .data import make_loader, validate_frame
from .features import extract_features, validate_cache
from .runtime import (
    atomic_json,
    digest,
    file_lock,
    file_sha,
    freeze_json,
    read_json,
    torch_load,
    torch_save,
    validate_device,
)
from .scoring import ReferenceScorer, fit_reference


def assemble_weights(checkpoint, weights, reference, output):
    output, weights = Path(output).resolve(), Path(weights).resolve()
    if output == weights or output.is_relative_to(weights) or weights.is_relative_to(output):
        raise ValueError("Export into an independent model directory")
    output.mkdir(parents=True, exist_ok=True)
    sources = dict(
        zip(
            ASSETS,
            (
                Path(checkpoint),
                weights / "qformer.pt",
                weights / "backbone.pt",
                Path(reference) / "standardization.npz",
                Path(reference) / "lof.joblib",
                Path(reference) / "calibration.json",
            ),
        )
    )
    for name, source in sources.items():
        destination = output / name
        if not source.is_file():
            raise FileNotFoundError(source)
        if destination.exists():
            if destination.stat().st_size != source.stat().st_size or file_sha(
                destination
            ) != file_sha(source):
                raise RuntimeError(f"Export contains different weights: {destination}")
            continue
        temp = destination.with_name(destination.name + f".{os.getpid()}.tmp")
        try:
            try:
                os.link(source, temp)
            except OSError:
                shutil.copyfile(source, temp)
            os.replace(temp, destination)
        finally:
            if temp.exists():
                temp.unlink()
    return output


def _train(
    source,
    weights,
    output,
    *,
    cache_dir,
    vjepa_repo=None,
    device="cuda:0",
    seed=2027,
    workers=2,
    cached_only=False,
):
    from .model import from_initialization, load_trainable
    from .training import train_model

    source = validate_frame(source, source=True, labeled=True)
    validate_device(device, require_cuda=True)
    weights, output = Path(weights).resolve(), Path(output).resolve()
    if output == weights or output.is_relative_to(weights):
        raise ValueError("Training output must be separate from input weights")
    if cached_only:
        cache = validate_cache(source, cache_dir)
        verify_cached_weights(cache, weights)
    else:
        if vjepa_repo is None:
            raise ValueError(
                "Provide --vjepa-repo to extract missing features, or use --cached-only"
            )
        cache = extract_features(source, cache_dir, weights, vjepa_repo, device=device)
    initialization = torch_load(weights / "qformer.pt")
    contract = dict(
        cache_identity=cache.metadata_identity, qformer_sha256=file_sha(weights / "qformer.pt")
    )
    loader = partial(make_loader, cache_root=cache_dir)
    checkpoint = train_model(
        source,
        initialization,
        output / "training",
        seed=seed,
        device=device,
        workers=workers,
        loader_factory=loader,
        contract=contract,
        resume=True,
    )
    model = from_initialization(initialization, seed=seed).float().to(device)
    load_trainable(model, torch_load(checkpoint)["model"])
    del initialization
    gc.collect()
    needed = source[(source.split.eq("train") & source.label.eq(0)) | source.split.eq("val")]
    queries, rows, _ = export_representations(
        model,
        needed,
        cache_dir,
        output / "representations",
        seed=seed,
        device=device,
        workers=workers,
        model_identity=file_sha(checkpoint),
    )
    del model
    gc.collect()
    torch.cuda.empty_cache()
    reference = output / "reference"
    reference_identity = dict(
        model=file_sha(checkpoint),
        queries=file_sha(output / "representations/queries.npy"),
        rows=file_sha(output / "representations/index.csv"),
    )
    freeze_json(reference / "inputs.json", reference_identity)
    if not (reference / "calibration.json").is_file():
        train_mask, val_mask = rows.split.eq("train").to_numpy(), rows.split.eq("val").to_numpy()
        pending = reference / "pending"
        if pending.is_dir():
            for name in ("standardization.npz", "lof.joblib", "calibration.json"):
                saved = pending / name
                if saved.is_file():
                    saved.unlink()
            if (pending / ".reference.lock").is_dir():
                (pending / ".reference.lock").rmdir()
        fit_reference(
            queries[train_mask],
            rows.loc[train_mask],
            queries[val_mask],
            rows.loc[val_mask],
            pending,
        )
        atomic_json(
            reference / "complete.json",
            {
                n: file_sha(pending / n)
                for n in ("standardization.npz", "lof.joblib", "calibration.json")
            },
        )
        for name in ("standardization.npz", "lof.joblib", "calibration.json"):
            os.replace(pending / name, reference / name)
        pending.rmdir()
    else:
        marker = read_json(reference / "complete.json")
        if any(file_sha(reference / name) != expected for name, expected in marker.items()):
            raise RuntimeError("Fitted reference files changed after completion")
        ReferenceScorer.load(reference)
    model_directory = assemble_weights(checkpoint, weights, reference, output / "model")
    print(f"[complete] model assets: {model_directory}", flush=True)
    return model_directory


def train(
    source,
    weights,
    output,
    *,
    cache_dir,
    vjepa_repo=None,
    device="cuda:0",
    seed=2027,
    workers=2,
    cached_only=False,
):
    with file_lock(Path(output) / ".run.lock"):
        return _train(
            source,
            weights,
            output,
            cache_dir=cache_dir,
            vjepa_repo=vjepa_repo,
            device=device,
            seed=seed,
            workers=workers,
            cached_only=cached_only,
        )
