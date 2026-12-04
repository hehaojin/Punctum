from __future__ import annotations

import json
import os
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.neighbors import LocalOutlierFactor


def video_embeddings(queries):
    values = np.asarray(queries, dtype=np.float32)
    if values.ndim == 3 and values.shape[1:] == (32, 768):
        values = values.mean(axis=1)
    elif values.ndim != 2 or values.shape[1] != 768:
        raise ValueError(
            "Expected query representations shaped [N, 32, 768] or embeddings shaped [N, 768]"
        )
    if not np.isfinite(values).all():
        raise ValueError("Representations contain nonfinite values")
    return values


def _atomic_json(path, value):
    path = Path(path)
    temp = path.with_name(path.name + f".{os.getpid()}.tmp")
    try:
        temp.write_text(json.dumps(value, indent=2, allow_nan=False) + "\n", encoding="utf-8")
        os.replace(temp, path)
    finally:
        if temp.exists():
            temp.unlink()


class ReferenceScorer:
    def __init__(self, center, scale, estimator, calibration, alpha=0.05):
        self.center = np.asarray(center)
        self.scale = np.asarray(scale)
        self.estimator = estimator
        self.calibration = np.asarray(calibration, dtype=np.float64)
        self.alpha = float(alpha)
        if self.center.shape != (768,) or self.scale.shape != (768,):
            raise ValueError("Standardization requires two vectors of width 768")
        if self.center.dtype != np.float32 or self.scale.dtype != np.float32:
            raise ValueError("Standardization vectors must retain their float32 precision")
        if (
            not np.isfinite(self.center).all()
            or not np.isfinite(self.scale).all()
            or (self.scale < 1e-6).any()
        ):
            raise ValueError("Standardization statistics are invalid")
        if not isinstance(estimator, LocalOutlierFactor):
            raise TypeError("Expected a fitted LocalOutlierFactor estimator")
        if (
            estimator.n_neighbors != 10
            or estimator.metric != "euclidean"
            or estimator.novelty is not True
        ):
            raise ValueError("Expected novelty LOF with 10 Euclidean neighbors")
        if (
            not hasattr(estimator, "_fit_X")
            or estimator._fit_X.shape[1] != 768
            or estimator._fit_X.dtype != np.float64
        ):
            raise ValueError("Expected fitted float64 real-reference vectors of width 768")
        if (
            self.calibration.ndim != 1
            or not len(self.calibration)
            or not np.isfinite(self.calibration).all()
        ):
            raise ValueError("Real validation calibration scores are invalid")
        if (np.diff(self.calibration) < 0).any() or not 0 < self.alpha < 1:
            raise ValueError(
                "Calibration scores must be sorted and alpha must be between zero and one"
            )

    @classmethod
    def load(cls, directory):
        directory = Path(directory)
        for name in ("standardization.npz", "lof.joblib", "calibration.json"):
            if not (directory / name).is_file():
                raise FileNotFoundError(directory / name)
        with np.load(directory / "standardization.npz", allow_pickle=False) as arrays:
            center = arrays["standard_center"].copy()
            scale = arrays["standard_scale"].copy()
        estimator = joblib.load(directory / "lof.joblib")
        calibration = json.loads((directory / "calibration.json").read_text(encoding="utf-8-sig"))
        return cls(
            center, scale, estimator, calibration["sorted_calibration_scores"], calibration["alpha"]
        )

    def score(self, queries):
        vectors = video_embeddings(queries)
        normalized = ((vectors - self.center) / self.scale).astype(np.float32)
        scores = []
        for start in range(0, len(normalized), 256):
            values = np.asarray(normalized[start : start + 256], dtype=np.float64)
            scores.append(np.asarray(-self.estimator.score_samples(values), dtype=np.float64))
        result = np.concatenate(scores) if scores else np.empty(0, dtype=np.float64)
        if not np.isfinite(result).all():
            raise ValueError("LOF produced nonfinite anomaly scores")
        return result

    def calibrate(self, scores):
        values = np.asarray(scores, dtype=np.float64)
        if values.ndim != 1 or not np.isfinite(values).all():
            raise ValueError("Expected a finite vector of anomaly scores")
        greater_equal = len(self.calibration) - np.searchsorted(
            self.calibration, values, side="left"
        )
        pvalues = (greater_equal + 1.0) / (len(self.calibration) + 1.0)
        return pvalues, (pvalues <= self.alpha).astype(np.int64)

    def predict(self, queries):
        scores = self.score(queries)
        pvalues, labels = self.calibrate(scores)
        return {"anomaly_score": scores, "real_pvalue": pvalues, "prediction": labels}

    def save(self, directory):
        directory = Path(directory)
        names = ("standardization.npz", "lof.joblib", "calibration.json")
        directory.mkdir(parents=True, exist_ok=True)
        lock = directory / ".reference.lock"
        try:
            lock.mkdir()
        except FileExistsError as exc:
            raise RuntimeError("Another process owns this reference output directory") from exc
        try:
            if any((directory / name).exists() for name in names):
                raise FileExistsError(
                    "Reference assets already exist; choose a new output directory"
                )
            temp = directory / f"standardization.{os.getpid()}.tmp"
            try:
                with temp.open("wb") as stream:
                    np.savez(stream, standard_center=self.center, standard_scale=self.scale)
                os.replace(temp, directory / names[0])
            finally:
                if temp.exists():
                    temp.unlink()
            temp = directory / f"lof.{os.getpid()}.tmp"
            try:
                joblib.dump(self.estimator, temp)
                os.replace(temp, directory / names[1])
            finally:
                if temp.exists():
                    temp.unlink()
            _atomic_json(
                directory / names[2],
                {"alpha": self.alpha, "sorted_calibration_scores": self.calibration.tolist()},
            )
        finally:
            lock.rmdir()
        return directory


