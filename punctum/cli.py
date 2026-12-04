from __future__ import annotations

import argparse
from pathlib import Path

from .runtime import read_json


def parser_for(defaults):
    parser = argparse.ArgumentParser(prog="punctum", description="Detect AI-generated videos.")
    config_help = "JSON file with default paths and device settings"
    parser.add_argument("--config", help=config_help)
    commands = parser.add_subparsers(dest="command", required=True)
    descriptions = {
        "predict": "Detect videos and save per-video predictions",
        "evaluate": "Evaluate a labeled manifest or a saved prediction table",
        "train": "Train the detector and fit its real-video reference",
        "extract": "Precompute and reuse selected video features",
    }
    for name, description in descriptions.items():
        command = commands.add_parser(name, help=description, description=description)
        command.add_argument("--config", default=argparse.SUPPRESS, help=config_help)
        command.add_argument(
            "--weights", default=defaults.get("weights", "weights/punctum"), help="Model directory"
        )
        command.add_argument(
            "--vjepa-repo",
            default=defaults.get("vjepa_repo", "external/vjepa2"),
            help="Local V-JEPA source directory",
        )
        command.add_argument(
            "--cache",
            default=defaults.get("cache", "outputs/features"),
            help="Feature cache directory",
        )
        command.add_argument(
            "--device", default=defaults.get("device", "cuda:0"), help="PyTorch device"
        )
        command.add_argument(
            "--data-root", default=defaults.get("data_root"), help="Root for paths in a manifest"
        )
        inputs = command.add_mutually_exclusive_group(required=True)
        inputs.add_argument("--manifest", help="CSV manifest")
        if name in ("predict", "extract"):
            inputs.add_argument("--input", nargs="+", help="Video files or folders")
            command.add_argument("--recursive", action="store_true", help="Include subfolders")
        if name == "evaluate":
            inputs.add_argument("--predictions", help="Existing predictions.csv with labels")
        if name != "extract":
            command.add_argument(
                "--workers",
                type=int,
                default=defaults.get("workers", 2),
                help="Feature loader workers",
            )
            command.add_argument(
                "--cached-only", action="store_true", help="Require existing features"
            )
            command.add_argument("--output", default=f"outputs/{name}", help="Result directory")
        if name == "train":
            command.add_argument("--seed", type=int, default=2027, help="Training seed")
    return parser


def inputs_for(args, source=False, labeled=False):
    from .data import discover, read_manifest

    if args.manifest:
        return read_manifest(args.manifest, args.data_root, source=source, labeled=labeled)
    return discover(args.input, args.recursive)


def report_metrics(predictions, output):
    from .evaluation import evaluate

    metrics = evaluate(predictions, output)
    overall = metrics["overall"]
    print(
        f"Evaluated {overall['rows']:,} videos | AUROC {overall['auc']:.2%} | AP {overall['ap']:.2%}"
    )
    print(f"Metrics saved to {Path(output) / 'metrics.json'}")
    print(f"Per-generator metrics saved to {Path(output) / 'per_generator.csv'}")


def run(args):
    if getattr(args, "workers", 0) < 0:
        raise ValueError("workers must be nonnegative")
    if args.command == "evaluate" and args.predictions:
        import pandas as pd

        predictions = pd.read_csv(
            args.predictions,
            dtype={"path": str, "generator": str, "split": str},
            keep_default_na=False,
            float_precision="round_trip",
        )
        report_metrics(predictions, args.output)
        return
    if args.command == "extract":
        from .features import extract_features

        extract_features(inputs_for(args), args.cache, args.weights, args.vjepa_repo, args.device)
        print(f"Features saved to {args.cache}")
        return
    options = dict(
        cache_dir=args.cache,
        vjepa_repo=args.vjepa_repo,
        device=args.device,
        workers=args.workers,
        cached_only=args.cached_only,
    )
    if args.command == "train":
        from .workflows import train

        train(
            inputs_for(args, source=True, labeled=True),
            args.weights,
            args.output,
            seed=args.seed,
            **options,
        )
        return
    from .inference import predict

    evaluation = args.command == "evaluate"
    frame = inputs_for(args, labeled=evaluation)
    if evaluation:
        if frame.split.nunique() != 1:
            raise ValueError("Evaluate one split at a time")
        if set(frame.label) != {0, 1}:
            raise ValueError("Evaluation requires both real and generated videos")
    predictions = predict(frame, args.weights, output=args.output, **options)
    print(
        f"Predictions for {len(predictions):,} videos saved to {Path(args.output) / 'predictions.csv'}"
    )
    if evaluation:
        report_metrics(predictions, args.output)
    else:
        fields = ["path", "prediction_label", "anomaly_score", "real_pvalue"]
        print(predictions[fields].head().to_string(index=False))


def main(argv=None):
    preparser = argparse.ArgumentParser(add_help=False)
    preparser.add_argument("--config")
    known, _ = preparser.parse_known_args(argv)
    try:
        defaults = read_json(known.config) if known.config else {}
        if not isinstance(defaults, dict):
            raise ValueError("Configuration must be a JSON object")
    except (OSError, ValueError) as exc:
        preparser.error(str(exc))
    parser = parser_for(defaults)
    args = parser.parse_args(argv)
    try:
        run(args)
    except (OSError, ValueError, RuntimeError) as exc:
        parser.exit(1, f"error: {exc}\n")
