import hashlib
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import numpy as np
import pandas as pd
import torch

from punctum import backbone
from punctum.features import FeatureCache, _atomic_json, _lease, _process_exists
from punctum.features import extract_features, extraction_metadata, validate_arrays, validate_cache
from punctum.selection import GRID_TOKENS, midrank, region_ids, select_features, select_indices


def feature_values():
    selected = select_indices(np.zeros((4, GRID_TOKENS), np.float32))
    tokens = np.zeros((4, 256, 1664), np.float16)
    tokens[:, :, 0] = np.arange(256, dtype=np.float16)
    mean = np.full((4, 1664), 2.0, np.float16)
    return dict(tokens=tokens, global_mean=mean, dense_indices=selected)


def snapshot(paths):
    return {
        str(p): (p.stat().st_mtime_ns, hashlib.sha256(p.read_bytes()).hexdigest()) for p in paths
    }


class SelectionTests(unittest.TestCase):
    def test_regions_cover_full_grid_and_fixed_quotas(self):
        regions = region_ids(np.arange(GRID_TOKENS))
        np.testing.assert_array_equal(np.bincount(regions, minlength=32), np.full(32, 576))
        rng = np.random.default_rng(71)
        ranks = rng.random((4, GRID_TOKENS), dtype=np.float32)
        selected = select_indices(ranks)
        self.assertEqual(selected.shape, (256,))
        self.assertEqual(selected.dtype, np.int32)
        self.assertTrue((np.diff(selected) > 0).all())
        np.testing.assert_array_equal(np.bincount(regions[selected], minlength=32), np.full(32, 8))
        scores = ranks.max(0)
        expected = []
        for region in range(32):
            candidates = np.flatnonzero(regions == region)
            expected.extend(sorted(candidates, key=lambda p: (-float(scores[p]), int(p)))[:8])
        np.testing.assert_array_equal(selected, np.sort(expected))

    def test_equal_scores_choose_smallest_original_positions(self):
        regions = region_ids(np.arange(GRID_TOKENS))
        selected = select_indices(np.ones((4, GRID_TOKENS), np.float32))
        expected = np.sort(np.concatenate([np.flatnonzero(regions == r)[:8] for r in range(32)]))
        np.testing.assert_array_equal(selected, expected)

    def test_full_grid_midrank_ties_and_layer_maximum(self):
        np.testing.assert_array_equal(
            midrank([2.0, 1.0, 1.0, 3.0]), np.array([2 / 3, 1 / 6, 1 / 6, 1], np.float32)
        )
        regions = region_ids(np.arange(GRID_TOKENS))
        ranks = np.zeros((4, GRID_TOKENS), np.float32)
        expected = []
        for region in range(32):
            candidates = np.flatnonzero(regions == region)
            ranks[region % 4, candidates[-8:]] = 1.0
            expected.extend(candidates[-8:])
        np.testing.assert_array_equal(select_indices(ranks), np.sort(expected))
        with self.assertRaises(ValueError):
            midrank([float("nan")])
        with self.assertRaises(ValueError):
            select_indices(np.zeros((4, 256), np.float32))

    def test_global_mean_uses_full_grid_and_layers_share_indices(self):
        grid = torch.arange(GRID_TOKENS, dtype=torch.float32).reshape(-1, 1)
        layers = [grid.expand(-1, 1664) + layer * 3 for layer in range(4)]
        values = np.zeros((4, GRID_TOKENS), np.float32)
        selected = select_indices(values)
        with patch("punctum.selection.novelty", return_value=torch.zeros(GRID_TOKENS)):
            feature = select_features(layers)
        np.testing.assert_array_equal(feature["dense_indices"], selected)
        np.testing.assert_array_equal(
            feature["global_mean"], torch.stack([x.mean(0) for x in layers]).half().numpy()
        )
        np.testing.assert_array_equal(
            feature["tokens"], torch.stack([x[selected] for x in layers]).half().numpy()
        )
        self.assertFalse(
            np.array_equal(
                feature["global_mean"],
                feature["tokens"].astype(np.float32).mean(1).astype(np.float16),
            )
        )

    def test_preprocessing_matches_rounded_uniform_and_bicubic_crop(self):
        np.testing.assert_array_equal(
            backbone.uniform_indices(71), np.rint(np.linspace(0, 70, 64)).astype(np.int64)
        )
        frames = torch.arange(2 * 3 * 7 * 11, dtype=torch.float32).reshape(2, 3, 7, 11) / 100
        short = round((256 / 224) * 384)
        height, width = round(7 * short / 7), round(11 * short / 7)
        resized = torch.nn.functional.interpolate(
            frames, size=(height, width), mode="bicubic", align_corners=False, antialias=True
        )
        expected = resized[
            :,
            :,
            (height - 384) // 2 : (height - 384) // 2 + 384,
            (width - 384) // 2 : (width - 384) // 2 + 384,
        ]
        torch.testing.assert_close(backbone.resize_center(frames), expected, rtol=0, atol=0)
        with self.assertRaises(ValueError):
            backbone.uniform_indices(0)


class CacheTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.cache_root = self.root / "cache"
        self.bundle = self.root / "weights"
        self.repo = self.root / "encoder"
        for path in (self.cache_root, self.bundle, self.repo):
            path.mkdir()
        (self.bundle / "backbone.pt").write_bytes(b"weights")
        (self.repo / "hubconf.py").write_text(
            "vjepa2_1_vit_gigantic_384 = None\n", encoding="utf-8"
        )
        self.video = self.root / "video.mp4"
        self.video.write_bytes(b"video")
        self.metadata = extraction_metadata(self.cache_root, self.bundle, self.repo)
        _atomic_json(self.cache_root / "metadata.json", self.metadata)
        self.cache = FeatureCache(self.cache_root)
        self.feature = feature_values()
        self.cache.put(str(self.video), self.feature, self.video.stat())
        self.frame = pd.DataFrame(
            [dict(path=str(self.video), label=0, generator="real", split="target")]
        )

    def test_roundtrip_and_reads_leave_source_and_cache_unchanged(self):
        watched = [
            self.video,
            self.bundle / "backbone.pt",
            self.repo / "hubconf.py",
            self.cache_root / "metadata.json",
            self.cache.path_for(self.video),
        ]
        before = snapshot(watched)
        loaded = self.cache.get(str(self.video))
        for key in self.feature:
            np.testing.assert_array_equal(loaded[key], self.feature[key])
        self.assertEqual(before, snapshot(watched))
        self.assertEqual(self.cache.metadata_identity, self.metadata["identity"])
        self.assertEqual(
            validate_cache(self.frame, self.cache_root).metadata_identity, self.metadata["identity"]
        )

    def test_reuse_never_initializes_encoder_and_reports_alignment(self):
        watched = [self.video, self.cache.path_for(self.video), self.cache_root / "metadata.json"]
        before = snapshot(watched)
        calls = []
        with patch.object(
            backbone, "Backbone", side_effect=AssertionError("Backbone must stay unloaded")
        ):
            result = extract_features(
                self.frame,
                self.cache_root,
                self.bundle,
                self.repo,
                progress=lambda *args: calls.append(args),
            )
        self.assertTrue(result.frame.equals(self.frame))
        self.assertEqual(calls, [(1, 1, str(self.video), True)])
        self.assertEqual(before, snapshot(watched))

    def test_changed_video_and_incompatible_cache_identity_are_rejected(self):
        with self.assertRaises(ValueError):
            FeatureCache(self.cache_root, "another-extraction")
        self.video.write_bytes(b"changed-video")
        with self.assertRaises(ValueError):
            self.cache.get(str(self.video))
        with self.assertRaises(FileNotFoundError):
            self.cache.get(str(self.root / "missing.mp4"))

    def test_weight_or_source_changes_are_rejected_without_rewriting_features(self):
        feature_file = self.cache.path_for(self.video)
        before = snapshot([feature_file, self.cache_root / "metadata.json"])
        (self.bundle / "backbone.pt").write_bytes(b"different-weights")
        with self.assertRaises(ValueError):
            extract_features(self.frame, self.cache_root, self.bundle, self.repo)
        self.assertEqual(before, snapshot([feature_file, self.cache_root / "metadata.json"]))
        (self.bundle / "backbone.pt").write_bytes(b"weights")
        (self.repo / "hubconf.py").write_text(
            'vjepa2_1_vit_gigantic_384 = "changed"\n', encoding="utf-8"
        )
        with self.assertRaises(ValueError):
            extract_features(self.frame, self.cache_root, self.bundle, self.repo)
        self.assertEqual(before, snapshot([feature_file, self.cache_root / "metadata.json"]))

    def test_malformed_dtype_indices_quotas_and_values_are_rejected(self):
        changes = [
            dict(tokens=self.feature["tokens"].astype(np.float32)),
            dict(dense_indices=self.feature["dense_indices"].astype(np.int64)),
            dict(dense_indices=np.arange(256, dtype=np.int32)),
            dict(dense_indices=np.zeros(256, dtype=np.int32)),
            dict(global_mean=np.full((4, 1664), np.nan, np.float16)),
        ]
        for change in changes:
            with self.subTest(change=list(change)):
                with self.assertRaises(ValueError):
                    validate_arrays({**self.feature, **change})

    def test_mismatched_npz_metadata_is_rejected(self):
        destination = self.cache.path_for(self.video)
        with np.load(destination, allow_pickle=False) as arrays:
            values = {key: arrays[key].copy() for key in arrays.files}
        metadata = json.loads(str(values["metadata"].item()))
        metadata["identity"] = "different"
        values["metadata"] = np.asarray(json.dumps(metadata))
        np.savez_compressed(destination, **values)
        with self.assertRaises(ValueError):
            self.cache.get(str(self.video))

    def test_duplicate_or_empty_input_fails_before_creating_cache(self):
        destination = self.root / "unused"
        with self.assertRaises(ValueError):
            extract_features(
                pd.concat([self.frame, self.frame]), destination, self.bundle, self.repo
            )
        with self.assertRaises(ValueError):
            extract_features(pd.DataFrame(columns=["path"]), destination, self.bundle, self.repo)
        self.assertFalse(destination.exists())

    def test_lock_cleanup_and_process_liveness(self):
        lock = self.root / "video.lock"
        self.assertTrue(_process_exists(os.getpid()))
        with _lease(lock):
            self.assertTrue((lock / "owner.json").is_file())
            with self.assertRaises(RuntimeError):
                with _lease(lock, timeout=0.01):
                    pass
        self.assertFalse(lock.exists())


if __name__ == "__main__":
    unittest.main()
