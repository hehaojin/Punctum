from __future__ import annotations
import gc
import hashlib
import math
from pathlib import Path
import time
import numpy as np
import pandas as pd
import torch
from sklearn.metrics import roc_auc_score
from tqdm import tqdm
from .model import (
    from_initialization,
    trainable_state,
    load_trainable,
    checkpoint_state,
    qformer_config,
    svm_loss,
)
from .data import to_device, validate_frame
from .runtime import (
    set_seed,
    precision,
    validate_device,
    capture_rng_state,
    restore_rng_state,
    torch_load,
    torch_save,
    file_sha,
    digest,
    atomic_json,
    atomic_csv,
    freeze_json,
    read_json,
    file_lock,
)


def optimizer_for(model):
    excluded = {id(p) for p in model.classification_head[-1].parameters()}
    bridge = [
        p
        for name, p in model.named_parameters()
        if name.startswith("visual_bridge.") and p.requires_grad
    ]
    other = [
        p
        for name, p in model.named_parameters()
        if not name.startswith("visual_bridge.") and p.requires_grad
    ]
    main = [p for p in other if id(p) not in excluded]
    head = [p for p in other if id(p) in excluded]
    groups = [
        dict(params=main, lr=1.5e-4),
        dict(params=head, lr=1.5e-4, weight_decay=0.0),
        dict(params=bridge, lr=3.75e-5),
    ]
    groups = [group for group in groups if group["params"]]
    return torch.optim.AdamW(groups, lr=1.5e-4, weight_decay=0.1)


def initialization_identity(payload):
    result = hashlib.sha256()
    result.update(digest(qformer_config(payload)).encode())
    state = checkpoint_state(payload)
    for name in sorted(state):
        if not name.startswith("qformer."):
            continue
        tensor = state[name].detach().cpu().contiguous()
        result.update(
            digest(dict(name=name, shape=list(tensor.shape), dtype=str(tensor.dtype))).encode()
        )
        result.update(memoryview(tensor.reshape(-1).view(torch.uint8).numpy()).cast("B"))
    return result.hexdigest()


def _loader(factory, frame, seed, epoch=None, shuffle=False, workers=2):
    return factory(frame, seed=seed, epoch=epoch, shuffle=shuffle, workers=workers)


def validate(model, frame, loader_factory, device, seed, workers=2):
    model.eval()
    model.force_frozen_eval()
    scores, labels = [], []
    loader = _loader(loader_factory, frame, seed, workers=workers)
    with torch.inference_mode(), torch.autocast(
        device_type=torch.device(device).type, enabled=False
    ):
        for features, target, _, _ in tqdm(loader, desc="Source validation"):
            logits, _, _ = model.forward_queries(to_device(features, device), apply_dropout=False)
            scores.append(logits.float().reshape(-1).cpu().numpy())
            labels.append(target.numpy())
    if not scores:
        raise ValueError("Source validation contains no samples")
    return float(roc_auc_score(np.concatenate(labels), np.concatenate(scores)))


def _scaler():
    try:
        return torch.amp.GradScaler("cuda", enabled=False)
    except (AttributeError, TypeError):
        return torch.cuda.amp.GradScaler(enabled=False)


def model_configuration(model, seed):
    return dict(
        seed=int(seed),
        input_dim=model.input_dim,
        layers=[11, 23, 37, 47],
        selected_tokens=model.selected_tokens,
        encoder_dim=int(model.reader_config["encoder_hidden_size"]),
        queries=32,
        representation_dim=int(model.reader_config["hidden_size"]),
        adapter_bottleneck=32,
        fusion="global",
        classifier="squared_hinge",
        reader_config=model.reader_config,
    )


