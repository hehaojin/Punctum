from __future__ import annotations

import json
import os
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    balanced_accuracy_score,
    f1_score,
    roc_auc_score,
)


def _summary(labels, scores, predictions):
    tn = int(np.sum((labels == 0) & (predictions == 0)))
    fp = int(np.sum((labels == 0) & (predictions == 1)))
    fn = int(np.sum((labels == 1) & (predictions == 0)))
    tp = int(np.sum((labels == 1) & (predictions == 1)))
    return {
        "rows": int(len(labels)),
        "real_rows": int(np.sum(labels == 0)),
        "fake_rows": int(np.sum(labels == 1)),
        "auc": float(roc_auc_score(labels, scores)),
        "ap": float(average_precision_score(labels, scores, pos_label=1)),
        "acc": float(accuracy_score(labels, predictions)),
        "bacc": float(balanced_accuracy_score(labels, predictions)),
        "f1": float(f1_score(labels, predictions, zero_division=0)),
        "tpr": float(tp / (tp + fn)),
        "fpr": float(fp / (fp + tn)),
        "tn": tn,
        "fp": fp,
        "fn": fn,
        "tp": tp,
    }


def evaluate(predictions, path=None):
    frame = pd.DataFrame(predictions).reset_index(drop=True)
    required = {"path", "label", "generator", "split", "anomaly_score", "real_pvalue", "prediction"}
    if required - set(frame):
        raise ValueError(
            "Evaluation requires path, label, generator, split, anomaly_score, real_pvalue and prediction"
        )
    if frame[["path", "generator", "split"]].isna().any().any():
        raise ValueError("Every video requires path, generator and split metadata")
    if (
        not len(frame)
        or frame.path.astype(str).eq("").any()
        or frame.path.astype(str).duplicated().any()
    ):
        raise ValueError("Evaluation requires a nonempty table with one row per unique video path")
    labels = pd.to_numeric(frame.label, errors="raise")
    decisions = pd.to_numeric(frame.prediction, errors="raise")
    if not labels.isin([0, 1]).all() or not decisions.isin([0, 1]).all():
        raise ValueError("Real must be 0 and generated must be 1 for labels and predictions")
    labels = labels.astype(np.int64).to_numpy()
    decisions = decisions.astype(np.int64).to_numpy()
    if set(labels) != {0, 1}:
        raise ValueError("AUC evaluation requires both real and generated videos")
    scores = pd.to_numeric(frame.anomaly_score, errors="raise").to_numpy(dtype=np.float64)
    pvalues = pd.to_numeric(frame.real_pvalue, errors="raise").to_numpy(dtype=np.float64)
    if (
        not np.isfinite(scores).all()
        or not np.isfinite(pvalues).all()
        or ((pvalues < 0) | (pvalues > 1)).any()
    ):
        raise ValueError(
            "Anomaly scores and calibrated p values must be finite and p values must lie between zero and one"
        )
    if frame.split.astype(str).nunique() != 1:
        raise ValueError("Evaluate one data split at a time")
    generators = frame.generator.astype(str).to_numpy()
    if any(not name.strip() for name in generators[labels == 1]):
        raise ValueError("Every generated video requires its generator name")
    overall = _summary(labels, scores, decisions)
    groups = []
    for generator in sorted(set(generators[labels == 1])):
        keep = (labels == 0) | ((labels == 1) & (generators == generator))
        groups.append(
            {"generator": generator, **_summary(labels[keep], scores[keep], decisions[keep])}
        )
    worst = min(groups, key=lambda row: (row["auc"], row["generator"]))
    result = {
        "overall": overall,
        "per_generator": groups,
        "mean_generator_auc": float(np.mean([row["auc"] for row in groups])),
        "worst_generator_auc": worst["auc"],
        "worst_generator": worst["generator"],
    }
    if path is not None:
        directory = Path(path)
        directory.mkdir(parents=True, exist_ok=True)
        temp = directory / f"metrics.{os.getpid()}.tmp"
        try:
            temp.write_text(json.dumps(result, indent=2, allow_nan=False) + "\n", encoding="utf-8")
            os.replace(temp, directory / "metrics.json")
        finally:
            if temp.exists():
                temp.unlink()
        temp = directory / f"per_generator.{os.getpid()}.tmp"
        try:
            pd.DataFrame(groups).to_csv(temp, index=False, lineterminator="\n")
            os.replace(temp, directory / "per_generator.csv")
        finally:
            if temp.exists():
                temp.unlink()
    return result
