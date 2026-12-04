from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import numpy as np
import pandas as pd
import torch
from torch import nn

from punctum import inference
from punctum.data import FIELDS, read_manifest, validate_frame
from punctum.runtime import atomic_json


def frame():
    return pd.DataFrame(
        [
            {"path": "/videos/c.mp4", "label": 1, "generator": "Generator B", "split": "target"},
            {"path": "/videos/a.mp4", "label": 0, "generator": "real", "split": "target"},
            {"path": "/videos/b.mp4", "label": 1, "generator": "Generator A", "split": "target"},
        ]
    )


class TinyModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.reader_config = {"hidden_size": 768}
        self.calls = 0

    def force_frozen_eval(self):
        return None

    def forward_queries(self, features, apply_dropout=False, view="clean"):
        self.calls += 1
        value = features["value"].float().reshape(1, 1, 1)
        query = value.expand(1, 32, 768).clone()
        return value.reshape(1, 1) * 10, query, {}


def loader(rows, **kwargs):
    for row in rows.itertuples(index=False):
        value = {"a.mp4": 1, "b.mp4": 2, "c.mp4": 3}[Path(row.path).name]
        yield {"value": torch.tensor([value])}, torch.tensor([row.label]), [row.generator], [
            row.path
        ]


class DataTests(unittest.TestCase):
    def test_dataframe_fractional_labels_are_rejected_before_integer_conversion(self):
        for value in (0.5, 1.5, -0.5, np.nan, np.inf):
            invalid = frame()
            invalid["label"] = invalid.label.astype(float)
            invalid.loc[0, "label"] = value
            with self.subTest(label=value), self.assertRaises((ValueError, TypeError)):
                validate_frame(invalid, labeled=True)

    def test_missing_or_empty_identity_fields_are_rejected(self):
        for column in ("path", "generator", "split"):
            for value in (None, "", "   "):
                invalid = frame()
                invalid.loc[0, column] = value
                with self.subTest(column=column, value=value), self.assertRaises(ValueError):
                    validate_frame(invalid)

    def test_manifest_resolves_relative_paths_and_preserves_input_order(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            path = root / "videos.csv"
            pd.DataFrame(
                {
                    "path": ["c.mp4", "a.mp4"],
                    "label": ["1", "0"],
                    "generator": ["Generator B", "real"],
                    "split": ["test", "test"],
                }
            ).to_csv(path, index=False)
            result = read_manifest(path, labeled=True)
            self.assertEqual(
                result.path.tolist(),
                [str((root / "c.mp4").resolve()), str((root / "a.mp4").resolve())],
            )
            self.assertEqual(result.label.tolist(), [1, 0])
            self.assertEqual(result.split.tolist(), ["target", "target"])
            self.assertEqual(result.generator.tolist(), ["Generator B", "real"])

    def test_manifest_defaults_allow_unlabeled_predictions(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "input.csv"
            pd.DataFrame({"path": ["first.mp4"]}).to_csv(path, index=False)
            result = read_manifest(path)
            self.assertEqual(result.label.tolist(), [-1])
            self.assertEqual(result.generator.tolist(), ["unknown"])
            self.assertEqual(result.split.tolist(), ["target"])
            with self.assertRaises(ValueError):
                read_manifest(path, labeled=True)

    def test_training_rejects_target_rows_and_path_alias_duplicates(self):
        with self.assertRaises(ValueError):
            validate_frame(frame(), source=True, labeled=True)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "input.csv"
            pd.DataFrame({"path": ["a.mp4", "./a.mp4"]}).to_csv(path, index=False)
            with self.assertRaisesRegex(ValueError, "duplicate"):
                read_manifest(path)

    def test_manifest_rejects_empty_paths_before_relative_resolution(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "input.csv"
            for value in ("", "   "):
                pd.DataFrame({"path": [value]}).to_csv(path, index=False)
                with self.subTest(path=value), self.assertRaises(ValueError):
                    read_manifest(path)


class InferenceTests(unittest.TestCase):
    def export(self, model, output):
        with patch.object(
            inference, "FeatureCache", return_value=SimpleNamespace(metadata_identity="cache")
        ), patch.object(inference, "make_loader", side_effect=loader):
            return inference.export_representations(
                model, frame(), "cache", output, device="cpu", workers=0, model_identity="model"
            )

    def test_representation_export_sorts_rows_and_preserves_video_alignment(self):
        with tempfile.TemporaryDirectory() as tmp:
            model = TinyModel()
            queries, rows, margins = self.export(model, tmp)
            self.assertEqual(
                rows.path.tolist(), ["/videos/a.mp4", "/videos/b.mp4", "/videos/c.mp4"]
            )
            self.assertEqual(rows.label.tolist(), [0, 1, 1])
            self.assertEqual(rows.generator.tolist(), ["real", "Generator A", "Generator B"])
            np.testing.assert_array_equal(np.asarray(queries)[:, 0, 0], [1, 2, 3])
            np.testing.assert_array_equal(np.asarray(margins), [10, 20, 30])
            self.assertEqual(queries.shape, (3, 32, 768))
            self.assertEqual(model.calls, 3)
            del queries, margins
            with patch.object(
                inference, "FeatureCache", return_value=SimpleNamespace(metadata_identity="cache")
            ), patch.object(
                inference,
                "make_loader",
                side_effect=AssertionError("Completed export must not run a loader"),
            ):
                queries, rows, margins = inference.export_representations(
                    model, frame(), "cache", tmp, device="cpu", workers=0, model_identity="model"
                )
            self.assertEqual(model.calls, 3)
            del queries, margins

    def test_export_rejects_wrong_path_label_or_generator(self):
        for field in ("path", "label", "generator"):
            with self.subTest(field=field), tempfile.TemporaryDirectory() as tmp:

                def bad_loader(rows, **kwargs):
                    for features, label, generator, path in loader(rows, **kwargs):
                        if field == "path":
                            path = ["/videos/wrong.mp4"]
                        elif field == "label":
                            label = 1 - label
                        else:
                            generator = ["Different Generator"]
                        yield features, label, generator, path

                with (
                    patch.object(
                        inference,
                        "FeatureCache",
                        return_value=SimpleNamespace(metadata_identity="cache"),
                    ),
                    patch.object(inference, "make_loader", side_effect=bad_loader),
                    self.assertRaisesRegex(RuntimeError, "order"),
                ):
                    inference.export_representations(
                        TinyModel(), frame(), "cache", tmp, device="cpu", workers=0
                    )
                self.assertFalse((Path(tmp) / "complete.json").exists())

    def test_export_can_finish_after_interruption_between_data_and_marker(self):
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp)
            model = TinyModel()

            def interrupted_write(path, value):
                if Path(path).name == "complete.json":
                    raise RuntimeError("simulated interruption")
                return atomic_json(path, value)

            with (
                patch.object(
                    inference,
                    "FeatureCache",
                    return_value=SimpleNamespace(metadata_identity="cache"),
                ),
                patch.object(inference, "make_loader", side_effect=loader),
                patch("punctum.training.atomic_json", side_effect=interrupted_write),
                self.assertRaisesRegex(RuntimeError, "simulated"),
            ):
                inference.export_representations(
                    model, frame(), "cache", output, device="cpu", workers=0
                )
            self.assertEqual(model.calls, 3)
            with patch.object(
                inference, "FeatureCache", return_value=SimpleNamespace(metadata_identity="cache")
            ), patch.object(
                inference,
                "make_loader",
                side_effect=AssertionError("All representations were already written"),
            ):
                queries, rows, margins = inference.export_representations(
                    model, frame(), "cache", output, device="cpu", workers=0
                )
            self.assertEqual(model.calls, 3)
            self.assertTrue((output / "complete.json").is_file())
            np.testing.assert_array_equal(np.asarray(queries)[:, 0, 0], [1, 2, 3])
            del queries, margins

    def test_cached_only_never_calls_encoder_extraction(self):
        cache_root = Path("features")
        weights = Path("weights")
        cache = SimpleNamespace(metadata_identity="cache")
        with (
            patch.object(inference, "validate_cache", return_value=cache) as validator,
            patch.object(inference, "verify_cached_weights") as verifier,
            patch.object(
                inference,
                "extract_features",
                side_effect=AssertionError("Encoder extraction is forbidden"),
            ),
        ):
            self.assertIs(
                inference.prepare_features(
                    frame(), cache_root, weights, vjepa_repo=Path("source"), cached_only=True
                ),
                cache,
            )
        validator.assert_called_once()
        verifier.assert_called_once_with(cache, weights)


if __name__ == "__main__":
    unittest.main()
