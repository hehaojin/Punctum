from __future__ import annotations

import ast
import hashlib
import importlib.machinery
import importlib.util
import sys
import types
from pathlib import Path

import torch

from .base import canonicalize, strict_vision_load


def load_cross_frame_class(folder):
    folder = Path(folder).resolve()
    required = (folder / "clip/model.py", folder / "models/cct.py")
    for path in required:
        if not path.is_file():
            raise FileNotFoundError(f"Microsoft VideoX X-CLIP source missing: {path}")
    namespace = (
        "_punctum_videox_" + hashlib.sha256(str(folder).encode()).hexdigest()[:16]
    )
    result_name = namespace + ".models.cct"
    if result_name in sys.modules:
        return sys.modules[result_name].CrossFrameCommunicationTransformer

    def package(name, path):
        module = types.ModuleType(name)
        module.__path__ = [str(path)]
        module.__package__ = name
        module.__spec__ = importlib.machinery.ModuleSpec(
            name, loader=None, is_package=True
        )
        sys.modules[name] = module
        if "." in name:
            parent, child = name.rsplit(".", 1)
            setattr(sys.modules[parent], child, module)

    def source_module(name, path):
        spec = importlib.util.spec_from_file_location(name, path)
        module = importlib.util.module_from_spec(spec)
        tree = ast.parse(path.read_text(encoding="utf-8-sig"), filename=str(path))
        for node in ast.walk(tree):
            if isinstance(node, ast.ImportFrom) and node.level == 0:
                if node.module and node.module.split(".")[0] in ("clip", "models"):
                    node.module = namespace + "." + node.module
            elif isinstance(node, ast.Import):
                for alias in node.names:
                    if alias.name in ("clip", "models"):
                        alias.asname = alias.asname or alias.name
                        alias.name = namespace + "." + alias.name
                    elif alias.name.split(".")[0] in ("clip", "models"):
                        raise RuntimeError(
                            f"Unsupported dotted upstream import {alias.name}: {path}; "
                            "please include this source file in the error report"
                        )
        sys.modules[name] = module
        parent, child = name.rsplit(".", 1)
        setattr(sys.modules[parent], child, module)

        old_path = list(sys.path)
        try:
            exec(compile(tree, str(path), "exec"), module.__dict__)
        finally:
            sys.path[:] = old_path
        return module

    try:
        package(namespace, folder)
        package(namespace + ".clip", folder / "clip")
        package(namespace + ".models", folder / "models")
        source_module(namespace + ".clip.model", folder / "clip/model.py")
        cct = source_module(result_name, folder / "models/cct.py")
        return cct.CrossFrameCommunicationTransformer
    except Exception:
        for name in tuple(sys.modules):
            if name == namespace or name.startswith(namespace + "."):
                del sys.modules[name]
        raise


class XCLIP:
    def __init__(self, spec, root, device):
        self.spec, self.device = spec, device
        weight, source = spec.files(root)
        folder = source / "X-CLIP"
        if not (folder / "models" / "cct.py").is_file():
            raise FileNotFoundError(
                f'Microsoft VideoX X-CLIP source missing: {folder / "models/cct.py"}'
            )
        if not (folder / "clip" / "model.py").is_file():
            raise FileNotFoundError(
                f'Microsoft VideoX X-CLIP CLIP source missing: {folder / "clip/model.py"}'
            )
        CrossFrameCommunicationTransformer = load_cross_frame_class(folder)

        raw = torch.load(weight, map_location="cpu", weights_only=False)
        state = raw.get(
            "model_state_dict", raw.get("state_dict", raw.get("model", raw))
        )
        if not isinstance(state, dict):
            raise RuntimeError("X-CLIP checkpoint has no state dict")
        state = {
            k.removeprefix("module."): v
            for k, v in state.items()
            if isinstance(v, torch.Tensor)
        }
        visual = {
            k.removeprefix("visual."): v
            for k, v in state.items()
            if k.startswith("visual.")
        }
        if not visual:
            raise RuntimeError(
                f"X-CLIP weight has no visual.* tensors; sample keys: {list(state)[:12]}"
            )
        required = ("conv1.weight", "positional_embedding", "proj")
        if any(key not in visual for key in required):
            raise RuntimeError(
                f"X-CLIP visual checkpoint missing {set(required) - set(visual)}"
            )
        width = int(visual["conv1.weight"].shape[0])
        patch = int(visual["conv1.weight"].shape[-1])
        depth = len(
            {
                int(k.split(".")[2])
                for k in visual
                if k.startswith("transformer.resblocks.") and k.split(".")[2].isdigit()
            }
        )
        side = round((visual["positional_embedding"].shape[0] - 1) ** 0.5)
        if (width, patch, depth, side) != (spec.dim, spec.patch, 24, 16):
            raise RuntimeError(
                f"X-CLIP visual geometry {(width, patch, depth, side)} "
                f"differs from expected {(spec.dim, spec.patch, 24, 16)}"
            )
        output_dim = int(visual["proj"].shape[1])
        self.model = CrossFrameCommunicationTransformer(
            input_resolution=spec.size,
            patch_size=patch,
            width=width,
            layers=depth,
            heads=width // 64,
            output_dim=output_dim,
            droppath=None,
            T=8,
            use_checkpoint=False,
        )
        self.load_report = strict_vision_load(
            self.model,
            visual,
            required_prefix=(
                "conv1.",
                "transformer.resblocks.",
                "positional_embedding",
                "proj",
            ),
        )
        del raw, state, visual
        self.model.to(device).eval().requires_grad_(False)

    @torch.inference_mode()
    def extract(self, frames):
        mean = frames.new_tensor((0.48145466, 0.4578275, 0.40821073))[
            None, :, None, None
        ]
        std = frames.new_tensor((0.26862954, 0.26130258, 0.27577711))[
            None, :, None, None
        ]
        depths = [[] for _ in range(4)]
        for clip in ((frames - mean) / std).split(8):
            if clip.shape[0] != 8:
                raise RuntimeError(
                    "X-CLIP cross-frame attention expects exactly eight frames"
                )
            collected, hooks = {}, []
            for index in self.spec.layers:

                def capture(_mod, _inp, out, key=index):
                    collected[key] = out[0] if isinstance(out, (tuple, list)) else out

                hooks.append(
                    self.model.transformer.resblocks[index].register_forward_hook(
                        capture
                    )
                )
            try:
                self.model(clip)
            finally:
                for hook in hooks:
                    hook.remove()
            if set(collected) != set(self.spec.layers):
                raise RuntimeError(f"X-CLIP forward skipped blocks: {list(collected)}")
            for depth, index in enumerate(self.spec.layers):
                hidden = collected[index]
                if hidden.ndim != 3 or hidden.shape != (257, 8, self.spec.dim):
                    raise RuntimeError(
                        f"X-CLIP block {index} invalid [tokens,frames,dim]: "
                        f"{tuple(hidden.shape)}"
                    )
                depths[depth].append(
                    hidden[1:]
                    .permute(1, 0, 2)
                    .float()
                    .reshape(8, 16, 16, self.spec.dim)
                )
        return [
            canonicalize(torch.cat(level, dim=0), self.spec.dim) for level in depths
        ]

    def visual_parameters(self):
        return sum(p.numel() for p in self.model.parameters())
