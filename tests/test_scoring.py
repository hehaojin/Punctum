import hashlib
import json
from pathlib import Path
import tempfile
import unittest

import joblib
import numpy as np
import pandas as pd
from sklearn.neighbors import LocalOutlierFactor

from punctum.scoring import ReferenceScorer, fit_reference, video_embeddings


def rows(count, split, real_count):
    return pd.DataFrame(
        {
            "path": [f"/videos/{split}/{i}.mp4" for i in range(count)],
            "label": [0] * real_count + [1] * (count - real_count),
            "generator": ["real"] * real_count + ["Open-Sora"] * (count - real_count),
            "split": [split] * count,
        }
    )


class ScoringTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        rng = np.random.default_rng(12)
        cls.train = rng.normal(size=(36, 32, 768)).astype(np.float32)
        cls.validation = rng.normal(size=(24, 32, 768)).astype(np.float32)
        cls.target = rng.normal(size=(513, 32, 768)).astype(np.float32)
        cls.train[:, :, -1] = np.float32(3)
        cls.train_rows = rows(36, "train", 32)
        cls.validation_rows = rows(24, "val", 20)

    def fit(self, directory, train=None, validation=None):
        return fit_reference(
            self.train if train is None else train,
            self.train_rows,
            self.validation if validation is None else validation,
            self.validation_rows,
            directory,
        )

    def test_same_float32_statistics_and_float64_lof_scores(self):
        with tempfile.TemporaryDirectory() as tmp:
            scorer = self.fit(tmp)
            real = self.train[:32].mean(axis=1)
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
            vectors = ((self.target.mean(axis=1) - center) / scale).astype(np.float32)
            expected = np.concatenate(
                [
                    -estimator.score_samples(np.asarray(vectors[i : i + 256], dtype=np.float64))
                    for i in range(0, len(vectors), 256)
                ]
            )
            np.testing.assert_array_equal(scorer.center, center)
            np.testing.assert_array_equal(scorer.scale, scale)
            np.testing.assert_array_equal(scorer.score(self.target), expected)
            self.assertEqual(scorer.center.dtype, np.float32)
            self.assertEqual(scorer.estimator._fit_X.dtype, np.float64)
            self.assertEqual(scorer.scale[-1], np.float32(1e-6))

    def test_generated_training_and_validation_rows_do_not_fit_reference(self):
        modified_train = self.train.copy()
        modified_validation = self.validation.copy()
        modified_train[32:] *= np.float32(10000)
        modified_validation[20:] += np.float32(500000)
        with tempfile.TemporaryDirectory() as tmp:
            first = self.fit(Path(tmp) / "first")
            second = self.fit(Path(tmp) / "second", modified_train, modified_validation)
            np.testing.assert_array_equal(first.center, second.center)
            np.testing.assert_array_equal(first.scale, second.scale)
            np.testing.assert_array_equal(first.estimator._fit_X, second.estimator._fit_X)
            np.testing.assert_array_equal(first.calibration, second.calibration)
            np.testing.assert_array_equal(
                first.score(self.target[:3]), second.score(self.target[:3])
            )

    def test_inclusive_ties_and_finite_sample_boundary(self):
        with tempfile.TemporaryDirectory() as tmp:
            scorer = self.fit(tmp)
            tied = ReferenceScorer(
                scorer.center, scorer.scale, scorer.estimator, np.zeros(19), alpha=0.05
            )
            pvalues, predictions = tied.calibrate([0, 1e-12, -1])
            np.testing.assert_array_equal(pvalues, [1, 0.05, 1])
            np.testing.assert_array_equal(predictions, [0, 1, 0])

    def test_serialized_assets_replay_without_refitting(self):
        with tempfile.TemporaryDirectory() as tmp:
            scorer = self.fit(tmp)
            before = {
                p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in Path(tmp).iterdir()
            }
            loaded = ReferenceScorer.load(tmp)
            self.assertEqual(set(before), {"standardization.npz", "lof.joblib", "calibration.json"})
            np.testing.assert_array_equal(scorer.score(self.target), loaded.score(self.target))
            first, second = scorer.predict(self.target), loaded.predict(self.target)
            for key in first:
                np.testing.assert_array_equal(first[key], second[key])
            after = {
                p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in Path(tmp).iterdir()
            }
            self.assertEqual(before, after)
            self.assertEqual(
                set(json.loads((Path(tmp) / "calibration.json").read_text())),
                {"alpha", "sorted_calibration_scores"},
            )
            with self.assertRaises(FileExistsError):
                scorer.save(tmp)
            self.assertEqual(
                before,
                {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in Path(tmp).iterdir()},
            )

    def test_rejects_target_rows_and_overlap_before_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "output"
            wrong = self.validation_rows.copy()
            wrong["split"] = "target"
            with self.assertRaisesRegex(ValueError, "only val"):
                fit_reference(self.train, self.train_rows, self.validation, wrong, output)
            self.assertFalse(output.exists())
            wrong = self.validation_rows.copy()
            wrong.loc[0, "path"] = self.train_rows.iloc[0].path
            with self.assertRaisesRegex(ValueError, "overlap"):
                fit_reference(self.train, self.train_rows, self.validation, wrong, output)
            self.assertFalse(output.exists())

    def test_rejects_other_query_counts_and_precision_changes(self):
        with self.assertRaises(ValueError):
            video_embeddings(np.zeros((2, 4, 768), dtype=np.float32))
        bad = self.target[:2].copy()
        bad[0, 0, 0] = np.nan
        with self.assertRaises(ValueError):
            video_embeddings(bad)
        with tempfile.TemporaryDirectory() as tmp:
            scorer = self.fit(tmp)
            with self.assertRaisesRegex(ValueError, "float32"):
                ReferenceScorer(
                    scorer.center.astype(np.float64),
                    scorer.scale,
                    scorer.estimator,
                    scorer.calibration,
                )
            wrong = LocalOutlierFactor(n_neighbors=5, novelty=True, metric="euclidean").fit(
                scorer.estimator._fit_X
            )
            joblib.dump(wrong, Path(tmp) / "lof.joblib")
            with self.assertRaisesRegex(ValueError, "10"):
                ReferenceScorer.load(tmp)

    def test_empty_prediction_is_well_defined(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = self.fit(tmp).predict(np.empty((0, 32, 768), dtype=np.float32))
            for value in result.values():
                self.assertEqual(value.shape, (0,))

    def test_reference_output_lock_prevents_concurrent_writes(self):
        with tempfile.TemporaryDirectory() as tmp:
            scorer = self.fit(Path(tmp) / "fitted")
            output = Path(tmp) / "other"
            lock = output / ".reference.lock"
            lock.mkdir(parents=True)
            with self.assertRaisesRegex(RuntimeError, "Another process"):
                scorer.save(output)
            self.assertEqual(list(output.iterdir()), [lock])
            lock.rmdir()
            scorer.save(output)
            self.assertEqual(
                set(p.name for p in output.iterdir()),
                {"standardization.npz", "lof.joblib", "calibration.json"},
            )


if __name__ == "__main__":
    unittest.main()
