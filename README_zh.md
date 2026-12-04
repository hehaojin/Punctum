<div align="center">

# Punctum: Selective Token Extraction and Evidence Adaptation for AI-Generated Video Detection

[![arXiv 2612.05684](https://img.shields.io/badge/arXiv-2612.05684-b31b1b)](https://arxiv.org/abs/2612.05684) [![Project Page](https://img.shields.io/badge/Project-Page-2563eb)](https://hehaojin.github.io/Punctum-Selective-Token-Extraction-and-Evidence-Adaptation-for-AI-Generated-Video-Detection/) [![Hugging Face Demo](https://img.shields.io/badge/Demo-Hugging%20Face-ffd21e)](https://huggingface.co/spaces/BZCY/Punctum-Demo) [![Apache 2.0 License](https://img.shields.io/badge/License-Apache--2.0-c79918)](LICENSE)

[English](README.md) | **中文**

**如果本项目对你有帮助，欢迎在 GitHub 上点一颗 Star ⭐ 支持我们。🙏 🙏**

</div>

## 摘要

AI 生成视频检测旨在区分合成内容与真实视频。密集读出将预训练视觉编码器的特征聚合为视频级表征。然而，处理完整的 token 网格会将细微的时序线索与冗余的场景内容混在一起，增加下游处理成本，并削弱判别证据。为此，我们提出 Punctum。该框架可与多种预训练图像和视频骨干网络结合，选取最具信息量的 token 子集，并对上下文特征进行适配以检测生成视频。为了在选取这些 token 时兼顾空间位移，我们设计了时空 token 选择模块，优先保留在相邻时间切片间进行局部特征匹配后残差较大的位置。为了增强这些位置的时序线索，我们设计了上下文引导的证据适配模块，对入选特征进行细化，并利用全局视频上下文引导这些特征在编码器各层间的融合。我们利用带标签的源域视频从融合特征中学习视频表征，并在所得特征空间中进行真实参考评分，将相对于真实训练表征的局部偏离视为生成证据。实验结果表明，Punctum 在下游读出中仅使用 1.4% 的 token，便能超过使用全部 token 进行读出及在相同 token 预算下均匀采样的表现，并在多种预训练视觉编码器上持续提升检测性能。

![Punctum 总体框架](assets/overall-framework.png)

## News

- **[2026.12.04]** 🔥 我们启动了这个项目，并公开发布了代码和数据。

## 安装

使用 Linux 和支持 BF16 的 NVIDIA GPU。在项目根目录创建 Python 3.11 Conda 环境，再安装支持 CUDA 12.1 的 PyTorch 和项目依赖。

```bash
conda create -n punctum python=3.11 pip -y
conda activate punctum
python -m pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu121
python -m pip install -r requirements.txt
mkdir -p external
git clone https://github.com/facebookresearch/vjepa2.git external/vjepa2
```

克隆 Meta 仓库用于加载 V-JEPA 2.1 的模型结构。

### 模型权重

训练前，将以下两个权重文件放入 `weights/punctum/` 目录。

| 文件 | 获取方式 |
| --- | --- |
| `backbone.pt` | 下载 [V-JEPA 2.1 ViT-G/16 2B 官方权重](https://dl.fbaipublicfiles.com/vjepa2/vjepa2_1_vitG_384.pt)，并保存为 `backbone.pt`。 |
| `qformer.pt` | 使用 Punctum 随项目提供的冻结 Q-Former 初始化权重。完整发布包已包含该文件。如果只下载了源码，可从项目的发布附件获取。 |

## 训练

[AIGVDBench](https://github.com/LongMa-2025/AIGVDBench) | [GenVidBench](https://github.com/genvidbench/GenVidBench)

准备包含 `path,label,generator,split` 四列的 CSV 清单。视频路径相对于数据集根目录。真实视频标为 `0`，生成视频标为 `1`。源域清单中的划分用 `train` 和 `val`，测试清单用 `target`。每个划分都应包含两类视频。`data/` 目录提供 AIGVDBench 清单。

```bash
python -m punctum train --manifest /path/to/source.csv --data-root /path/to/dataset --weights weights/punctum
```

训练生成的检测器和真实视频参考模型保存在 `outputs/train/model/`。

## 测试

```bash
python -m punctum evaluate --manifest /path/to/target.csv --data-root /path/to/dataset --weights outputs/train/model
```

逐视频预测保存在 `outputs/evaluate/predictions.csv`，评估指标保存在 `outputs/evaluate/metrics.json`。

## 编码器适配

训练与测试默认使用 V-JEPA 2.1。以下入口可从论文评估的七个编码器中任选一个，导出四层完整网格特征。

| 编码器 | `--encoder` | 权重 |
| --- | --- | --- |
| [V-JEPA 2.1](https://github.com/facebookresearch/vjepa2) | `vjepa2b` | [ViT-G/16 2B 384](https://dl.fbaipublicfiles.com/vjepa2/vjepa2_1_vitG_384.pt) |
| [DINOv2](https://github.com/facebookresearch/dinov2) | `dinov2` | [ViT-g/14 with registers](https://dl.fbaipublicfiles.com/dinov2/dinov2_vitg14/dinov2_vitg14_reg4_pretrain.pth) |
| [I-JEPA](https://github.com/facebookresearch/ijepa) | `ijepa` | [ViT-g/16 IN22K 600e](https://dl.fbaipublicfiles.com/ijepa/IN22K-vit.g.16-600e.pth.tar) |
| OpenCLIP | `openclip` | [ViT-g/14 LAION-2B](https://huggingface.co/laion/CLIP-ViT-g-14-laion2B-s12B-b42K/tree/main) |
| [InternVideo2](https://github.com/OpenGVLab/InternVideo) | `internvideo2` | [Stage2 1B 224p f4](https://huggingface.co/OpenGVLab/InternVideo2-Stage2_1B-224p-f4) |
| VideoMAEv2 | `videomaev2` | [ViT-g/14 Giant](https://huggingface.co/OpenGVLab/VideoMAEv2-giant/tree/main) |
| [X-CLIP](https://github.com/microsoft/VideoX/tree/master/X-CLIP) | `xclip` | [ViT-L/14 K600 8 frames](https://drive.google.com/file/d/1FV8C1INuM91sLAN4ImjzePLIlpMSihwV/view) |

源码链接对应本地仓库目录。OpenCLIP 和 VideoMAEv2 使用包含配置及模型定义的模型快照，权重路径传入其中的 `model.safetensors`。InternVideo2 需要取得对应 Hugging Face 模型的访问权限。

```bash
git clone https://github.com/facebookresearch/dinov2.git external/dinov2
python -m punctum.encoders --encoder dinov2 --video /path/to/video.mp4 --checkpoint /path/to/dinov2_vitg14_reg4_pretrain.pth --source external/dinov2 --output outputs/dinov2_features.npz
```

## 📑 引用

如果你在研究中使用本项目的代码或 Punctum 方法，请引用以下论文。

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

## 许可证

[Apache License 2.0](LICENSE)