def train_model(
    source,
    initialization,
    output,
    *,
    seed=2027,
    device="cuda:0",
    workers=2,
    loader_factory=None,
    contract=None,
    resume=True,
):
    if loader_factory is None:
        raise ValueError("Training requires a feature-cache loader")
    if isinstance(initialization, (str, Path)):
        initialization = torch_load(initialization)
    source = validate_frame(source, source=True, labeled=True)
    source = source.sort_values("path").reset_index(drop=True)
    train = source[source.split.eq("train")].reset_index(drop=True)
    val = source[source.split.eq("val")].reset_index(drop=True)
    device = validate_device(device)
    precision()
    output = Path(output)
    settings = dict(
        seed=int(seed),
        initialization=initialization_identity(initialization),
        members=source[["path", "label", "generator", "split"]].to_dict("records"),
        queries=32,
        epochs=5,
        optimizer="AdamW",
        learning_rate=1.5e-4,
        bridge_learning_rate=3.75e-5,
        weight_decay=0.1,
        svm_head_weight_decay=0.0,
        svm_regularization=1.0,
        svm_train_samples=len(train),
        microbatch=1,
        effective_batch=2,
        grad_clip=5.0,
        scheduler="CosineAnnealingLR",
        scheduler_t_max=5,
        precision="float32",
        amp=False,
        tf32=False,
        checkpoint="final epoch",
        inputs=contract or {},
    )
    identity = digest(settings)
    final = output / "punctum.pt"
    done = output / "complete.json"
    last = output / "last_checkpoint.pt"
    with file_lock(output / ".training.lock"):
        freeze_json(output / "training.json", settings)
        if done.is_file():
            marker = read_json(done)
            if not resume:
                raise RuntimeError(
                    "Training already exists. Choose another output directory for a new run"
                )
            if (
                marker["identity"] != identity
                or not final.is_file()
                or file_sha(final) != marker["checkpoint_sha256"]
            ):
                raise RuntimeError("Completed model identity or checksum differs")
            print("[reuse] completed five-epoch model", flush=True)
            return final
        if last.is_file() and not resume:
            raise RuntimeError(
                "A training checkpoint already exists. Resume it or choose another output directory"
            )
        set_seed(seed)
        model = from_initialization(initialization, seed=seed).float().to(device)
        model.force_frozen_eval()
        trainable = [p for p in model.parameters() if p.requires_grad]
        optimizer = optimizer_for(model)
        scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=5)
        scaler = _scaler()
        start_epoch, history, prior_seconds = 1, [], 0.0
        started = time.perf_counter()
        if last.is_file():
            saved = torch_load(last)
            if saved["identity"] != identity:
                raise RuntimeError(
                    "Resume checkpoint belongs to different inputs or training settings"
                )
            load_trainable(model, saved["model"])
            optimizer.load_state_dict(saved["optimizer"])
            scheduler.load_state_dict(saved["scheduler"])
            scaler.load_state_dict(saved["scaler"])
            restore_rng_state(saved["rng_state"])
            start_epoch = int(saved["epoch"]) + 1
            history = list(saved["history"])
            prior_seconds = float(saved["training_seconds"])
            print(f"[resume] epoch {start_epoch}", flush=True)
        for epoch in range(start_epoch, 6):
            model.train()
            model.force_frozen_eval()
            loader = _loader(
                loader_factory, train, seed, epoch=epoch, shuffle=True, workers=workers
            )
            optimizer.zero_grad(set_to_none=True)
            totals = {}
            for step, (features, target, _, _) in enumerate(
                tqdm(loader, desc=f"Training epoch {epoch}/5"), 1
            ):
                if target.numel() != 1:
                    raise ValueError(
                        "Training requires one video per microbatch and two-step gradient accumulation"
                    )
                features = to_device(features, device)
                target = target.to(device, non_blocking=True)
                with torch.autocast(device_type=device.type, enabled=False):
                    loss, terms = svm_loss(model, features, target, train_samples=len(train))
                if not math.isfinite(float(loss.detach())):
                    raise RuntimeError("Training loss became nonfinite")
                for name, value in terms.items():
                    totals.setdefault(name, []).append(value)
                scaler.scale(loss / 2).backward()
                if step % 2 and step != len(loader):
                    continue
                scaler.unscale_(optimizer)
                norm = torch.nn.utils.clip_grad_norm_(trainable, max_norm=5.0)
                if not torch.isfinite(norm):
                    raise RuntimeError("Gradient norm became nonfinite")
                scaler.step(optimizer)
                scaler.update()
                optimizer.zero_grad(set_to_none=True)
            scheduler.step()
            auc = validate(model, val, loader_factory, device, seed, workers)
            record = dict(
                epoch=epoch,
                **{f"train_{name}": float(np.mean(value)) for name, value in totals.items()},
                source_val_auc_diagnostic=auc,
                learning_rate_after_epoch=float(optimizer.param_groups[0]["lr"]),
            )
            history.append(record)
            atomic_csv(output / "train_history.csv", pd.DataFrame(history))
            torch_save(
                last,
                dict(
                    identity=identity,
                    epoch=epoch,
                    config=model_configuration(model, seed),
                    model=trainable_state(model),
                    optimizer=optimizer.state_dict(),
                    scheduler=scheduler.state_dict(),
                    scaler=scaler.state_dict(),
                    rng_state=capture_rng_state(),
                    history=history,
                    training_seconds=prior_seconds + time.perf_counter() - started,
                ),
            )
            print("[epoch] " + str(record), flush=True)
        saved = torch_load(last)
        torch_save(final, dict(model=saved["model"], config=saved["config"]))
        atomic_json(
            done,
            dict(
                identity=identity,
                checkpoint_sha256=file_sha(final),
                fixed_epoch=5,
                training_seconds=saved["training_seconds"],
            ),
        )
        del model
        gc.collect()
        if device.type == "cuda":
            torch.cuda.empty_cache()
    return final


