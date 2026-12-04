import gc
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import numpy as np
import pandas as pd
import torch
from torch.utils.data import DataLoader, Dataset
from transformers.models.blip_2.configuration_blip_2 import Blip2QFormerConfig
from transformers.models.blip_2.modeling_blip_2 import Blip2QFormerModel
from punctum.model import PunctumModel, load_trainable, trainable_state, svm_loss
from punctum.training import optimizer_for, train_model, export_queries
from punctum.runtime import torch_load, file_sha


def tiny_setup():
    torch.manual_seed(8)
    config = dict(
        hidden_size=32,
        num_hidden_layers=2,
        num_attention_heads=4,
        intermediate_size=64,
        encoder_hidden_size=32,
        hidden_dropout_prob=0.1,
        attention_probs_dropout_prob=0.1,
        cross_attention_frequency=2,
    )
    body = Blip2QFormerModel(Blip2QFormerConfig(**config)).state_dict()
    payload = dict(
        model={"qformer." + k: v for k, v in body.items()},
        model_config=dict(
            input_dim=32,
            hidden_size=32,
            num_hidden_layers=2,
            num_attention_heads=4,
            intermediate_size=64,
            cross_attention_frequency=2,
            dropout=0.1,
        ),
    )
    return config, body, payload


class TinyVideos(Dataset):
    def __init__(self, frame):
        self.frame = frame.reset_index(drop=True)

    def __len__(self):
        return len(self.frame)

    def __getitem__(self, index):
        row = self.frame.iloc[index]
        generator = torch.Generator().manual_seed(sum(row.path.encode()))
        feature = dict(
            tokens=torch.randn(4, 8, 8, generator=generator).half(),
            global_mean=torch.randn(4, 8, generator=generator).half(),
        )
        return feature, torch.tensor(int(row.label)), row.generator, row.path


def tiny_loader(frame, seed, epoch=None, shuffle=False, workers=0):
    generator = torch.Generator().manual_seed(seed + (0 if epoch is None else epoch))
    return DataLoader(TinyVideos(frame), batch_size=1, shuffle=shuffle, generator=generator)


def tiny_source():
    return pd.DataFrame(
        [
            dict(
                path=f"/data/{split}/{label}_{i}.mp4",
                label=label,
                generator="real" if label == 0 else "Open-Sora",
                split=split,
            )
            for split in ("train", "val")
            for label in (0, 1)
            for i in range(2)
        ]
    )


