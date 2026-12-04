from __future__ import annotations
import contextlib
import hashlib
import json
import os
from pathlib import Path
import random
import socket

os.environ.setdefault("CUBLAS_WORKSPACE_CONFIG", ":4096:8")
os.environ.setdefault("USE_TF", "0")
os.environ.setdefault("USE_FLAX", "0")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def digest(value):
    return hashlib.sha256(
        json.dumps(value, sort_keys=True, ensure_ascii=True, allow_nan=False).encode()
    ).hexdigest()


def file_sha(path):
    result = hashlib.sha256()
    with Path(path).open("rb") as stream:
        for block in iter(lambda: stream.read(8 * 1024 * 1024), b""):
            result.update(block)
    return result.hexdigest()


def _temporary(path):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    return path, path.with_name(path.name + f".{os.getpid()}.tmp")


def atomic_json(path, value):
    path, temp = _temporary(path)
    temp.write_text(
        json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8"
    )
    os.replace(temp, path)


def atomic_csv(path, frame):
    path, temp = _temporary(path)
    frame.to_csv(temp, index=False, lineterminator="\n")
    os.replace(temp, path)


def atomic_npy(path, array):
    import numpy as np

    path, temp = _temporary(path)
    with temp.open("wb") as stream:
        np.save(stream, array, allow_pickle=False)
    os.replace(temp, path)


def freeze_json(path, value):
    if Path(path).is_file():
        if read_json(path) != json.loads(json.dumps(value)):
            raise RuntimeError(
                f"Output belongs to different inputs or settings: {path}. Choose another output directory"
            )
    else:
        atomic_json(path, value)


def torch_load(path):
    import torch

    return torch.load(str(path), map_location="cpu", weights_only=False)


def torch_save(path, value):
    import torch

    path, temp = _temporary(path)
    torch.save(value, temp)
    os.replace(temp, path)


def set_seed(seed):
    import numpy as np
    import torch

    random.seed(int(seed))
    np.random.seed(int(seed))
    torch.manual_seed(int(seed))
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(int(seed))
    torch.backends.cudnn.benchmark = False
    torch.backends.cudnn.deterministic = True
    precision()


def precision():
    import torch

    torch.set_default_dtype(torch.float32)
    torch.backends.cuda.matmul.allow_tf32 = False
    torch.backends.cudnn.allow_tf32 = False


def capture_rng_state():
    import numpy as np
    import torch

    return dict(
        python=random.getstate(),
        numpy=np.random.get_state(),
        torch=torch.get_rng_state(),
        cuda=torch.cuda.get_rng_state_all() if torch.cuda.is_available() else None,
    )


def restore_rng_state(state):
    import numpy as np
    import torch

    random.setstate(state["python"])
    np.random.set_state(state["numpy"])
    torch.set_rng_state(state["torch"])
    if state["cuda"] is not None and torch.cuda.is_available():
        torch.cuda.set_rng_state_all(state["cuda"])


@contextlib.contextmanager
def file_lock(path):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    while True:
        try:
            path.mkdir()
            break
        except FileExistsError as exc:
            owner = read_json(path / "owner.json") if (path / "owner.json").is_file() else {}
            pid = owner.get("pid")
            alive = True
            if owner.get("host") == socket.gethostname() and isinstance(pid, int) and pid > 0:
                if os.name == "nt":
                    import ctypes
                    from ctypes import wintypes

                    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
                    kernel.OpenProcess.restype = wintypes.HANDLE
                    kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
                    handle = kernel.OpenProcess(0x1000, False, pid)
                    alive = bool(handle) or ctypes.get_last_error() == 5
                    if handle:
                        kernel.CloseHandle(handle)
                else:
                    try:
                        os.kill(pid, 0)
                    except ProcessLookupError:
                        alive = False
                    except PermissionError:
                        pass
            if not alive:
                try:
                    (path / "owner.json").unlink()
                    path.rmdir()
                except FileNotFoundError:
                    pass
                continue
            raise RuntimeError(
                f"Another process owns {path}. Avoid concurrent writes to the same output"
            ) from exc
    try:
        atomic_json(path / "owner.json", dict(host=socket.gethostname(), pid=os.getpid()))
        yield
    finally:
        (path / "owner.json").unlink()
        path.rmdir()


def validate_device(device, require_cuda=False):
    import torch

    value = torch.device(device)
    if require_cuda and value.type != "cuda":
        raise ValueError("Video encoding and complete training require a CUDA device")
    if value.type == "cuda" and not torch.cuda.is_available():
        raise RuntimeError("CUDA is unavailable in the current environment")
    if (
        value.type == "cuda"
        and value.index is not None
        and value.index >= torch.cuda.device_count()
    ):
        raise ValueError(f"CUDA device does not exist: {device}")
    return value
