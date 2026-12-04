from __future__ import annotations
import gc
from pathlib import Path
from .runtime import torch_load, validate_device, precision

ASSETS = (
    "punctum.pt",
    "qformer.pt",
    "backbone.pt",
    "standardization.npz",
    "lof.joblib",
    "calibration.json",
)


def check_bundle(bundle, complete=True):
    root = Path(bundle).resolve()
    required = ASSETS if complete else ("punctum.pt", "qformer.pt")
    missing = [str(root / n) for n in required if not (root / n).is_file()]
    if missing:
        raise FileNotFoundError("Missing model assets: " + ", ".join(missing))
    return root


def load_model(bundle, device="cuda:0"):
    from .model import from_initialization, load_trainable

    root = check_bundle(bundle, complete=False)
    validate_device(device)
    precision()
    saved = torch_load(root / "punctum.pt")
    initialization = torch_load(root / "qformer.pt")
    seed = int(saved.get("config", {}).get("seed", 2027))
    model = from_initialization(initialization, seed=seed)
    load_trainable(model, saved["model"])
    model.float().to(device).eval()
    model.force_frozen_eval()
    del initialization
    gc.collect()
    return model