def _reference_rows(rows, count, split):
    rows = pd.DataFrame(rows).reset_index(drop=True)
    required = {"path", "label", "generator", "split"}
    if required - set(rows):
        raise ValueError("Reference rows require path, label, generator and split")
    if rows[["path", "generator", "split"]].isna().any().any():
        raise ValueError("Reference rows contain missing path, generator or split metadata")
    if (
        len(rows) != count
        or rows.path.astype(str).duplicated().any()
        or rows.path.astype(str).eq("").any()
    ):
        raise ValueError(
            "Reference rows and representations must align without duplicate or empty paths"
        )
    labels = pd.to_numeric(rows.label, errors="raise")
    if not labels.isin([0, 1]).all() or not rows.split.astype(str).eq(split).all():
        raise ValueError(f"Reference fitting requires binary labels and only {split} rows")
    return rows, labels.astype(np.int64).to_numpy()


def fit_reference(
    train_queries, train_rows, validation_queries, validation_rows, output, *, alpha=0.05
):
    train_vectors = video_embeddings(train_queries)
    validation_vectors = video_embeddings(validation_queries)
    train_rows, train_labels = _reference_rows(train_rows, len(train_vectors), "train")
    validation_rows, validation_labels = _reference_rows(
        validation_rows, len(validation_vectors), "val"
    )
    if set(train_rows.path.astype(str)) & set(validation_rows.path.astype(str)):
        raise ValueError("Training and validation paths overlap")
    real = train_vectors[train_labels == 0]
    calibration_vectors = validation_vectors[validation_labels == 0]
    if len(real) < 11 or not len(calibration_vectors):
        raise ValueError(
            "LOF needs at least 11 real training videos and a nonempty real validation set"
        )
    center = real.mean(axis=0).astype(np.float32)
    scale = np.maximum(real.std(axis=0, ddof=1), 1e-6).astype(np.float32)
    reference = ((real - center) / scale).astype(np.float32)
    estimator = LocalOutlierFactor(
        n_neighbors=10,
        metric="euclidean",
        algorithm="auto",
        novelty=True,
        contamination="auto",
        n_jobs=1,
    ).fit(reference.astype(np.float64))
    provisional = ReferenceScorer(center, scale, estimator, np.zeros(1, dtype=np.float64), alpha)
    calibration = np.sort(provisional.score(calibration_vectors))
    scorer = ReferenceScorer(center, scale, estimator, calibration, alpha)
    scorer.save(output)
    return scorer
