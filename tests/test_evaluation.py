import json
from pathlib import Path
import tempfile
import unittest

import numpy as np
import pandas as pd
from sklearn.metrics import average_precision_score, roc_auc_score

from punctum.evaluation import evaluate


def predictions():
    return pd.DataFrame(
        {
            "path": [f"/videos/{i}.mp4" for i in range(6)],
            "label": [0, 0, 0, 1, 1, 1],
            "generator": ["real", "real", "real", "T2V/A", "T2V/A", "I2V/B"],
            "split": ["target"] * 6,
            "anomaly_score": [0.1, 0.4, 0.6, 0.8, 0.9, 0.2],
            "real_pvalue": [0.9, 0.03, 0.1, 0.01, 0.01, 0.3],
            "prediction": [0, 1, 0, 1, 1, 0],
        }
    )


class EvaluationTests(unittest.TestCase):
    def test_overall_and_shared_real_generator_slices(self):
        frame = predictions()
        result = evaluate(frame)
        overall = result["overall"]
        self.assertEqual(overall["rows"], 6)
        self.assertEqual((overall["tn"], overall["fp"], overall["fn"], overall["tp"]), (2, 1, 1, 2))
        self.assertEqual(overall["auc"], roc_auc_score(frame.label, frame.anomaly_score))
        self.assertEqual(overall["ap"], average_precision_score(frame.label, frame.anomaly_score))
        self.assertAlmostEqual(overall["acc"], 2 / 3)
        self.assertAlmostEqual(overall["bacc"], 2 / 3)
        groups = {row["generator"]: row for row in result["per_generator"]}
        self.assertEqual(groups["T2V/A"]["real_rows"], 3)
        self.assertEqual(groups["I2V/B"]["real_rows"], 3)
        self.assertEqual(groups["T2V/A"]["fake_rows"], 2)
        self.assertEqual(groups["I2V/B"]["fake_rows"], 1)
        self.assertEqual(groups["T2V/A"]["auc"], 1)
        self.assertAlmostEqual(groups["I2V/B"]["auc"], 1 / 3)
        self.assertAlmostEqual(result["mean_generator_auc"], 2 / 3)
        self.assertAlmostEqual(result["worst_generator_auc"], 1 / 3)
        self.assertEqual(result["worst_generator"], "I2V/B")
        self.assertNotEqual(overall["auc"], result["mean_generator_auc"])

    def test_saves_metrics_and_per_generator_rows(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = evaluate(predictions(), tmp)
            loaded = json.loads((Path(tmp) / "metrics.json").read_text())
            self.assertEqual(loaded, result)
            groups = pd.read_csv(Path(tmp) / "per_generator.csv")
            self.assertEqual(set(groups.generator), {"I2V/B", "T2V/A"})
            self.assertEqual(
                set(p.name for p in Path(tmp).iterdir()), {"metrics.json", "per_generator.csv"}
            )

    def test_rejects_duplicate_paths_and_nonbinary_labels(self):
        frame = predictions()
        frame.loc[1, "path"] = frame.loc[0, "path"]
        with self.assertRaisesRegex(ValueError, "unique"):
            evaluate(frame)
        frame = predictions()
        frame["label"] = frame.label.astype(float)
        frame.loc[0, "label"] = 0.5
        with self.assertRaisesRegex(ValueError, "Real must be 0"):
            evaluate(frame)

    def test_rejects_single_class_missing_metadata_and_mixed_splits(self):
        frame = predictions()
        with self.assertRaisesRegex(ValueError, "both real and generated"):
            evaluate(frame[frame.label.eq(1)])
        with self.assertRaisesRegex(ValueError, "requires path"):
            evaluate(frame.drop(columns="label"))
        frame.loc[0, "split"] = "train"
        with self.assertRaisesRegex(ValueError, "one data split"):
            evaluate(frame)

    def test_rejects_nonfinite_scores_and_bad_pvalues(self):
        for column, value in [
            ("anomaly_score", np.inf),
            ("real_pvalue", np.nan),
            ("real_pvalue", -1),
        ]:
            frame = predictions()
            frame.loc[0, column] = value
            with self.assertRaisesRegex(ValueError, "finite"):
                evaluate(frame)

    def test_missing_identity_metadata_is_not_converted_to_a_generator_name(self):
        frame = predictions()
        frame.loc[4, "generator"] = None
        with self.assertRaisesRegex(ValueError, "metadata"):
            evaluate(frame)


if __name__ == "__main__":
    unittest.main()