def export_queries(
    model,
    frame,
    output,
    *,
    seed=2027,
    device="cuda:0",
    workers=2,
    loader_factory=None,
    identity=None,
):
    if loader_factory is None:
        raise ValueError("Embedding export requires a feature-cache loader")
    frame = validate_frame(frame).sort_values("path").reset_index(drop=True)
    output = Path(output)
    device = validate_device(device)
    contract = dict(
        identity=identity,
        queries=32,
        rows=frame[["path", "label", "generator", "split"]].to_dict("records"),
    )
    with file_lock(output / ".export.lock"):
        freeze_json(output / "inputs.json", contract)
        marker = output / "complete.json"
        if marker.is_file():
            done = read_json(marker)
            for name, sha in done["files"].items():
                if file_sha(output / name) != sha:
                    raise RuntimeError(f"Export checksum differs: {name}")
            return np.load(output / "queries.npy", mmap_mode="r"), pd.read_csv(output / "index.csv")
        progress = output / "progress.json"
        start = int(read_json(progress)["rows_written"]) if progress.is_file() else 0
        if not 0 <= start <= len(frame):
            raise RuntimeError("Embedding export progress is outside the frozen input list")
        maps = {}
        hidden = int(model.reader_config["hidden_size"])
        for name, shape, dtype in (
            ("queries", (len(frame), 32, hidden), np.float32),
            ("margin", (len(frame),), np.float64),
        ):
            temporary = output / (name + ".partial.npy")
            final = output / (name + ".npy")
            path = temporary if temporary.exists() or not final.exists() else final
            if start and not path.exists():
                raise RuntimeError(f"Missing partial export array: {path}")
            maps[name] = np.lib.format.open_memmap(
                path, mode="r+" if path.exists() else "w+", dtype=dtype, shape=shape
            )
            if maps[name].shape != shape or maps[name].dtype != dtype:
                raise RuntimeError(f"Partial export array geometry differs: {path}")
        model.to(device).float().eval()
        model.force_frozen_eval()
        loader = (
            _loader(loader_factory, frame.iloc[start:], seed, workers=workers)
            if start < len(frame)
            else ()
        )
        with torch.inference_mode(), torch.autocast(device_type=device.type, enabled=False):
            for index, (features, labels, generators, paths) in enumerate(
                tqdm(loader, desc="Exporting query representations"), start
            ):
                expected = frame.iloc[index]
                if (
                    len(paths) != 1
                    or str(paths[0]) != str(expected.path)
                    or int(labels[0]) != int(expected.label)
                    or str(generators[0]) != str(expected.generator)
                ):
                    raise RuntimeError(
                        "Embedding loader returned a different video, label or generator order"
                    )
                logits, queries, _ = model.forward_queries(
                    to_device(features, device), apply_dropout=False
                )
                if len(queries) != 1:
                    raise RuntimeError("Embedding export requires one video per batch")
                value = queries[0].float().cpu().numpy()
                margin = logits.float().reshape(-1)[0].cpu().numpy()
                if not np.isfinite(value).all() or not np.isfinite(margin):
                    raise RuntimeError("Nonfinite exported query representation or SVM margin")
                maps["queries"][index] = value
                maps["margin"][index] = margin
                if (index + 1) % 256 == 0 or index + 1 == len(frame):
                    for array in maps.values():
                        array.flush()
                    atomic_json(progress, dict(rows_written=index + 1))
        for array in maps.values():
            array.flush()
        del array, maps
        for name in ("queries", "margin"):
            temporary = output / (name + ".partial.npy")
            if temporary.exists():
                temporary.replace(output / (name + ".npy"))
        index = frame[["path", "label", "generator", "split"]].copy()
        index["svm_margin"] = np.load(output / "margin.npy", mmap_mode="r")
        atomic_csv(output / "index.csv", index)
        names = ("queries.npy", "margin.npy", "index.csv")
        atomic_json(marker, dict(files={name: file_sha(output / name) for name in names}))
    return np.load(output / "queries.npy", mmap_mode="r"), index