class Models(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.set_num_threads(2)
        cls.config, cls.body, cls.payload = tiny_setup()

    def make_model(self, seed=2027):
        return PunctumModel(self.config, seed=seed, body=self.body, input_dim=8, selected_tokens=8)

    def test_query_shape_frozen_parameters_and_gradient_flow(self):
        model = self.make_model()
        model.train()
        model.force_frozen_eval()
        feature, y, _, _ = TinyVideos(tiny_source())[0]
        feature = {k: v[None] for k, v in feature.items()}
        logits, queries, diagnostics = model.forward_queries(feature)
        self.assertEqual(tuple(logits.shape), (1, 1))
        self.assertEqual(tuple(queries.shape), (1, 32, 32))
        self.assertEqual(tuple(diagnostics["layer_weights"].shape), (1, 4))
        loss, _ = svm_loss(model, feature, y[None], 4)
        loss.backward()
        self.assertFalse(model.legacy.qformer.training)
        self.assertTrue(all(p.grad is None for p in model.legacy.qformer.parameters()))
        self.assertGreater(model.visual_bridge.weight.grad.abs().sum().item(), 0.0)
        self.assertGreater(model.legacy.query_tokens.grad.abs().sum().item(), 0.0)
        self.assertTrue(
            all(torch.isfinite(p.grad).all() for p in model.parameters() if p.grad is not None)
        )

    def test_initialization_and_state_replay(self):
        first, second = self.make_model(), self.make_model()
        for key, value in first.state_dict().items():
            torch.testing.assert_close(value, second.state_dict()[key], atol=0, rtol=0)
        self.assertEqual(len(trainable_state(first)), 39)
        load_trainable(second, trainable_state(first))
        changed = trainable_state(first)
        changed["legacy.query_tokens"] = changed["legacy.query_tokens"].repeat(1, 2, 1)
        with self.assertRaises(RuntimeError):
            load_trainable(second, changed)

    def test_svm_penalty_and_optimizer_group_rules(self):
        model = self.make_model()
        feature, y, _, _ = TinyVideos(tiny_source())[0]
        feature = {k: v[None] for k, v in feature.items()}
        margin = model(feature).reshape(-1)
        expected = torch.relu(1 - (y[None].float() * 2 - 1) * margin).square().mean()
        expected = expected + model.classification_head[-1].weight.square().sum() / 8
        actual, _ = svm_loss(model, feature, y[None], 4)
        torch.testing.assert_close(actual, expected, atol=0, rtol=0)
        optimizer = optimizer_for(model)
        self.assertEqual([g["lr"] for g in optimizer.param_groups], [1.5e-4, 1.5e-4, 3.75e-5])
        self.assertEqual([g["weight_decay"] for g in optimizer.param_groups], [0.1, 0.0, 0.1])
        head_ids = {id(p) for p in model.classification_head[-1].parameters()}
        self.assertEqual({id(p) for p in optimizer.param_groups[1]["params"]}, head_ids)

    def test_fixed_training_and_epoch_resume_are_identical(self):
        source = tiny_source()
        constructor = lambda _payload, seed=2027: self.make_model(seed)
        with tempfile.TemporaryDirectory() as temporary, patch(
            "punctum.training.from_initialization", constructor
        ):
            root = Path(temporary)
            complete = train_model(
                source,
                self.payload,
                root / "complete",
                device="cpu",
                workers=0,
                loader_factory=tiny_loader,
            )

            def interrupted(frame, seed, epoch=None, shuffle=False, workers=0):
                if epoch == 3:
                    raise RuntimeError("interrupted")
                return tiny_loader(frame, seed, epoch, shuffle, workers)

            with self.assertRaisesRegex(RuntimeError, "interrupted"):
                train_model(
                    source,
                    self.payload,
                    root / "resumed",
                    device="cpu",
                    workers=0,
                    loader_factory=interrupted,
                )
            resumed = train_model(
                source,
                self.payload,
                root / "resumed",
                device="cpu",
                workers=0,
                loader_factory=tiny_loader,
            )
            a, b = torch_load(complete), torch_load(resumed)
            for key, value in a["model"].items():
                torch.testing.assert_close(value, b["model"][key], atol=0, rtol=0)
            state = torch_load(root / "resumed/last_checkpoint.pt")
            self.assertEqual(state["epoch"], 5)
            self.assertEqual(state["scheduler"]["T_max"], 5)
            before = file_sha(resumed)
            again = train_model(
                source,
                self.payload,
                root / "resumed",
                device="cpu",
                workers=0,
                loader_factory=tiny_loader,
            )
            self.assertEqual(file_sha(again), before)
            with self.assertRaisesRegex(RuntimeError, "another output"):
                train_model(
                    source,
                    self.payload,
                    root / "resumed",
                    device="cpu",
                    workers=0,
                    loader_factory=tiny_loader,
                    resume=False,
                )

    def test_export_keeps_full_queries_and_video_alignment(self):
        source = tiny_source().iloc[::-1].reset_index(drop=True)
        model = self.make_model()
        with tempfile.TemporaryDirectory() as temporary:
            queries, rows = export_queries(
                model,
                source,
                temporary,
                device="cpu",
                workers=0,
                loader_factory=tiny_loader,
                identity="aligned",
            )
            self.assertEqual(queries.shape, (8, 32, 32))
            self.assertEqual(rows.path.tolist(), sorted(source.path))
            self.assertEqual(
                set(rows.columns), {"path", "label", "generator", "split", "svm_margin"}
            )
            second, index = export_queries(
                model,
                source,
                temporary,
                device="cpu",
                workers=0,
                loader_factory=tiny_loader,
                identity="aligned",
            )
            np.testing.assert_array_equal(queries, second)
            del queries, second
            gc.collect()

    def test_export_rejects_loader_identity_mismatch(self):
        source = tiny_source()
        model = self.make_model()

        def wrong_loader(frame, seed, epoch=None, shuffle=False, workers=0):
            return tiny_loader(frame.iloc[::-1], seed, epoch, shuffle, workers)

        with tempfile.TemporaryDirectory() as temporary:
            with self.assertRaisesRegex(RuntimeError, "different video"):
                export_queries(
                    model,
                    source,
                    temporary,
                    device="cpu",
                    workers=0,
                    loader_factory=wrong_loader,
                    identity="aligned",
                )
            gc.collect()

    def test_training_rejects_target_members(self):
        source = tiny_source()
        source.loc[0, "split"] = "target"
        with tempfile.TemporaryDirectory() as temporary:
            with self.assertRaisesRegex(ValueError, "train and val"):
                train_model(
                    source,
                    self.payload,
                    temporary,
                    device="cpu",
                    workers=0,
                    loader_factory=tiny_loader,
                )


if __name__ == "__main__":
    unittest.main()
