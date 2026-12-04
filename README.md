<div align="center">

# Punctum: Selective Token Extraction and Evidence Adaptation for AI-Generated Video Detection

[![arXiv 2612.05684](https://img.shields.io/badge/arXiv-2612.05684-b31b1b)](https://arxiv.org/abs/2612.05684) [![Project Page](https://img.shields.io/badge/Project-Page-2563eb)](https://hehaojin.github.io/Punctum-Selective-Token-Extraction-and-Evidence-Adaptation-for-AI-Generated-Video-Detection/) [![Hugging Face Demo](https://img.shields.io/badge/Demo-Hugging%20Face-ffd21e)](https://huggingface.co/spaces/BZCY/Punctum-Demo) [![Apache 2.0 License](https://img.shields.io/badge/License-Apache--2.0-c79918)](LICENSE)

**English** | [中文](README_zh.md)

**If our project helps you, please give us a star ⭐ on GitHub to support us. 🙏 🙏**

</div>

## Abstract

AI generated video detection aims to distinguish synthetic content from real videos. Dense readout aggregates features from pretrained visual encoders into video level representations. However, processing the full token grid mixes subtle temporal cues with redundant scene content, increasing downstream costs and diluting discriminative evidence. To address these challenges, we introduce Punctum, a framework that integrates with a range of pretrained image and video backbones to select the most informative subset of tokens and adapt contextual features for video detection. To identify these tokens while accounting for spatial displacement, we design a spatiotemporal token selection module that prioritizes locations with large residuals after local feature matching across adjacent time slices. To strengthen the temporal cues at these locations, we develop a context-guided evidence adaptation module that refines selected features and uses global video context to guide their fusion across encoder layers. From these fused features, we learn a video representation using labeled source videos and apply real reference scoring in the resulting feature space, treating local deviations from real training representations as evidence of generation. Experiments show that Punctum requires only 1.4% of tokens for downstream readout to outperform readout using all tokens and uniform sampling with the same token budget, while consistently improving detection across multiple pretrained visual encoders.

![Punctum overall framework](assets/overall-framework.png)

## News

- **[2026.12.04]** 🔥 We initiated this project and made both the code and data publicly available as open source.

## Installation

Use Linux with an NVIDIA GPU that supports BF16. From the project root, create a Python 3.11 Conda environment and install PyTorch with CUDA 12.1 and the project dependencies.

```bash
conda create -n punctum python=3.11 pip -y
conda activate punctum
python -m pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu121
python -m pip install -r requirements.txt
mkdir -p external
git clone https://github.com/facebookresearch/vjepa2.git external/vjepa2
```

The clone provides the V-JEPA 2.1 model implementation.

### Model weights

Place both checkpoints in `weights/punctum/` before training.

| File | Source |
| --- | --- |
| `backbone.pt` | Download the [official V-JEPA 2.1 ViT-G/16 2B checkpoint](https://dl.fbaipublicfiles.com/vjepa2/vjepa2_1_vitG_384.pt) and save it as `backbone.pt`. |
| `qformer.pt` | Use the frozen Q-Former initialization distributed with Punctum. The full release archive includes this file. If you downloaded only the source code, obtain it from the project’s release assets. |

## Training

[AIGVDBench](https://github.com/LongMa-2025/AIGVDBench) | [GenVidBench](https://github.com/genvidbench/GenVidBench)

Prepare CSV manifests with the columns `path,label,generator,split`. Use paths relative to the dataset root. Label real videos `0` and generated videos `1`. Use `train` and `val` for the source manifest and `target` for the test manifest. Include both labels in each split. The `data/` directory includes manifests for AIGVDBench.

```bash
python -m punctum train --manifest /path/to/source.csv --data-root /path/to/dataset --weights weights/punctum
```

The trained detector and real reference are saved in `outputs/train/model/`.

## Test

```bash
python -m punctum evaluate --manifest /path/to/target.csv --data-root /path/to/dataset --weights outputs/train/model
```

Find per-video predictions in `outputs/evaluate/predictions.csv` and evaluation metrics in `outputs/evaluate/metrics.json`.

## Encoder adapters

Training and testing use V-JEPA 2.1 by default. The following entry point exports four dense token layers from any of the seven encoders evaluated in the paper.

| Encoder | `--encoder` | Checkpoint |
| --- | --- | --- |
| [V-JEPA 2.1](https://github.com/facebookresearch/vjepa2) | `vjepa2b` | [ViT-G/16 2B 384](https://dl.fbaipublicfiles.com/vjepa2/vjepa2_1_vitG_384.pt) |
| [DINOv2](https://github.com/facebookresearch/dinov2) | `dinov2` | [ViT-g/14 with registers](https://dl.fbaipublicfiles.com/dinov2/dinov2_vitg14/dinov2_vitg14_reg4_pretrain.pth) |
| [I-JEPA](https://github.com/facebookresearch/ijepa) | `ijepa` | [ViT-g/16 IN22K 600e](https://dl.fbaipublicfiles.com/ijepa/IN22K-vit.g.16-600e.pth.tar) |
| OpenCLIP | `openclip` | [ViT-g/14 LAION-2B](https://huggingface.co/laion/CLIP-ViT-g-14-laion2B-s12B-b42K/tree/main) |
| [InternVideo2](https://github.com/OpenGVLab/InternVideo) | `internvideo2` | [Stage2 1B 224p f4](https://huggingface.co/OpenGVLab/InternVideo2-Stage2_1B-224p-f4) |
| VideoMAEv2 | `videomaev2` | [ViT-g/14 Giant](https://huggingface.co/OpenGVLab/VideoMAEv2-giant/tree/main) |
| [X-CLIP](https://github.com/microsoft/VideoX/tree/master/X-CLIP) | `xclip` | [ViT-L/14 K600 8 frames](https://drive.google.com/file/d/1FV8C1INuM91sLAN4ImjzePLIlpMSihwV/view) |

Use a local checkout for a source repository. For OpenCLIP and VideoMAEv2, download the model snapshot with its configuration and modeling files and pass its `model.safetensors` path. InternVideo2 requires access to the linked Hugging Face model.

```bash
git clone https://github.com/facebookresearch/dinov2.git external/dinov2
python -m punctum.encoders --encoder dinov2 --video /path/to/video.mp4 --checkpoint /path/to/dinov2_vitg14_reg4_pretrain.pth --source external/dinov2 --output outputs/dinov2_features.npz
```

## 📑 Citation

If you use this code or the Punctum method in your research, please cite our paper.

```bibtex
@misc{he2026punctumselectivetokenextraction,
    title={Punctum: Selective Token Extraction and Evidence Adaptation for AI-Generated Video Detection},
    author={Haojin He and Hao Tan and Zichang Tan and Ajian Liu and Sergio Escalera and Jun Wan},
    year={2026},
    eprint={2612.05684},
    archivePrefix={arXiv},
    primaryClass={cs.CV},
    url={https://arxiv.org/abs/2612.05684},
}
```

## License

[Apache License 2.0](LICENSE)
