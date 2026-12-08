// Punctum Homepage — Standalone Shareable Bundle (works via file:// double-click AND any HTTP/HTTPS host)
(function () {
  const phoneLayout = document.documentElement.classList.contains('phone-desktop');

  function layoutScale() {
    return phoneLayout
      ? Number(document.documentElement.style.getPropertyValue('--phone-page-scale')) || 1
      : 1;
  }

  function layoutSize(element) {
    const { width, height } = element.getBoundingClientRect();
    const scale = layoutScale();
    return { width: width / scale, height: height / scale };
  }

  function layoutPoint(event, element) {
    const rect = element.getBoundingClientRect();
    const scale = layoutScale();
    return {
      x: (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
      width: rect.width / scale,
      height: rect.height / scale
    };
  }

  function canvasPixelRatio() {
    const pixelRatio = window.devicePixelRatio || 1;
    const pageScale = window.visualViewport?.scale || 1;
    return Math.min(phoneLayout ? Math.max(1, pixelRatio * pageScale * layoutScale()) : pixelRatio, 2);
  }

  const __data = (function () {
// ============================================================================
// Punctum — Verified Paper & Supplement Data (CVPR Manuscript)
// ============================================================================

const SNOW_BINS = [
  { time: 0.0, points: [18, 6, 350, 431, 335, 402, 398, 48, 14, 311, 47, 140, 562, 0, 539, 537, 511] },
  { time: 0.1875, points: [14, 263, 15, 377, 5, 2, 96, 48, 130, 562] },
  { time: 0.3125, points: [552, 17] },
  { time: 0.5, points: [560, 349, 384] },
  { time: 0.625, points: [190, 189, 188, 350, 212, 357, 1, 528, 456] },
  { time: 0.8125, points: [237, 429, 118, 428, 307, 0, 551, 1] },
  { time: 0.9375, points: [0, 213, 377, 552, 480, 458, 440, 530, 312] },
  { time: 1.125, points: [23, 168, 0, 331, 250, 5] },
  { time: 1.25, points: [575, 0, 23, 227, 197, 384] },
  { time: 1.4375, points: [382, 562, 22, 560, 186, 144, 0, 504] },
  { time: 1.5625, points: [407, 426, 427, 191, 214, 189, 0, 408, 415, 552] },
  { time: 1.75, points: [379, 405, 355, 22, 0, 142, 366, 144] },
  { time: 1.875, points: [213, 214, 575, 16, 0, 1, 552, 504] },
  { time: 2.0625, points: [334, 428, 0, 353, 189, 360, 394, 552, 7, 346] },
  { time: 2.25, points: [0, 212, 568, 211, 1] },
  { time: 2.375, points: [431, 1, 402, 256, 188, 307, 0, 346, 360] },
  { time: 2.5625, points: [0, 575, 167, 237, 365, 244, 369, 217, 120, 103] },
  { time: 2.6875, points: [405, 575, 552, 361] },
  { time: 2.875, points: [552, 238, 384, 269] },
  { time: 3.0, points: [426, 421, 431, 133, 430, 428, 142, 261, 337, 259, 238, 273, 175, 552] },
  { time: 3.1875, points: [575, 431, 239, 430, 427, 551, 143, 464, 384, 96] },
  { time: 3.3125, points: [235, 425, 167, 430, 104, 528, 259, 193, 537, 28, 1] },
  { time: 3.5, points: [263, 215, 0, 368, 433] },
  { time: 3.625, points: [575, 385, 215, 0, 384, 96] },
  { time: 3.8125, points: [0, 286, 191, 406, 139, 563, 480] },
  { time: 3.9375, points: [140, 263, 352, 287, 406, 575, 382, 1, 275, 24, 223] },
  { time: 4.125, points: [23, 479, 286, 219, 384, 0, 203, 387, 554, 442] },
  { time: 4.3125, points: [575, 429, 491, 408] },
  { time: 4.4375, points: [428, 115, 118] },
  { time: 4.625, points: [23, 22] },
  { time: 4.75, points: [552, 407] },
  { time: 4.9375, points: [379, 18, 383, 575, 239, 382, 451, 381, 191, 386, 165, 395, 387, 393, 392, 417, 391, 224, 72, 0, 25, 216, 223, 170, 200] }
];

function gridIdToUV(id) {
  return [
    0.5 + (((id % 24) + 0.5) / 24 - 0.5) * 630 / 1008,
    0.5 + ((Math.floor(id / 24) + 0.5) / 24 - 0.5) * 630 / 720
  ];
}

// Real Punctum STS (local 5×5 r=2 temporal matching residual + 8×2×2 regional quota = 256 / 18,432 = 1.4%)
// computed directly on assets/videos/portrait.mp4 across 32 temporal slices × 24×24 spatial patch grid!
const PORTRAIT_STS_BINS = [
  { t: 0.000, pts: [274, 226, 88, 443, 394, 499] },
  { t: 0.167, pts: [274, 227, 88, 138, 443, 394, 499, 543] },
  { t: 0.333, pts: [274, 227, 138, 89, 443, 394, 543, 499] },
  { t: 0.500, pts: [274, 203, 65, 138, 230, 419, 371, 543, 468, 547] },
  { t: 0.700, pts: [274, 203, 65, 114, 419, 371, 468, 519] },
  { t: 0.867, pts: [275, 203, 114, 65, 419, 371, 544] },
  { t: 1.033, pts: [275, 203, 41, 90, 419, 371, 529, 377, 544] },
  { t: 1.200, pts: [275, 203, 41, 254, 395, 348, 520, 421] },
  { t: 1.367, pts: [251, 203, 41, 254, 371, 529, 420, 520] },
  { t: 1.533, pts: [251, 203, 42, 206, 529, 371, 481, 420, 520, 469] },
  { t: 1.733, pts: [251, 179, 42, 91, 529, 371, 421] },
  { t: 1.900, pts: [251, 155, 91, 42, 529, 396, 521] },
  { t: 2.067, pts: [251, 155, 91, 43, 529, 419, 521] },
  { t: 2.233, pts: [227, 179, 275, 67, 182, 529, 457, 497, 396, 549] },
  { t: 2.400, pts: [227, 179, 67, 529, 481, 497, 397] },
  { t: 2.567, pts: [227, 43, 231, 183, 529, 457, 397, 525] },
  { t: 2.767, pts: [227, 179, 43, 207, 158, 529, 457, 397, 525, 498, 447] },
  { t: 2.933, pts: [179, 227, 207, 158, 529, 433, 481, 550, 501, 398] },
  { t: 3.100, pts: [179, 207, 159, 529, 433, 481, 526] },
  { t: 3.267, pts: [179, 227, 131, 207] },
  { t: 3.433, pts: [227, 179, 131, 183, 433, 530, 481, 373] },
  { t: 3.600, pts: [227, 155, 183, 44, 433, 505, 548, 501, 373] },
  { t: 3.800, pts: [227, 107, 159, 44, 505, 433, 374, 548] },
  { t: 3.967, pts: [131, 135, 44, 204, 530, 350, 548] },
  { t: 4.133, pts: [131, 203, 274, 135, 277, 44, 117, 183, 165, 530, 481, 350, 548, 501] },
  { t: 4.300, pts: [179, 274, 131, 205, 481, 433, 529, 350, 550] },
  { t: 4.467, pts: [274, 505, 549] },
  { t: 4.633, pts: [250, 108, 505, 507, 549, 477] },
  { t: 4.833, pts: [275, 85, 181, 505, 457, 409, 549, 477] },
  { t: 5.000, pts: [275, 181, 109, 453, 549, 351] },
  { t: 5.167, pts: [275, 172, 181, 85, 433, 406, 351] },
  { t: 5.333, pts: [172, 127, 274, 175, 181, 85, 433, 529, 481, 507, 429] }
];

// 7 Frozen Visual Encoders (Paper Fig. 1 + Supplement Fig. S2)
const ENCODERS = [
  {
    id: 'vjepa',
    name: 'V-JEPA 2.1',
    shortType: 'VID',
    modality: 'VIDEO',
    spec: 'ViT-gigantic · 384 px · 64 frames · 48 blocks',
    archTag: 'REAL ARCHITECTURE · 2×16×16 TUBELET + 3D RoPE',
    baseline: 73.33,
    punctum: 95.79,
    delta: 22.46,
    totalBlocks: 48,
    tapped: [12, 24, 36, 48],
    dim: 'D = 1,664 · Grid 32×24×24 (18,432)',
    blockTitle: '48 Spatiotemporal Transformer Blocks',
    blockFormula: 'Pre-LN → 3D RoPE Attn + skip → FFN + skip',
    pcaEarly: 'assets/encoders/vjepa2b-early.png',
    pcaLate: 'assets/encoders/vjepa2b.png',
    pcaEarlyLabel: 'Block 12 PCA',
    pcaLateLabel: 'Block 48 PCA',
    pcaNote: 'Block 12 retains fine blanket texture; Block 48 groups the dog head and torso into clean semantic regions.',
    source: 'https://github.com/facebookresearch/vjepa2',
    facts: [
      { title: '64-Frame Video Clip', desc: '2×16×16 spatiotemporal tubelet stem spans pairs of frames.' },
      { title: '3D Rotary Attention', desc: 'Temporal and 2D spatial coordinates enter attention via RoPE.' },
      { title: 'Dense Video Grid', desc: 'Preserves a dense feature at all 18,432 tubelet locations.' }
    ]
  },
  {
    id: 'internvideo2',
    name: 'InternVideo2',
    shortType: 'VID',
    modality: 'VIDEO',
    spec: 'Stage 2 · 1B · 224 px · 4-frame window · 40 blocks',
    archTag: 'REAL ARCHITECTURE · 1×14×14 FRAME STEM + JOINT VIDEO ATTN',
    baseline: 75.47,
    punctum: 82.40,
    delta: 6.93,
    totalBlocks: 40,
    tapped: [10, 20, 30, 40],
    dim: 'D = 1,408 · 4-Frame Spatiotemporal Windows',
    blockTitle: '40 Video Transformer Blocks',
    blockFormula: 'Pre-LN → Joint Video Self-Attn → Residual FFN',
    pcaEarly: 'assets/encoders/internvideo2-early.png',
    pcaLate: 'assets/encoders/internvideo2.png',
    pcaEarlyLabel: 'Block 10 PCA',
    pcaLateLabel: 'Block 40 PCA',
    pcaNote: 'Joint 4-frame attention captures short-range semantics; Punctum isolates temporal anomalies across windows.',
    source: 'https://github.com/OpenGVLab/InternVideo/tree/main/InternVideo2',
    facts: [
      { title: '4-Frame Window', desc: '1×14×14 stem produces one spatial patch grid per frame.' },
      { title: 'Joint Video Attention', desc: 'CLS token and all 4 frames share a unified attention sequence.' },
      { title: 'Attention Pool Bypass', desc: 'Punctum reads dense multi-depth grids rather than one pooled vector.' }
    ]
  },
  {
    id: 'videomaev2',
    name: 'VideoMAEv2',
    shortType: 'VID',
    modality: 'VIDEO',
    spec: 'ViT-giant · 16-frame input · 40 blocks',
    archTag: 'REAL ARCHITECTURE · 2×14×14 TUBELETS + SINUSOIDAL PE',
    baseline: 64.41,
    punctum: 66.81,
    delta: 2.40,
    totalBlocks: 40,
    tapped: [10, 20, 30, 40],
    dim: 'D = 1,408 · 16-Frame Tubelet Grid',
    blockTitle: '40 Video Transformer Blocks',
    blockFormula: 'Pre-LN → Joint Tubelet Attn → Residual MLP',
    pcaEarly: 'assets/encoders/videomaev2-early.png',
    pcaLate: 'assets/encoders/videomaev2.png',
    pcaEarlyLabel: 'Block 10 PCA',
    pcaLateLabel: 'Block 40 PCA',
    pcaNote: 'Deep VideoMAEv2 exhibits smooth spatial gradients; Punctum still extracts +2.40 pp over linear readout.',
    source: 'https://github.com/OpenGVLab/VideoMAEv2',
    facts: [
      { title: '16-Frame Tubelets', desc: '2×14×14 tubelet embedding merges adjacent frame pairs.' },
      { title: 'Fixed Sinusoidal PE', desc: 'Static 3D sinusoidal positions precede joint tubelet attention.' },
      { title: 'Normalized Readout', desc: 'Checkpoint applies layer norm to the output token sequence.' }
    ]
  },
  {
    id: 'xclip',
    name: 'X-CLIP',
    shortType: 'VID',
    modality: 'VIDEO',
    spec: 'ViT-L/14 · 8-frame input · 24 blocks',
    archTag: 'REAL ARCHITECTURE · CROSS-FRAME MESSAGE TOKENS (M_t)',
    baseline: 46.20,
    punctum: 78.90,
    delta: 32.70,
    totalBlocks: 24,
    tapped: [6, 12, 18, 24],
    dim: 'D = 1,024 · 8 Framewise Grids',
    blockTitle: '24 Cross-Frame Vision Blocks',
    blockFormula: 'Cross-Frame Msg Exchange → Frame Self-Attn → MLP',
    pcaEarly: 'assets/encoders/xclip-early.png',
    pcaLate: 'assets/encoders/xclip.png',
    pcaEarlyLabel: 'Block 6 PCA',
    pcaLateLabel: 'Block 24 PCA',
    pcaNote: 'X-CLIP retains crisp patch-level variation at Block 24 — yielding our largest jump of +32.70 pp AUC!',
    source: 'https://arxiv.org/abs/2208.02816',
    facts: [
      { title: '8 Framewise Grids', desc: 'Each frame enters a 14 px patch embedder with its own CLS.' },
      { title: 'Cross-Frame Messages', desc: 'Dedicated message tokens exchange temporal context across frames.' },
      { title: 'Temporal Integration', desc: 'Punctum taps Blocks 6/12/18/24 directly for dense forensic readout.' }
    ]
  },
  {
    id: 'dinov2',
    name: 'DINOv2',
    shortType: 'IMG',
    modality: 'IMAGE',
    spec: 'ViT-g/14 · 4 register tokens · 40 blocks',
    archTag: 'REAL ARCHITECTURE · 14 PX PATCHES + [CLS] + 4 REGISTERS',
    baseline: 72.90,
    punctum: 84.63,
    delta: 11.73,
    totalBlocks: 40,
    tapped: [10, 20, 30, 40],
    dim: 'D = 1,536 · Framewise Dense Patches',
    blockTitle: '40 Image Transformer Blocks',
    blockFormula: 'Pre-LN → Patch+Register Attn → SwiGLU + skip',
    pcaEarly: 'assets/encoders/dinov2-early.png',
    pcaLate: 'assets/encoders/dinov2.png',
    pcaEarlyLabel: 'Block 10 PCA',
    pcaLateLabel: 'Block 40 PCA',
    pcaNote: 'Register tokens absorb global artifacts, yielding clean object-aligned spatial patch maps by Block 40.',
    source: 'https://github.com/facebookresearch/dinov2',
    facts: [
      { title: '14 px Image Patches', desc: 'Each sampled frame becomes a 2D sequence of patch embeddings.' },
      { title: 'CLS + 4 Registers', desc: 'Five auxiliary tokens join spatial patches in self-attention.' },
      { title: 'SwiGLU Patch Grid', desc: 'Clean spatial patch features feed Punctum across frames.' }
    ]
  },
  {
    id: 'ijepa',
    name: 'I-JEPA',
    shortType: 'IMG',
    modality: 'IMAGE',
    spec: 'ViT-g/16 · ImageNet-22K · 40 blocks',
    archTag: 'REAL ARCHITECTURE · PATCH-ONLY CONTEXT ENCODER (NO CLS)',
    baseline: 61.54,
    punctum: 85.89,
    delta: 24.35,
    totalBlocks: 40,
    tapped: [10, 20, 30, 40],
    dim: 'D = 1,408 · Patch-Only Spatial Grid',
    blockTitle: '40 Context-Encoder Blocks',
    blockFormula: 'Pre-LN → Patch Self-Attn + skip → FFN + skip',
    pcaEarly: 'assets/encoders/ijepa-early.png',
    pcaLate: 'assets/encoders/ijepa.png',
    pcaEarlyLabel: 'Block 10 PCA',
    pcaLateLabel: 'Block 40 PCA',
    pcaNote: 'Pure patch-level JEPA representations gain +24.35 pp once Punctum selects and adapts temporal residuals.',
    source: 'https://github.com/facebookresearch/ijepa',
    facts: [
      { title: '16 px Patch Stem', desc: 'Each image patch receives a 2D positional embedding.' },
      { title: 'No Class Token', desc: 'Pure patch-to-patch self-attention keeps spatial locality intact.' },
      { title: 'Normalized Grid', desc: 'Every normalized patch keeps its exact 2D grid coordinate.' }
    ]
  },
  {
    id: 'openclip',
    name: 'OpenCLIP',
    shortType: 'IMG',
    modality: 'IMAGE',
    spec: 'ViT-g/14 · Visual Tower · 40 blocks',
    archTag: 'REAL ARCHITECTURE · CONTRASTIVE VISUAL TOWER + CLS PROJ',
    baseline: 81.37,
    punctum: 86.10,
    delta: 4.73,
    totalBlocks: 40,
    tapped: [10, 20, 30, 40],
    dim: 'D = 1,408 · Pre-Projection Patch Grid',
    blockTitle: '40 Residual Attention Blocks',
    blockFormula: 'Pre-LN → CLS+Patch Attn → Residual MLP',
    pcaEarly: 'assets/encoders/openclip-early.png',
    pcaLate: 'assets/encoders/openclip.png',
    pcaEarlyLabel: 'Block 10 PCA',
    pcaLateLabel: 'Block 40 PCA',
    pcaNote: 'Even a strong vision-language linear baseline (81.37%) gains +4.73 pp by tapping intermediate spatial grids.',
    source: 'https://github.com/mlfoundations/open_clip',
    facts: [
      { title: '14 px Visual Stem', desc: 'Prepends a learnable class token before the patch sequence.' },
      { title: 'Residual Attn Stack', desc: '40 pre-norm transformer blocks mix semantic CLS & patch cues.' },
      { title: 'Multi-Depth Taps', desc: 'Punctum taps intermediate patch grids before final projection.' }
    ]
  }
];

const DEPTH_MOMENTS = [
  {
    time: '5.07 s',
    input: 'assets/depth/depth-input-1.png',
    b12: 'assets/depth/depth-early-1.png',
    b24: 'assets/depth/depth-b24-1.jpg',
    b36: 'assets/depth/depth-b36-1.jpg',
    b48: 'assets/depth/depth-late-1.png'
  },
  {
    time: '10.13 s',
    input: 'assets/depth/depth-input-2.png',
    b12: 'assets/depth/depth-early-2.png',
    b24: 'assets/depth/depth-b24-2.jpg',
    b36: 'assets/depth/depth-b36-2.jpg',
    b48: 'assets/depth/depth-late-2.png'
  },
  {
    time: '15.20 s',
    input: 'assets/depth/depth-input-3.png',
    b12: 'assets/depth/depth-early-3.png',
    b24: 'assets/depth/depth-b24-3.jpg',
    b36: 'assets/depth/depth-b36-3.jpg',
    b48: 'assets/depth/depth-late-3.png'
  }
];

const PIPE_STEP_DETAILS = {
  0: {
    title: 'Multi-Depth Backbone Tapping (4 Depths)',
    text: 'Extracts dense spatiotemporal feature grids at four evenly spaced transformer depths (e.g., Blocks 12, 24, 36, 48 for V-JEPA 2.1), capturing both low-level surface texture and high-level object consistency.'
  },
  1: {
    title: 'Spatiotemporal Token Selection (STS · Regional Top-K)',
    text: 'Matches each location against a 5×5 neighborhood (r=2) in adjacent slices t−1 and t+1, normalizes ranks per layer, takes the cross-layer maximum, and keeps 8 tokens in each of 8×2×2 = 32 regions (256 shared coordinates S = 1.4%).'
  },
  2: {
    title: 'Shared Bridge W_b & Layer-Specific Bottleneck Adapters',
    text: 'A shared linear bridge projects selected features from D to d=1,408. Four independent bottleneck adapters (LN → Down to width 32 → GELU → Up + residual skip) refine each depth specifically for video forensics.'
  },
  3: {
    title: 'Context-Guided Adaptive Layer Fusion (w₁, w₂, w₃, w₄)',
    text: 'Full-grid means across all N=18,432 locations pass through the same bridge W_b and a lightweight scoring MLP + Softmax to compute per-video depth weights w₁..w₄, fusing adapted tokens into memory M ∈ ℝ^(256×1408).'
  },
  4: {
    title: 'Frozen Q-Former Readout → 768-D Video Embedding',
    text: 'Four learnable queries Q₀ ∈ ℝ^(4×768) interact via self-attention and cross-attend to fused memory M inside a frozen 12-layer Q-Former. Averaging the updated queries yields video embedding z(v) ∈ ℝ^768 (+19.54 pp over mean pooling).'
  }
};

// ============================================================================
// Quantitative Benchmark Tables (Paper Tables 1, 2, 3)
// ============================================================================
const BENCHMARKS = {
  closed: {
    title: 'AIGVDBench · Closed-Source',
    subtitle: 'Trained on real and Open-Sora videos; evaluated across 11 closed-source test settings.',
    paperRef: 'Paper Table 2',
    paperHref: 'assets/punctum-paper.pdf#page=7',
    defaultComparator: 'TRACE',
    columns: ['Gen2', 'Gen3', 'Jimeng', 'Luma', 'Open-Sora', 'Sora', 'CausVid', 'Kling', 'Pika', 'Vidu', 'Wan'],
    categories: ['All', 'Video', 'Image'],
    rows: [
      { method: 'Punctum (Ours)', cat: 'Ours', mean: 95.79, scores: [98.53, 94.86, 96.71, 94.75, 94.56, 92.18, 99.11, 95.49, 98.74, 95.86, 92.87] },
      { method: 'TRACE', cat: 'Video', mean: 95.11, scores: [99.48, 93.11, 99.50, 97.20, 99.38, 81.52, 97.94, 97.47, 99.86, 92.98, 87.80] },
      { method: 'STALL', cat: 'Video', mean: 78.10, scores: [85.48, 79.22, 77.89, 81.43, 82.27, 74.98, 80.56, 72.10, 79.80, 70.74, 74.68] },
      { method: 'V-PVP', cat: 'Video', mean: 75.03, scores: [74.35, 76.28, 63.22, 69.80, 87.74, 70.55, 71.99, 72.92, 90.23, 77.55, 70.66] },
      { method: 'DeCoF', cat: 'Video', mean: 72.71, scores: [54.31, 69.45, 29.02, 73.18, 90.69, 74.85, 95.48, 74.54, 83.10, 84.41, 70.82] },
      { method: 'DDA', cat: 'Image', mean: 70.90, scores: [65.97, 72.90, 64.86, 69.54, 83.44, 72.88, 69.89, 71.22, 65.97, 73.80, 69.41] },
      { method: 'DeMamba', cat: 'Video', mean: 65.77, scores: [68.57, 64.46, 54.10, 61.67, 78.56, 66.44, 68.63, 54.98, 76.26, 72.54, 57.22] },
      { method: 'Qwen2.5-ViT', cat: 'Video', mean: 58.80, scores: [71.92, 57.40, 71.19, 55.52, 63.76, 53.06, 57.36, 50.42, 58.53, 54.64, 53.06] },
      { method: 'UnivFD', cat: 'Image', mean: 55.94, scores: [41.04, 46.20, 23.89, 51.35, 75.17, 52.65, 82.24, 61.47, 54.27, 72.59, 54.52] },
      { method: 'CNNSpot', cat: 'Image', mean: 55.29, scores: [37.23, 60.95, 15.72, 57.38, 61.64, 59.71, 69.60, 52.88, 63.08, 75.54, 54.47] },
      { method: 'WaveRep', cat: 'Video', mean: 53.55, scores: [56.27, 53.20, 52.56, 51.44, 55.20, 57.26, 54.78, 48.16, 53.04, 55.04, 52.12] },
      { method: 'D3', cat: 'Image', mean: 52.25, scores: [36.59, 41.77, 31.97, 42.34, 67.67, 42.72, 82.57, 60.92, 51.82, 66.09, 50.27] },
      { method: 'NPR', cat: 'Image', mean: 45.92, scores: [24.70, 47.85, 3.19, 50.51, 61.95, 50.37, 38.31, 50.70, 63.16, 70.34, 43.99] },
      { method: 'ReStraV', cat: 'Video', mean: 40.01, scores: [20.84, 41.24, 16.78, 37.34, 41.55, 57.55, 42.21, 43.14, 39.20, 45.32, 54.90] }
    ]
  },
  open: {
    title: 'AIGVDBench · Open-Source',
    subtitle: 'Trained on real and Open-Sora videos; evaluated across 20 open-source test settings.',
    paperRef: 'Paper Table 1',
    paperHref: 'assets/punctum-paper.pdf#page=6',
    defaultComparator: 'TRACE',
    columns: [
      'EasyAnim', 'LTX', 'Pyramid', 'SEINE', 'SVD', 'VCrafter',
      'AccVideo', 'AnimDiff', 'CogX1.5', 'EasyAnim', 'Hunyuan', 'IPOC', 'LTX', 'OpenSora', 'Pyramid', 'RepVideo', 'VCrafter', 'Wan 2.1',
      'CogX1.5', 'LTX'
    ],
    categories: ['All', 'Video', 'Image'],
    rows: [
      { method: 'Punctum (Ours)', cat: 'Ours', mean: 98.32, scores: [98.53, 98.54, 99.93, 99.99, 99.98, 99.97, 95.00, 99.94, 96.68, 98.45, 95.10, 98.08, 99.92, 100.00, 99.95, 97.31, 99.96, 94.01, 97.58, 97.48] },
      { method: 'TRACE', cat: 'Video', mean: 97.95, scores: [98.41, 99.06, 99.71, 100.00, 100.00, 100.00, 96.00, 99.95, 96.79, 99.23, 96.96, 98.77, 99.57, 100.00, 99.94, 95.91, 100.00, 84.11, 97.51, 97.12] },
      { method: 'DeCoF', cat: 'Video', mean: 85.08, scores: [77.04, 81.92, 86.83, 93.66, 97.26, 60.24, 78.46, 73.99, 91.23, 81.74, 79.96, 95.29, 93.14, 100.00, 98.51, 90.38, 91.91, 68.01, 81.42, 80.68] },
      { method: 'D3', cat: 'Image', mean: 82.47, scores: [77.85, 82.16, 89.58, 98.18, 97.12, 82.20, 63.67, 72.67, 86.83, 73.80, 60.04, 90.09, 90.86, 100.00, 96.25, 81.24, 90.51, 58.14, 81.09, 77.07] },
      { method: 'V-PVP', cat: 'Video', mean: 81.82, scores: [72.16, 75.20, 84.17, 89.40, 93.16, 83.54, 75.23, 85.64, 76.56, 78.73, 76.30, 84.92, 81.75, 99.90, 93.07, 77.61, 94.61, 70.63, 72.47, 71.40] },
      { method: 'UnivFD', cat: 'Image', mean: 80.62, scores: [76.39, 80.11, 87.65, 97.70, 95.79, 71.21, 61.32, 77.83, 87.53, 68.99, 60.68, 86.78, 89.47, 99.99, 94.24, 79.78, 87.59, 54.28, 81.94, 73.14] },
      { method: 'DeMamba', cat: 'Video', mean: 76.87, scores: [70.08, 69.61, 80.82, 87.35, 94.50, 58.75, 62.80, 73.81, 79.05, 76.53, 71.46, 79.33, 83.77, 100.00, 91.21, 66.99, 92.18, 62.01, 70.99, 66.06] },
      { method: 'CNNSpot', cat: 'Image', mean: 76.02, scores: [76.71, 75.41, 89.59, 91.79, 97.72, 53.92, 58.54, 39.90, 78.08, 64.15, 68.82, 85.43, 95.72, 100.00, 96.37, 75.95, 72.78, 57.16, 71.42, 71.01] },
      { method: 'NPR', cat: 'Image', mean: 75.57, scores: [77.27, 88.64, 95.04, 93.58, 98.07, 56.26, 42.96, 47.70, 78.34, 44.83, 57.74, 81.03, 96.69, 100.00, 93.63, 69.02, 72.69, 45.70, 87.58, 84.71] },
      { method: 'DDA', cat: 'Image', mean: 63.53, scores: [55.44, 52.00, 64.36, 62.55, 72.19, 40.60, 64.03, 67.84, 67.15, 73.67, 66.97, 58.09, 61.06, 100.00, 83.45, 52.04, 62.72, 62.63, 52.92, 50.81] },
      { method: 'ReStraV', cat: 'Video', mean: 58.16, scores: [97.08, 45.42, 49.48, 46.96, 60.89, 32.46, 42.23, 15.69, 73.32, 91.25, 46.01, 84.31, 47.22, 98.79, 44.32, 91.36, 15.28, 76.89, 54.08, 50.18] },
      { method: 'STALL', cat: 'Video', mean: 54.77, scores: [50.29, 46.47, 47.41, 45.12, 50.05, 54.02, 56.89, 67.25, 55.52, 62.23, 59.58, 62.68, 46.17, 60.21, 56.15, 54.88, 64.06, 57.93, 49.95, 48.52] },
      { method: 'Qwen2.5-ViT', cat: 'Video', mean: 53.96, scores: [51.14, 48.75, 53.85, 51.78, 50.69, 50.05, 56.67, 50.46, 60.53, 52.27, 56.84, 58.04, 52.30, 60.70, 55.85, 54.85, 55.25, 51.88, 57.07, 50.20] },
      { method: 'WaveRep', cat: 'Video', mean: 49.56, scores: [49.74, 48.66, 49.40, 49.60, 49.03, 49.44, 48.89, 49.03, 50.04, 51.69, 46.37, 49.85, 50.66, 50.27, 51.28, 49.31, 52.63, 49.42, 46.86, 49.00] }
    ]
  },
  gen: {
    title: 'GenVidBench',
    subtitle: 'Trained on Vript and Pair1 videos; evaluated across 4 unseen Pair2 generators.',
    paperRef: 'Paper Table 3',
    paperHref: 'assets/punctum-paper.pdf#page=7',
    defaultComparator: 'V-PVP',
    columns: ['MuseV', 'SVD', 'CogVideo', 'Mora'],
    categories: ['All', 'Video', 'Image', 'Classifier'],
    rows: [
      { method: 'Punctum (Ours)', cat: 'Ours', mean: 98.56, scores: [97.95, 97.08, 99.93, 99.29] },
      { method: 'V-PVP', cat: 'Video', mean: 93.75, scores: [90.27, 88.63, 97.79, 98.30] },
      { method: 'SlowFast', cat: 'Classifier', mean: 92.95, scores: [89.85, 85.24, 98.64, 98.06] },
      { method: 'DDA', cat: 'Image', mean: 92.79, scores: [91.72, 87.40, 96.92, 95.12] },
      { method: 'I3D', cat: 'Classifier', mean: 92.76, scores: [91.91, 87.17, 94.85, 97.12] },
      { method: 'TimeSformer', cat: 'Classifier', mean: 91.18, scores: [89.06, 85.92, 91.72, 98.00] },
      { method: 'ReStraV', cat: 'Video', mean: 90.28, scores: [86.04, 82.12, 96.97, 95.99] },
      { method: 'DeMamba', cat: 'Video', mean: 90.03, scores: [88.46, 73.05, 98.80, 99.80] },
      { method: 'VideoMAE', cat: 'Classifier', mean: 88.59, scores: [82.14, 81.78, 94.55, 95.89] },
      { method: 'Effort', cat: 'Image', mean: 79.08, scores: [65.85, 55.51, 97.88, 97.08] },
      { method: 'UnivFD', cat: 'Image', mean: 78.76, scores: [65.79, 55.37, 97.40, 96.46] },
      { method: 'MIRROR', cat: 'Image', mean: 75.81, scores: [77.29, 74.59, 59.93, 91.42] },
      { method: 'DeCoF', cat: 'Video', mean: 73.30, scores: [57.51, 52.44, 93.55, 89.72] },
      { method: 'UniFormerV2', cat: 'Classifier', mean: 69.87, scores: [66.66, 64.42, 59.63, 88.78] },
      { method: 'NSG-VD', cat: 'Video', mean: 69.22, scores: [78.26, 63.99, 72.83, 61.80] },
      { method: 'NPR', cat: 'Image', mean: 50.26, scores: [48.87, 30.03, 91.27, 30.89] }
    ]
  }
};

// Paper Fig. 3: Token Budget, AUC & Latency (AIGVDBench)
const FIG3_DATA = [
  { tokens: 64, label: '64', share: '0.35%', regAuc: 93.98, uniAuc: 90.35, regMs: 31.8, uniMs: 32.1 },
  { tokens: 128, label: '128', share: '0.69%', regAuc: 94.92, uniAuc: 91.10, regMs: 33.4, uniMs: 33.8 },
  { tokens: 256, label: '256', share: '1.39%', regAuc: 95.79, uniAuc: 91.86, regMs: 36.03, uniMs: 36.60, peak: true },
  { tokens: 512, label: '512', share: '2.78%', regAuc: 94.68, uniAuc: 91.74, regMs: 36.8, uniMs: 37.2 },
  { tokens: 1024, label: '1,024', share: '5.56%', regAuc: 94.40, uniAuc: 92.25, regMs: 37.4, uniMs: 37.6 },
  { tokens: 2048, label: '2,048', share: '11.1%', regAuc: 94.28, uniAuc: 92.30, regMs: 36.2, uniMs: 36.7 },
  { tokens: 4096, label: '4,096', share: '22.2%', regAuc: 93.55, uniAuc: 91.85, regMs: 38.6, uniMs: 38.4 },
  { tokens: 8192, label: '8,192', share: '44.4%', regAuc: 92.75, uniAuc: 92.65, regMs: 42.1, uniMs: 42.5 },
  { tokens: 18432, label: '18,432', share: '100%', regAuc: 92.10, uniAuc: 92.10, regMs: 55.47, uniMs: 55.47, full: true }
];

// Paper Fig. 4: Spatial Partitions (8 temporal bins, fixed 256 tokens)
const FIG4_PARTITIONS = [
  { label: '1×1', rows: 1, cols: 1, auc: 93.75, group: 'none', note: 'No spatial split — strong motion in one area can dominate selection.' },
  { label: '1×2', rows: 1, cols: 2, auc: 94.38, group: 'one', note: 'Horizontal split (+0.63 pp over 1×1).' },
  { label: '2×1', rows: 2, cols: 1, auc: 94.12, group: 'one', note: 'Vertical split (+0.37 pp over 1×1).' },
  { label: '1×4', rows: 1, cols: 4, auc: 94.89, group: 'one', note: '4 vertical strips (+1.14 pp over 1×1).' },
  { label: '4×1', rows: 4, cols: 1, auc: 94.48, group: 'one', note: '4 horizontal strips (+0.73 pp over 1×1).' },
  { label: '2×2', rows: 2, cols: 2, auc: 95.79, group: 'both', peak: true, note: 'Default & Peak — +2.04 pp over 1×1; ideal balance of locality and coverage.' },
  { label: '2×4', rows: 2, cols: 4, auc: 95.37, group: 'both', note: '8 spatial cells per temporal bin (-0.42 pp from peak).' },
  { label: '4×2', rows: 4, cols: 2, auc: 94.89, group: 'both', note: '8 spatial cells per temporal bin (-0.90 pp from peak).' },
  { label: '4×4', rows: 4, cols: 4, auc: 95.58, group: 'both', note: '16 spatial cells per bin — close runner-up (95.58%).' }
];

// Paper Table 4: Module Ablation on AIGVDBench
const TABLE4_ABLATION = [
  { no: 1, sts: false, cea: false, rrs: false, auc: 71.35, delta: '—', note: 'Frozen V-JEPA dense pooling baseline without token selection, adaptation, or real-reference scoring.' },
  { no: 2, sts: true, cea: false, rrs: false, auc: 85.09, delta: '+13.74', note: 'Adding STS alone jumps +13.74 pp by discarding 98.6% redundant background tokens.' },
  { no: 3, sts: false, cea: true, rrs: false, auc: 80.83, delta: '+9.48', note: 'CEA without selective token extraction improves over baseline by +9.48 pp.' },
  { no: 4, sts: false, cea: false, rrs: true, auc: 86.69, delta: '+15.34', note: 'Real-reference LOF scoring alone already delivers +15.34 pp over linear classification.' },
  { no: 5, sts: false, cea: true, rrs: true, auc: 92.08, delta: '+20.73', note: 'CEA + RRS without STS reaches 92.08% — still 3.71 pp short of selective token extraction.' },
  { no: 6, sts: true, cea: false, rrs: true, auc: 85.05, delta: '+13.70', note: 'Without CEA, selected tokens are not adapted or context-fused across depths.' },
  { no: 7, sts: true, cea: true, rrs: false, auc: 90.64, delta: '+19.29', note: 'STS + CEA yields strong adapted representations (+19.29 pp) even with direct linear readout.' },
  { no: 8, sts: true, cea: true, rrs: true, auc: 95.79, delta: '+24.44', final: true, note: 'Complete Punctum pipeline: STS + CEA + RRS reaches 95.79% AUC (+24.44 pp over baseline).' }
];

// Paper Table 5: Training Head × Real-Reference Scoring
const TABLE5_SCORERS = {
  columns: ['Direct', 'GMM', 'K-Means', 'KNN', 'LOF (k=5)'],
  rows: [
    { head: 'Linear', values: [90.64, 90.38, 91.50, 94.08, 95.32] },
    { head: 'MLP', values: [81.79, 88.73, 90.18, 92.82, 95.26] },
    { head: 'Linear SVM', values: [83.26, 90.17, 91.33, 94.21, 95.79] }
  ]
};

// Supplement Table S5: Sensitivity to Reference Set Size
const TABLE_S5_REFSIZE = [
  { count: 500, label: '500', share: '3.6%', auc: 94.02, fpr: 4.90 },
  { count: 1000, label: '1k', share: '7.1%', auc: 94.90, fpr: 4.95 },
  { count: 2000, label: '2k', share: '14.3%', auc: 95.51, fpr: 4.95 },
  { count: 4000, label: '4k', share: '28.6%', auc: 95.91, fpr: 5.00 },
  { count: 8000, label: '8k', share: '57.1%', auc: 95.90, fpr: 5.85 },
  { count: 14000, label: '14k', share: '100%', auc: 95.79, fpr: 5.55 }
];

    return { SNOW_BINS, gridIdToUV, PORTRAIT_STS_BINS, ENCODERS, DEPTH_MOMENTS, PIPE_STEP_DETAILS, BENCHMARKS, FIG3_DATA, FIG4_PARTITIONS, TABLE4_ABLATION, TABLE5_SCORERS, TABLE_S5_REFSIZE };
  })();

  const { initTokenExplorer } = (function () {
    const { SNOW_BINS, gridIdToUV } = __data;
// ============================================================================
// Hero Showpiece: HD Video Frame Extraction + True 3D Perspective Trapezoid Fan!
// Extracts crystal-clear native HD frames directly from assets/videos/clip-media1.mp4
// Beat 1: Stacked HD cards smoothly fan open in true 3D perspective (foreshortened!)
// Beat 2: Ripple-wave selected patches bloom sequentially across slices
// Beat 3: Cross-frame connection threads draw smoothly between slices
// ============================================================================

function easeOutCubic(x) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
}

// Elevated 2-point architectural 3D perspective card projector:
// Preserves the crisp upright gallery yaw and elevated overhead horizon while keeping
// vertical card edges strictly upright & parallel to the frame border (no inward-pinched bottom corner).
function makeCardProjector(centerX, centerY, cardW, cardH, rotY, elevLift = 0, overheadTilt = 0, vForeshorten = 1, fov = 1040) {
  const cy = Math.cos(rotY), sy = Math.sin(rotY);

  return function projectUV(u, v) {
    const lx = (u - 0.5) * cardW;
    const ly = (v - 0.5) * cardH * vForeshorten;

    // Upright Y-axis gallery yaw
    const x1 = lx * cy;
    const z1 = lx * sy;

    // Optional vertical tilt (0 = pure 2-point perspective with strictly vertical left/right edges)
    const z2 = z1 + ly * overheadTilt;
    const scale = fov / (fov + z2);

    // High-mounted camera eye-line shift: deck sits below camera horizon (ly + elevLift)
    return {
      x: centerX + x1 * scale,
      y: centerY + (ly + elevLift) * scale - elevLift,
      scale
    };
  };
}

// Draw a crystal-clear HD frame onto a TRUE 3D perspective trapezoid using 28 vertical strips
function drawPerspectiveCard(ctx, imgSrc, sx, sy, sw, sh, projectUV, isFront) {
  const tl = projectUV(0, 0);
  const tr = projectUV(1, 0);
  const br = projectUV(1, 1);
  const bl = projectUV(0, 1);

  // Soft 3D ground shadow beneath the angled card
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bl.x + 8, bl.y + 14);
  ctx.lineTo(br.x + 12, br.y + 16);
  ctx.lineTo(br.x - 4, br.y + 26);
  ctx.lineTo(bl.x - 2, bl.y + 24);
  ctx.closePath();
  ctx.fillStyle = isFront ? 'rgba(15, 23, 42, 0.14)' : 'rgba(15, 23, 42, 0.08)';
  ctx.filter = 'blur(8px)';
  ctx.fill();
  ctx.restore();

  // Clip to exact 3D trapezoid quad
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y);
  ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(br.x, br.y);
  ctx.lineTo(bl.x, bl.y);
  ctx.closePath();
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();
  ctx.clip();

  if (imgSrc) {
    const slices = 28;
    for (let s = 0; s < slices; s++) {
      const u0 = s / slices;
      const u1 = (s + 1) / slices;
      const pT0 = projectUV(u0, 0);
      const pB0 = projectUV(u0, 1);
      const pT1 = projectUV(u1, 0);
      const pB1 = projectUV(u1, 1);

      const dx = pT0.x;
      const dw = Math.max(1, pT1.x - pT0.x + 0.9);
      const dy = (pT0.y + pT1.y) * 0.5;
      const dh = ((pB0.y + pB1.y) * 0.5) - dy;

      ctx.drawImage(
        imgSrc,
        sx + u0 * sw, sy, sw / slices + 0.5, sh,
        dx, dy, dw, dh
      );
    }

    // Subtle directional glass sheen across the angled 3D surface
    const sheen = ctx.createLinearGradient(tl.x, tl.y, br.x, br.y);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(1, 'rgba(15, 23, 42, 0.08)');
    ctx.fillStyle = sheen;
    ctx.fillRect(tl.x - 10, Math.min(tl.y, tr.y) - 10, (br.x - tl.x) + 30, (Math.max(bl.y, br.y) - Math.min(tl.y, tr.y)) + 30);
  }
  ctx.restore();

  // Crisp 3D blue rim frame on ALL 6 slices (stronger on foreground slice)
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y);
  ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(br.x, br.y);
  ctx.lineTo(bl.x, bl.y);
  ctx.closePath();
  ctx.strokeStyle = isFront ? '#0071e3' : 'rgba(0, 113, 227, 0.72)';
  ctx.lineWidth = isFront ? 2.1 : 1.55;
  ctx.stroke();

  return { tl, tr, br, bl };
}

function initTokenExplorer() {
  const canvas = document.getElementById('tokenExplorerCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Fallback atlas while HD frames stream-extract in the background (<0.5s!)
  const atlas = new Image();
  atlas.src = 'assets/selection/snow-landscape.png';

  // HD Frame Extractor from the user's real crisp clip-media1.mp4!
  const hdFrames = new Array(SNOW_BINS.length).fill(null);
  function extractHDFrames() {
    const extractor = document.createElement('video');
    extractor.src = 'assets/videos/clip-media1.mp4';
    extractor.muted = true;
    extractor.playsInline = true;
    extractor.preload = 'auto';

    let nextIdx = 0;
    const grabNext = () => {
      if (nextIdx >= SNOW_BINS.length) {
        extractor.src = '';
        return;
      }
      const dur = extractor.duration || 5.0;
      const targetT = Math.min(Math.max(0.02, SNOW_BINS[nextIdx].time), dur - 0.04);
      extractor.currentTime = targetT;
    };

    extractor.addEventListener('seeked', () => {
      const vw = extractor.videoWidth || 1280;
      const vh = extractor.videoHeight || 720;
      // Crop cleanly to 420:300 (1.4:1) aspect matching the coordinate projection
      const targetAspect = 420 / 300;
      const srcAspect = vw / vh;
      let sx = 0, sy = 0, sw = vw, sh = vh;
      if (srcAspect > targetAspect) {
        sw = vh * targetAspect;
        sx = (vw - sw) * 0.5;
      } else {
        sh = vw / targetAspect;
        sy = (vh - sh) * 0.5;
      }
      const off = document.createElement('canvas');
      off.width = 756;
      off.height = 540;
      const octx = off.getContext('2d');
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(extractor, sx, sy, sw, sh, 0, 0, off.width, off.height);
      hdFrames[nextIdx] = off;
      nextIdx++;
      setTimeout(grabNext, 8);
    });

    extractor.addEventListener('loadedmetadata', () => {
      grabNext();
    });
    extractor.load();
  }
  extractHDFrames();

  function getFrameSource(index) {
    if (hdFrames[index]) {
      const c = hdFrames[index];
      return { img: c, sx: 0, sy: 0, sw: c.width, sh: c.height };
    }
    if (atlas.complete && atlas.naturalWidth) {
      const sw = atlas.naturalWidth / 8;
      const sh = atlas.naturalHeight / 4;
      return { img: atlas, sx: (index % 8) * sw, sy: Math.floor(index / 8) * sh, sw, sh };
    }
    return null;
  }

  let startSlice = 0;
  const windowSize = 6;
  let tiltAngle = 0;
  let isDragging = false;
  let dragStartX = 0;

  const HOLD_STACK_DUR = 1.05;   // Beat 1: Hold calmly as a poised 3D stacked deck!
  const UNFOLD_DUR = 1.80;       // Beat 2: Fan out smoothly while 100% of points bloom progressively!
  const UNFOLD_END = HOLD_STACK_DUR + UNFOLD_DUR; // 2.85s -> unfold complete AND all dots appeared!
  const CYCLE_DUR = 6.20;        // Beat 3 (2.85s - 6.20s): Connect temporal cues with straight light comets!
  let cycleTime = 0;
  let lastTs = performance.now();

  const histogramEl = document.getElementById('selHistogram');

  const maxPts = Math.max(...SNOW_BINS.map((b) => b.points.length));
  const barEls = [];
  if (histogramEl) {
    histogramEl.innerHTML = '';
    SNOW_BINS.forEach((bin, i) => {
      const bar = document.createElement('div');
      bar.className = 't-bar';
      bar.style.height = `${Math.max(16, Math.round((bin.points.length / maxPts) * 100))}%`;
      bar.title = `Slice ${String(i + 1).padStart(2, '0')} · ${bin.time.toFixed(2)} s · ${bin.points.length} tokens`;
      bar.addEventListener('click', () => {
        startSlice = i;
        cycleTime = 0;
        updateReadout();
      });
      histogramEl.appendChild(bar);
      barEls.push(bar);
    });
  }

  function updateReadout() {
    const endIdx = Math.min(SNOW_BINS.length - 1, startSlice + windowSize - 1);
    if (histogramEl) histogramEl.setAttribute('aria-valuenow', String(startSlice));
    barEls.forEach((b, i) => {
      b.classList.toggle('is-focus', i === startSlice);
      b.classList.toggle('in-window', i >= startSlice && i <= endIdx);
    });
  }

  let canvasW = 1000, canvasH = 420;
  let inView = true;

  function resize() {
    const rect = layoutSize(canvas);
    const dpr = canvasPixelRatio();
    canvasW = rect.width;
    canvasH = rect.height;
    if (canvasW < 10 || canvasH < 10) return;
    canvas.width = Math.max(1, Math.floor(canvasW * dpr));
    canvas.height = Math.max(1, Math.floor(canvasH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((entries) => {
    inView = entries[0]?.isIntersecting ?? true;
  }, { rootMargin: '120px' }).observe(canvas);

  function draw3DChoreography(w, h) {
    const count = Math.min(windowSize, SNOW_BINS.length - startSlice);
    // Beat 1 (0..1.05s): Stacked hold! Beat 2 (1.05..2.85s): Smooth fan-out + 100% progressive dot arrival!
    const unfoldProg = cycleTime <= HOLD_STACK_DUR ? 0 : easeOutCubic((cycleTime - HOLD_STACK_DUR) / UNFOLD_DUR);
    const fanElapsed = Math.max(0, cycleTime - HOLD_STACK_DUR);
    const linkProg = easeOutCubic((cycleTime - UNFOLD_END) / 1.15);

    // Crisp upright v8 gallery orientation viewed from a noticeably higher overhead camera!
    const baseW = Math.min(290, w * 0.285);
    const baseH = baseW * (300 / 420);
    const leftAnchorX = Math.max(baseW * 0.56, w * 0.185);
    const rightAnchorX = Math.min(w - baseW * 0.46, w * 0.825);
    const stepX = count > 1 ? (rightAnchorX - leftAnchorX) / (count - 1) : 0;

    // Crisp 2-point architectural gallery yaw + elevated camera horizon (vertical edges strictly parallel to border!)
    const rotY = (-0.15 - 0.22 * unfoldProg) + tiltAngle * 0.14 * unfoldProg;
    const elevLift = 48 + 112 * unfoldProg;
    const overheadTilt = 0;
    const vForeshorten = 1 - 0.12 * unfoldProg;

    const sliceCoords = [];

    // Draw back-to-front (slice 5 -> slice 0) so foreground slice overlaps naturally in 3D space
    for (let i = count - 1; i >= 0; i--) {
      const idx = startSlice + i;
      const tNorm = count > 1 ? i / (count - 1) : 0;

      // Clear overhead floor recession: front slice lower/closer, back slices climb smoothly toward high horizon!
      const depthScale = 1 - tNorm * 0.19 * unfoldProg;
      const cw = baseW * depthScale;
      const ch = baseH * depthScale;

      const stackedX = w * 0.48 + i * 8;
      const stackedY = h * 0.53 - i * 5.0;
      const fannedX = leftAnchorX + i * stepX;
      const fannedY = h * 0.57 - tNorm * 64;

      const cx = stackedX + (fannedX - stackedX) * unfoldProg;
      const cy = stackedY + (fannedY - stackedY) * unfoldProg;

      const projectUV = makeCardProjector(cx, cy, cw, ch, rotY, elevLift, overheadTilt, vForeshorten, 1020);
      const src = getFrameSource(idx);
      const quad = drawPerspectiveCard(
        ctx,
        src ? src.img : null,
        src ? src.sx : 0,
        src ? src.sy : 0,
        src ? src.sw : 1,
        src ? src.sh : 1,
        projectUV,
        i === 0
      );

      // Timestamps fade in smoothly along the clean open lower edge beneath each elevated slice
      if (unfoldProg > 0.52) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (unfoldProg - 0.52) / 0.48);
        ctx.fillStyle = i === 0 ? '#0071e3' : '#6e6e73';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        if (i === 0) {
          ctx.fillText(`${SNOW_BINS[idx].time.toFixed(2)} s`, quad.bl.x + 6, quad.bl.y + 18);
        } else {
          ctx.textAlign = 'right';
          ctx.fillText(`${SNOW_BINS[idx].time.toFixed(2)} s`, quad.br.x - 2, quad.br.y + 17);
          ctx.textAlign = 'left';
        }
        ctx.restore();
      }

      // Exact 3D-projected coordinates: every point arrives DURING unfold [0.14s .. 1.54s]
      // so that at UNFOLD_END (1.80s fanElapsed), 100% of dots have smoothly bloomed to full scale!
      const pts = SNOW_BINS[idx].points;
      const sliceBaseDelay = 0.14 + tNorm * 0.88;
      sliceCoords[i] = pts.map((id, ptRank) => {
        const [u, v] = gridIdToUV(id);
        const pt = projectUV(u, v);
        const ptFrac = pts.length > 1 ? ptRank / (pts.length - 1) : 0;
        return {
          id,
          gx: id % 24,
          gy: Math.floor(id / 24),
          x: pt.x,
          y: pt.y,
          arriveAt: sliceBaseDelay + ptFrac * 0.50
        };
      });
    }

    // BEAT 3: Dynamic Optical Straight Beams (crisp Apple Blue traveling light comets!)
    if (linkProg > 0.01) {
      const flowClock = cycleTime;
      for (let i = 0; i < count - 1; i++) {
        const curr = sliceCoords[i] || [];
        const next = sliceCoords[i + 1] || [];
        const segDelay = i * 0.11;
        const segP = easeOutCubic((linkProg - segDelay) / (1 - segDelay * 0.6));
        if (segP <= 0) continue;

        curr.forEach((p1, idx1) => {
          next.forEach((p2) => {
            const dist = Math.hypot(p1.gx - p2.gx, p1.gy - p2.gy);
            if (dist === 0) {
              const ex = p1.x + (p2.x - p1.x) * segP;
              const ey = p1.y + (p2.y - p1.y) * segP;

              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(ex, ey);
              ctx.strokeStyle = 'rgba(0, 113, 227, 0.28)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([]);
              ctx.stroke();

              const cometT = (flowClock * 1.15 + i * 0.22 + idx1 * 0.13) % 1;
              if (cometT <= segP) {
                const headT = cometT;
                const tailT = Math.max(0, cometT - 0.34);
                const hx = p1.x + (p2.x - p1.x) * headT;
                const hy = p1.y + (p2.y - p1.y) * headT;
                const tx = p1.x + (p2.x - p1.x) * tailT;
                const ty = p1.y + (p2.y - p1.y) * tailT;

                const beamGrad = ctx.createLinearGradient(tx, ty, hx, hy);
                beamGrad.addColorStop(0, 'rgba(0, 113, 227, 0)');
                beamGrad.addColorStop(0.72, 'rgba(0, 113, 227, 0.88)');
                beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0.96)');

                ctx.beginPath();
                ctx.moveTo(tx, ty);
                ctx.lineTo(hx, hy);
                ctx.strokeStyle = beamGrad;
                ctx.lineWidth = 2.6;
                ctx.lineCap = 'round';
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(hx, hy, 2.3, 0, Math.PI * 2);
                ctx.fillStyle = '#0071e3';
                ctx.fill();
              }
            } else if (dist <= 3) {
              const ex = p1.x + (p2.x - p1.x) * segP;
              const ey = p1.y + (p2.y - p1.y) * segP;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(ex, ey);
              ctx.strokeStyle = 'rgba(110, 110, 115, 0.36)';
              ctx.lineWidth = 1.05;
              ctx.setLineDash([4, 5]);
              ctx.lineDashOffset = -flowClock * 22;
              ctx.stroke();
            }
          });
        });
      }
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }

    // BEAT 2 (Simultaneous with Fan-Out!): Progressive ripple-wave dots blooming as cards separate
    if (fanElapsed > 0.08) {
      for (let i = count - 1; i >= 0; i--) {
        (sliceCoords[i] || []).forEach((p) => {
          const age = fanElapsed - p.arriveAt;
          if (age <= 0) return;

          const dotScale = easeOutCubic(age / 0.24);
          const baseR = i === 0 ? 4.5 : 3.3;

          if (age < 0.82) {
            const rp = age / 0.82;
            ctx.beginPath();
            ctx.arc(p.x, p.y, baseR + rp * 19, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(0, 113, 227, ${(1 - rp) * 0.65})`;
            ctx.lineWidth = 1.6 * (1 - rp * 0.5);
            ctx.stroke();

            if (age > 0.14) {
              const rp2 = (age - 0.14) / 0.68;
              ctx.beginPath();
              ctx.arc(p.x, p.y, baseR + rp2 * 12, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(41, 151, 255, ${(1 - rp2) * 0.35})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, baseR * dotScale, 0, Math.PI * 2);
          ctx.fillStyle = '#0071e3';
          ctx.fill();
          ctx.lineWidth = 1.7;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
        });
      }
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    cycleTime += dt;
    if (cycleTime >= CYCLE_DUR) {
      cycleTime = 0;
      startSlice = (startSlice + 6) % (SNOW_BINS.length - 5);
      updateReadout();
    }

    if (inView && canvasW > 10 && canvasH > 10) {
      ctx.clearRect(0, 0, canvasW, canvasH);
      draw3DChoreography(canvasW, canvasH);
    }
    requestAnimationFrame(tick);
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (isDragging) tiltAngle = Math.max(-1.0, Math.min(1.0, (e.clientX - dragStartX) / (140 * layoutScale())));
    else {
      const rect = canvas.getBoundingClientRect();
      tiltAngle = (((e.clientX - rect.left) / rect.width) - 0.5) * 0.45;
    }
  });
  canvas.addEventListener('pointerup', () => { isDragging = false; });

  window.addEventListener('resize', resize);
  resize();
  updateReadout();
  requestAnimationFrame(tick);
}

    return { initTokenExplorer };
  })();

  const { initHighlights } = (function () {
    const { ENCODERS, PORTRAIT_STS_BINS } = __data;
// ============================================================================
// Section 2: "Get the highlights." — High-Craft 3-Slide Carousel
// Slide 1: Real Wan Portrait Video (cropped cleanly to hide bottom watermark!) + 1.4% dots
// Slide 2: One-Shot Left-to-Right Paper Fig. 1 Dumbbell (locks cleanly on right!)
// Slide 3: Clean Solid 3D Geodesic Real-Reference Manifold (matching original Punctum style!)
// ============================================================================

function easeOutQuart(x) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 4);
}

function initHighlights() {
  const track = document.getElementById('hlTrack');
  const pager = document.getElementById('hlPager');
  const playBtn = document.getElementById('hlPlayBtn');
  if (!track || !pager) return;

  const dots = [...pager.querySelectorAll('.pager-dot')];
  let active = 0;
  let playing = true;
  let slideTimer = null;
  let triggerSlide2Sweep = () => {};
  let triggerSlide3Entrance = () => {};

  function goToSlide(idx, userTriggered = false) {
    active = ((idx % dots.length) + dots.length) % dots.length;
    const cards = track.querySelectorAll('.hcard');
    if (cards[active]) {
      const targetLeft = cards[active].offsetLeft - (track.clientWidth - cards[active].offsetWidth) * 0.5;
      track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
    dots.forEach((d, i) => {
      d.classList.remove('active');
      void d.offsetWidth;
      if (i === active) d.classList.add('active');
    });
    if (active === 1) triggerSlide2Sweep();
    if (active === 2) triggerSlide3Entrance();
    if (userTriggered && playing) restartTimer();
  }

  function restartTimer() {
    clearInterval(slideTimer);
    if (!playing) return;
    slideTimer = setInterval(() => goToSlide(active + 1), 6200);
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => {
    dot.blur();
    goToSlide(i, true);
  }));

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.textContent = playing ? '❚❚' : '▶';
      pager.classList.toggle('paused', !playing);
      if (playing) restartTimer();
      else clearInterval(slideTimer);
    });
  }

  let scrollDebounce;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollDebounce);
    scrollDebounce = setTimeout(() => {
      const cards = [...track.querySelectorAll('.hcard')];
      const center = track.scrollLeft + track.clientWidth * 0.5;
      let nearest = 0, bestDist = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft + c.offsetWidth * 0.5 - center);
        if (d < bestDist) { bestDist = d; nearest = i; }
      });
      if (nearest !== active) {
        active = nearest;
        dots.forEach((d, i) => d.classList.toggle('active', i === active));
        if (active === 1) triggerSlide2Sweep();
        if (active === 2) triggerSlide3Entrance();
        restartTimer();
      }
    }, 120);
  }, { passive: true });

  initSlide1PortraitOverlay();
  triggerSlide2Sweep = initSlide2OneShotDumbbell();
  triggerSlide3Entrance = initSlide3CleanRealSpace();
  restartTimer();
}

function initSlide1PortraitOverlay() {
  const c = document.getElementById('hlPortraitOverlay');
  const video = document.getElementById('hlPortraitVideo');
  if (!c) return;
  const ctx = c.getContext('2d');
  let w = 0, h = 0, inView = true;

  function syncSize() {
    const rect = layoutSize(c);
    const dpr = canvasPixelRatio();
    w = rect.width; h = rect.height;
    if (w < 10 || h < 10) return;
    c.width = Math.floor(w * dpr); c.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(syncSize).observe(c);
  new IntersectionObserver((es) => { inView = es[0]?.isIntersecting ?? true; }, { rootMargin: '120px' }).observe(c);
  syncSize();

  // Precompute exact 1-to-1 nearest-neighbor motion links between consecutive slices k -> k+1
  // so selected 1.4% STS patches genuinely track moving hair, face, blinking eyes & foliage in real time!
  const T = PORTRAIT_STS_BINS.length;
  const G = 24;
  const toXY = (id) => ({ gx: id % G, gy: Math.floor(id / G), u: ((id % G) + 0.5) / G, v: (Math.floor(id / G) + 0.5) / G });
  const slicePts = PORTRAIT_STS_BINS.map((b) => b.pts.map(toXY));
  const transitions = slicePts.map((curr, k) => {
    const next = slicePts[(k + 1) % T];
    const cands = [];
    curr.forEach((p, i) => {
      next.forEach((q, j) => {
        const d = Math.hypot(p.gx - q.gx, p.gy - q.gy);
        if (d <= 3.6) cands.push({ i, j, d });
      });
    });
    cands.sort((a, b) => a.d - b.d);
    const usedI = new Set(), usedJ = new Set();
    const pairs = [];
    for (const cd of cands) {
      if (usedI.has(cd.i) || usedJ.has(cd.j)) continue;
      usedI.add(cd.i); usedJ.add(cd.j);
      pairs.push([curr[cd.i], next[cd.j]]);
    }
    const leaving = curr.filter((_, i) => !usedI.has(i));
    const entering = next.filter((_, j) => !usedJ.has(j));
    return { pairs, leaving, entering };
  });

  function drawToken(u, v, alpha, scale, rippleProg, nowSec, seed) {
    if (alpha <= 0.02) return;
    const x = u * w, y = v * h;
    const pulse = 0.5 + 0.5 * Math.sin(nowSec * 3.0 + seed * 0.9);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    // Expanding detection ripple ring when a fresh temporal-residual token triggers (e.g. eye blink / hair swing!)
    if (rippleProg > 0 && rippleProg < 1) {
      ctx.beginPath();
      ctx.arc(x, y, 5 + rippleProg * 18, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 113, 227, ${((1 - rippleProg) * 0.72).toFixed(3)})`;
      ctx.lineWidth = 1.6 * (1 - rippleProg * 0.45);
      ctx.stroke();
    }

    // Ambient soft sapphire aura
    ctx.beginPath();
    ctx.arc(x, y, (7 + pulse * 4.5) * scale, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 113, 227, ${(0.16 + pulse * 0.14).toFixed(3)})`;
    ctx.fill();

    // Crisp Apple-blue center dot with white rim
    ctx.beginPath();
    ctx.arc(x, y, 4.2 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#0071e3';
    ctx.fill();
    ctx.lineWidth = 1.75;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
  }

  function draw(now) {
    if (inView && w > 10 && h > 10) {
      ctx.clearRect(0, 0, w, h);
      const nowSec = now * 0.001;

      // 2x2 spatial regional quota dashed guide
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h);
      ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      // Lock strictly to real video playback time!
      const dur = (video && video.duration && isFinite(video.duration) && video.duration > 0.5) ? video.duration : 5.367;
      const vidT = (video && video.readyState >= 2) ? (video.currentTime % dur) : (nowSec % dur);
      const fSlice = (vidT / dur) * T;
      const k0 = Math.floor(fSlice) % T;
      const frac = fSlice - Math.floor(fSlice);
      const sFrac = frac * frac * (3 - 2 * frac); // smoothstep

      const tr = transitions[k0];

      // 1. Tracked patches smoothly gliding with head turn / hair / leaf motion
      tr.pairs.forEach(([p, q], idx) => {
        const u = p.u + (q.u - p.u) * sFrac;
        const v = p.v + (q.v - p.v) * sFrac;
        drawToken(u, v, 1.0, 1.0, -1, nowSec, p.gx * 7 + idx);
      });

      // 2. Resolving patches fading cleanly out
      tr.leaving.forEach((p, idx) => {
        const a = 1 - sFrac;
        drawToken(p.u, p.v, a, 0.72 + 0.28 * a, -1, nowSec, p.gy * 11 + idx);
      });

      // 3. Newly emerging temporal-residual patches blooming in with a ripple!
      tr.entering.forEach((q, idx) => {
        const a = sFrac;
        drawToken(q.u, q.v, a, 0.65 + 0.35 * a, frac, nowSec, q.gx * 13 + idx);
      });
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

// Slide 2: One-Shot Left -> Right Sweep that LOCKS cleanly on the right! (Zero per-frame reflows)
function initSlide2OneShotDumbbell() {
  const c = document.getElementById('hlCanvas2');
  if (!c) return () => {};
  // Match the backbone order in Figure 1 of the paper.
  const figureOrder = ['vjepa', 'dinov2', 'ijepa', 'openclip', 'internvideo2', 'videomaev2', 'xclip'];
  const chartEncoders = figureOrder.map(id => ENCODERS.find(encoder => encoder.id === id));
  const ctx = c.getContext('2d');
  let startTs = performance.now();
  let cw = 0, ch = 0, inView = true;

  function syncSize() {
    const rect = layoutSize(c);
    const dpr = canvasPixelRatio();
    cw = rect.width; ch = rect.height;
    if (cw < 10 || ch < 10) return;
    c.width = Math.floor(cw * dpr); c.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(syncSize).observe(c);
  new IntersectionObserver((es) => { inView = es[0]?.isIntersecting ?? true; }, { rootMargin: '120px' }).observe(c);
  syncSize();

  function replay() { startTs = performance.now(); }

  function draw(now) {
    if (inView && cw > 10 && ch > 10) {
      const w = cw, h = ch;
      ctx.clearRect(0, 0, w, h);

      const elapsed = (now - startTs) / 1000;
      const padL = Math.max(126, w * 0.17);
      const padR = Math.max(138, w * 0.18);
      const padT = 42, padB = 34;
      const plotW = w - padL - padR;
      const rowStep = (h - padT - padB) / chartEncoders.length;
      const xMap = (auc) => padL + ((auc - 40) / 60) * plotW;

      ctx.font = '500 11.5px "Inter", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(padL + 6, 18, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#86868b'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = '#6e6e73'; ctx.textAlign = 'left';
      ctx.fillText('Frozen linear head', padL + 16, 22);

      ctx.save(); ctx.translate(padL + 158, 18); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#0071e3'; ctx.fillRect(-4.5, -4.5, 9, 9); ctx.restore();
      ctx.fillStyle = '#1d1d1f'; ctx.font = '600 11.5px "Inter", sans-serif';
      ctx.fillText('+ Punctum (Ours)', padL + 170, 22);

      [40, 60, 80, 100].forEach((val) => {
        const x = xMap(val);
        ctx.strokeStyle = 'rgba(29, 29, 31, 0.08)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, padT - 4); ctx.lineTo(x, h - padB); ctx.stroke();
        ctx.fillStyle = '#86868b'; ctx.font = '400 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillText(`${val}%`, x, h - 12);
      });

      chartEncoders.forEach((enc, i) => {
        const y = padT + i * rowStep + rowStep * 0.5;
        const p = easeOutQuart((elapsed - i * 0.09) / 0.95);
        const curAuc = enc.baseline + (enc.punctum - enc.baseline) * p;
        const x0 = xMap(enc.baseline);
        const x1 = xMap(curAuc);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#1d1d1f'; ctx.font = '600 13px "Inter", sans-serif';
        ctx.fillText(enc.name, padL - 18, y + 4);

        ctx.fillStyle = '#86868b'; ctx.font = '400 10.5px "JetBrains Mono", monospace';
        ctx.fillText(enc.baseline.toFixed(2), x0 - 10, y + 3.5);

        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y);
        ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.stroke();

        ctx.beginPath(); ctx.arc(x0, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#86868b'; ctx.lineWidth = 2; ctx.stroke();

        ctx.save(); ctx.translate(x1, y); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#0071e3'; ctx.fillRect(-5, -5, 10, 10); ctx.restore();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#1d1d1f'; ctx.font = '600 11.5px "JetBrains Mono", monospace';
        ctx.fillText(`${curAuc.toFixed(2)}%`, w - padR + 12, y + 4);
        ctx.fillStyle = '#0071e3';
        ctx.fillText(`+${(enc.delta * p).toFixed(2)}`, w - padR + 74, y + 4);
      });
      ctx.textAlign = 'left';
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return replay;
}

// Slide 3: Clean Original-Style 3D Geodesic Core + Downward Fade-In (NO messy dashed lines!)
function initSlide3CleanRealSpace() {
  const c = document.getElementById('hlCanvas3');
  if (!c) return () => {};
  const ctx = c.getContext('2d');

  let s = 4201;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, rand()))) * Math.cos(2 * Math.PI * rand());

  const points = [];
  for (let i = 0; i < 115; i++) {
    const isOuter = i >= 90;
    const rScale = isOuter ? 1.24 : 0.44;
    const x = gauss() * rScale, y = gauss() * rScale, z = gauss() * rScale;
    points.push({
      isOuter,
      delay: rand() * 0.4,
      dropDist: 0.45 + rand() * 0.3,
      fit: [x, y, z]
    });
  }

  let yaw = 0.58;
  const pitch = -0.42; // Top-down camera looking cleanly DOWN onto the floor grid underneath!
  let startTs = performance.now();
  let lastTs = performance.now();
  let cw = 0, ch = 0, inView = true;

  function syncSize() {
    const rect = layoutSize(c);
    const dpr = canvasPixelRatio();
    cw = rect.width; ch = rect.height;
    if (cw < 10 || ch < 10) return;
    c.width = Math.floor(cw * dpr); c.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(syncSize).observe(c);
  new IntersectionObserver((es) => { inView = es[0]?.isIntersecting ?? true; }, { rootMargin: '120px' }).observe(c);
  syncSize();

  function replay() { startTs = performance.now(); }

  function proj(x, y, z, w, h) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const fov = 4.9;
    const sc = Math.min(w, h) * 0.27 * (fov / (fov + z2 + 2.4));
    return { sx: w * 0.5 + x1 * sc, sy: h * 0.52 - y2 * sc, z: z2, sc };
  }

  function drawSolidRing(w, h, r, plane) {
    ctx.beginPath();
    for (let a = 0; a <= 64; a++) {
      const th = (a / 64) * Math.PI * 2;
      let x = 0, y = 0, z = 0;
      if (plane === 0) { x = Math.cos(th) * r; y = Math.sin(th) * r; }
      else if (plane === 1) { x = Math.cos(th) * r; z = Math.sin(th) * r; }
      else { y = Math.cos(th) * r; z = Math.sin(th) * r; }
      const p = proj(x, y, z, w, h);
      if (a === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.strokeStyle = 'rgba(0, 113, 227, 0.42)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  function draw(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (inView && cw > 10 && ch > 10) {
      const w = cw, h = ch;
      ctx.clearRect(0, 0, w, h);

      yaw += dt * 0.25; // Wall-clock dt: native 60Hz/120Hz/144Hz/240Hz smooth!
      const elapsed = (now - startTs) / 1000;

      // Crisp perspective floor grid (solid thin lines)
      ctx.strokeStyle = 'rgba(71, 112, 138, 0.14)';
      ctx.lineWidth = 1;
      const fy = -1.2;
      for (let g = -2; g <= 2; g += 0.5) {
        const a = proj(g, fy, -1.5, w, h), b = proj(g, fy, 1.5, w, h);
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }
      for (let g = -1.5; g <= 1.5; g += 0.5) {
        const a = proj(-2, fy, g, w, h), b = proj(2, fy, g, w, h);
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }

      // 3 clean SOLID orthogonal geodesic core rings
      const coreR = 0.85;
      drawSolidRing(w, h, coreR, 0);
      drawSolidRing(w, h, coreR, 1);
      drawSolidRing(w, h, coreR, 2);

      // Gentle downward fade-in real points
      const mapped = points.map((pt) => {
        const enterP = easeOutQuart((elapsed - pt.delay) / 0.9);
        const dropY = (1 - enterP) * pt.dropDist;
        const cx = pt.fit[0], cy = pt.fit[1] + dropY, cz = pt.fit[2];
        return { isOuter: pt.isOuter, enterP, pCur: proj(cx, cy, cz, w, h), cx, cy, cz };
      });

      // Warm terracotta-orange Test video outlier + 5 clean solid neighbor rays
      const ox = 1.66, oy = 0.78, oz = 0.40;
      const op = proj(ox, oy, oz, w, h);
      const nearest = [...mapped]
        .map((m) => ({ m, d: Math.hypot(m.cx - ox, m.cy - oy, m.cz - oz) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 5);

      nearest.forEach(({ m }) => {
        ctx.beginPath();
        ctx.moveTo(op.sx, op.sy);
        ctx.lineTo(m.pCur.sx, m.pCur.sy);
        ctx.strokeStyle = 'rgba(212, 93, 42, 0.52)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      });

      mapped.sort((a, b) => b.pCur.z - a.pCur.z);
      mapped.forEach((m) => {
        if (m.enterP <= 0.01) return;
        const r = Math.max(2.6, (m.isOuter ? 3.2 : 3.9) * (m.pCur.sc / 85));
        ctx.beginPath();
        ctx.arc(m.pCur.sx, m.pCur.sy, r, 0, Math.PI * 2);
        const baseA = m.isOuter ? 0.52 : 0.84;
        const alpha = Math.max(0.2, Math.min(0.92, baseA - m.pCur.z * 0.12)) * m.enterP;
        ctx.fillStyle = `rgba(54, 102, 138, ${alpha})`;
        ctx.fill();
      });

      ctx.beginPath();
      ctx.arc(op.sx, op.sy, 13, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(212, 93, 42, 0.14)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(op.sx, op.sy, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = '#d45d2a';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#36668a';
      ctx.beginPath(); ctx.arc(24, h - 18, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569'; ctx.font = '500 12px "Inter", sans-serif';
      ctx.fillText('Real video', 35, h - 14);

      ctx.fillStyle = '#d45d2a';
      ctx.beginPath(); ctx.arc(116, h - 18, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.fillText('Test video', 127, h - 14);
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return replay;
}

    return { initHighlights };
  })();

  const { initEncoderStudio } = (function () {
    const { ENCODERS } = __data;
// ============================================================================
// Section 3: Two-Act 3D Perspective Extraction & Neural Adaptation Cinema (60–240Hz!)
// - Act 1 (0.00–3.25s): Full-size 1:1 HD input video square passes straight THROUGH
//   the translucent 3D frosted Transformer layer stack in true z-order, causally
//   igniting and pulling UP the 4 tapped real-PCA feature squares + 1.4% STS dots.
// - Transition (3.30–4.65s): Translucent frosted backbone stack below fades away;
//   the 4 extracted feature squares glide cleanly to the LEFT column as the real
//   Bottleneck Residual Neural Adapter (W_b → Down 32 → GELU → Up + Skip) appears in center.
// - Act 2 (4.70–8.35s): All 4 extracted feature squares feed into the center neural
//   network one by one; neurons & synapses ignite layer-by-layer while each square's
//   6×6 feature patch colors rapidly transform during movement, emerging on the right
//   as harmonized Adapted Feature Squares (A₁′–A₄′).
// - Finale (8.10–11.40s): 4 zero-crossing straight optical comet beams carry the
//   weighted adapted features into the upright 3D PUNCTUM · LOF-5 Output Plate!
// + Companion Fig. S1: Zero-lag GPU synchronized optical reticle across 4 real PCA depths
// ============================================================================

const ENCODER_META = {
  vjepa: {
    layersShown: 48, taps: [11, 23, 35, 47],
    shortTag: '48L · 3D RoPE',
    anatomy: '64f (384px) → 2×16×16 Tubelet → 48× [LN → 3D RoPE Attn → FFN]',
    footerSpec: 'Video  ·  48L  ·  2×16×16 Tubelet  ·  3D RoPE  ·  d = 1664',
    weights: [0.16, 0.26, 0.34, 0.24],
    inDim: '1664'
  },
  dinov2: {
    layersShown: 40, taps: [9, 19, 29, 39],
    shortTag: '40L · [CLS] + 4 Reg',
    anatomy: '14px Patch + [CLS] + 4 Registers → 40× [Pre-LN Attn → SwiGLU]',
    footerSpec: 'Image  ·  40L  ·  14px Patch  ·  [CLS] + 4 Registers  ·  SwiGLU  ·  d = 1536',
    weights: [0.18, 0.24, 0.30, 0.28],
    inDim: '1536'
  },
  ijepa: {
    layersShown: 40, taps: [9, 19, 29, 39],
    shortTag: '40L · Masked (No CLS)',
    anatomy: '16px Patch + 2D PE (No [CLS]) → 40× [Patch Self-Attn → FFN]',
    footerSpec: 'Image  ·  40L  ·  16px Masked Context  ·  No [CLS]  ·  2D PE  ·  d = 1408',
    weights: [0.15, 0.28, 0.35, 0.22],
    inDim: '1408'
  },
  openclip: {
    layersShown: 40, taps: [9, 19, 29, 39],
    shortTag: '40L · Vision Tower',
    anatomy: '14px Patch + [CLS] → 40× [Pre-LN Resid. Attn → MLP]',
    footerSpec: 'Image  ·  40L  ·  14px Patch + [CLS]  ·  Vision ↔ Text Tower  ·  d = 1408',
    weights: [0.14, 0.22, 0.32, 0.32],
    inDim: '1408'
  },
  internvideo2: {
    layersShown: 40, taps: [9, 19, 29, 39],
    shortTag: '40L · 4f Joint Video',
    anatomy: '4-Frame 1×14×14 Stem → 40× [Joint Video Attn → FFN]',
    footerSpec: 'Video  ·  40L  ·  4-Frame 1×14×14 Stem  ·  Joint Spatiotemporal Attn  ·  d = 1408',
    weights: [0.17, 0.25, 0.33, 0.25],
    inDim: '1408'
  },
  videomaev2: {
    layersShown: 40, taps: [9, 19, 29, 39],
    shortTag: '40L · MAE Sin PE',
    anatomy: '16f 2×14×14 Tubelets + Fixed 3D Sin PE → 40× [Joint Attn]',
    footerSpec: 'Video  ·  40L  ·  2×14×14 Dual Tube-Mask  ·  Fixed 3D Sin PE  ·  d = 1408',
    weights: [0.22, 0.30, 0.28, 0.20],
    inDim: '1408'
  },
  xclip: {
    layersShown: 24, taps: [5, 11, 17, 23],
    shortTag: '24L · 8f Msg Mₜ',
    anatomy: '8 Frames → 24× [Cross-Frame Msg M_t → Frame Self-Attn]',
    footerSpec: 'Video  ·  24L  ·  8-Frame Sequence  ·  Cross-Frame Msg Mₜ  ·  d = 1024',
    weights: [0.19, 0.27, 0.31, 0.23],
    inDim: '1024'
  }
};

const ACT0_DUR = 3.20;
const CYCLE_LEN = 9.9 + ACT0_DUR;

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function easeOutCubic(x) { const t = clamp01(x); return 1 - Math.pow(1 - t, 3); }
function easeInOutCubic(x) { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function invEaseInOutCubic(y) {
  let lo = 0, hi = 1;
  const target = clamp01(y);
  for (let k = 0; k < 12; k++) {
    const mid = (lo + hi) * 0.5;
    if (easeInOutCubic(mid) < target) lo = mid; else hi = mid;
  }
  return (lo + hi) * 0.5;
}
function lerp(a, b, t) { return a + (b - a) * t; }
function hash2(a, b, c) {
  const s = Math.sin(a * 19.31 + b * 12.73 + c * 31.17) * 43758.5453;
  return s - Math.floor(s);
}

// Exact same elevated-viewpoint architectural 3D perspective projector as the Hero Snowboard Deck!
function makePlateProjector(centerX, centerY, cardW, cardH, rotY, elevLift = 72, overheadTilt = 0.14, fov = 1040) {
  const cy = Math.cos(rotY), sy = Math.sin(rotY);
  return function projectUV(u, v) {
    const lx = (u - 0.5) * cardW;
    const ly = (v - 0.5) * cardH * 0.90;
    const x1 = lx * cy;
    const z1 = lx * sy;
    const z2 = z1 + ly * overheadTilt;
    const scale = fov / (fov + z2);
    return {
      x: centerX + x1 * scale,
      y: centerY + (ly + elevLift) * scale - elevLift,
      scale
    };
  };
}

// Draw a pure 3D perspective glass plate (with optional real PCA / video image warped cleanly in 3D!)
function draw3DGlassPlate(ctx, projectUV, opts = {}) {
  const tl = projectUV(0, 0);
  const tr = projectUV(1, 0);
  const br = projectUV(1, 1);
  const bl = projectUV(0, 1);

  ctx.save();
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;

  // Soft 3D ground shadow directly beneath the plate
  if (opts.shadow) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bl.x + 5, bl.y + (opts.shadowDrop ?? 12));
    ctx.lineTo(br.x + 8, br.y + (opts.shadowDrop ?? 14));
    ctx.lineTo(br.x - 3, br.y + (opts.shadowDrop ?? 14) + 8);
    ctx.lineTo(bl.x - 2, bl.y + (opts.shadowDrop ?? 12) + 8);
    ctx.closePath();
    ctx.fillStyle = opts.shadowColor || 'rgba(15, 23, 42, 0.10)';
    ctx.filter = 'blur(6px)';
    ctx.fill();
    ctx.restore();
  }

  // Plate face fill & perspective-mapped image
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y);
  ctx.closePath();
  ctx.fillStyle = opts.fill || 'rgba(246, 248, 252, 0.92)';
  ctx.fill();

  if (opts.img && opts.img.complete && opts.img.naturalWidth) {
    ctx.clip();
    const imgAlpha = opts.imgAlpha ?? 1;
    if (imgAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= imgAlpha;
      const img = opts.img;
      const strips = 20;
      for (let s = 0; s < strips; s++) {
        const u0 = s / strips;
        const u1 = (s + 1) / strips;
        const pT0 = projectUV(u0, 0), pB0 = projectUV(u0, 1);
        const pT1 = projectUV(u1, 0), pB1 = projectUV(u1, 1);
        // Pixel-exact non-overlapping strip edges prevent vertical double-blend seams when alpha < 1!
        const dx0 = Math.round(pT0.x);
        const dx1 = Math.round(pT1.x);
        const dw = Math.max(1, dx1 - dx0);
        const dy = (pT0.y + pT1.y) * 0.5;
        const dh = ((pB0.y + pB1.y) * 0.5) - dy;
        ctx.drawImage(img, u0 * img.naturalWidth, 0, img.naturalWidth / strips, img.naturalHeight, dx0, dy, dw, dh);
      }
      ctx.restore();
    }
    const sheen = ctx.createLinearGradient(tl.x, tl.y, br.x, br.y);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(1, 'rgba(15, 23, 42, 0.08)');
    ctx.fillStyle = sheen;
    ctx.fillRect(tl.x - 10, Math.min(tl.y, tr.y) - 10, (br.x - tl.x) + 30, (Math.max(bl.y, br.y) - Math.min(tl.y, tr.y)) + 30);
  }
  ctx.restore();

  // Crisp 3D plate border
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y);
  ctx.closePath();
  if (opts.dashed) ctx.setLineDash([4, 4]);
  ctx.strokeStyle = opts.stroke || '#d2dae6';
  ctx.lineWidth = opts.lineWidth || 1.3;
  ctx.stroke();
  if (opts.dashed) ctx.setLineDash([]);

  ctx.restore();
  return { tl, tr, br, bl };
}

// Dreamy MorphMind-matched whisper-soft glacial radial aura breathing behind the center neural architecture
function drawAmbientAura(ctx, w, h, pNN, cycleT) {
  if (pNN <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = pNN;
  const driftX = Math.sin(cycleT * 0.45) * 18;
  const driftY = Math.cos(cycleT * 0.38) * 10;

  const g1 = ctx.createRadialGradient(w * 0.48 + driftX, h * 0.44 + driftY, 10, w * 0.48 + driftX, h * 0.44 + driftY, w * 0.28);
  g1.addColorStop(0, 'rgba(168, 216, 255, 0.22)');
  g1.addColorStop(0.5, 'rgba(199, 210, 254, 0.10)');
  g1.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(w * 0.84 - driftX * 0.5, h * 0.48, 8, w * 0.84 - driftX * 0.5, h * 0.48, w * 0.16);
  g2.addColorStop(0, 'rgba(186, 230, 253, 0.18)');
  g2.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// Render ONE optical stage using 100% REAL encoder PCA textures + pure GPU optical color-grading (ZERO fake polka dots!)
function paintRealStageFace(ctx, projectUV, pcaImgs, tapRank, stageIdx, quad) {
  // Select progressively deeper real PCA map across stages (-1=B12, 0=B24, 1=B36, 2..4=B48 or tapRank in Finale!)
  const imgIdx = stageIdx < 0 ? 0 : (tapRank > 0 ? tapRank : Math.min(3, stageIdx + 1));
  const img = pcaImgs[imgIdx] || pcaImgs[0];
  if (!img || !img.complete || !img.naturalWidth) return;

  const filters = {
    '-1': 'none',
    0: 'saturate(0.82) contrast(1.10) hue-rotate(28deg)',
    1: 'saturate(0.56) contrast(1.12) brightness(1.06) hue-rotate(-24deg)',
    2: 'saturate(0.34) contrast(1.24) brightness(1.03)',
    3: 'grayscale(0.86) contrast(1.34) brightness(1.08)',
    4: 'grayscale(0.56) contrast(1.20) brightness(1.06)'
  };

  ctx.save();
  ctx.filter = filters[String(stageIdx)] || 'none';
  const strips = 20;
  for (let s = 0; s < strips; s++) {
    const u0 = s / strips;
    const u1 = (s + 1) / strips;
    const pT0 = projectUV(u0, 0), pB0 = projectUV(u0, 1);
    const pT1 = projectUV(u1, 0), pB1 = projectUV(u1, 1);
    const dx0 = Math.round(pT0.x);
    const dx1 = Math.round(pT1.x);
    const dw = Math.max(1, dx1 - dx0);
    const dy = (pT0.y + pT1.y) * 0.5;
    const dh = ((pB0.y + pB1.y) * 0.5) - dy;
    ctx.drawImage(img, u0 * img.naturalWidth, 0, img.naturalWidth / strips, img.naturalHeight, dx0, dy, dw, dh);
  }
  ctx.filter = 'none';

  // Pure luminous Apple-Blue optical glaze progressing clearly across stages (preserves 100% real PCA contours!)
  const minY = Math.min(quad.tl.y, quad.tr.y) - 6;
  const maxY = Math.max(quad.bl.y, quad.br.y) + 6;
  const boxW = (quad.br.x - quad.tl.x) + 16;
  const boxH = maxY - minY;
  if (stageIdx === 0) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
    ctx.fillRect(quad.tl.x - 8, minY, boxW, boxH);
  } else if (stageIdx === 1) {
    ctx.fillStyle = 'rgba(241, 245, 249, 0.16)';
    ctx.fillRect(quad.tl.x - 8, minY, boxW, boxH);
  } else if (stageIdx === 2) {
    ctx.fillStyle = 'rgba(0, 113, 227, 0.20)';
    ctx.fillRect(quad.tl.x - 8, minY, boxW, boxH);
  } else if (stageIdx === 3) {
    const glz = ctx.createLinearGradient(quad.tl.x, quad.tl.y, quad.br.x, quad.br.y);
    glz.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    glz.addColorStop(1, 'rgba(0, 113, 227, 0.36)');
    ctx.fillStyle = glz;
    ctx.fillRect(quad.tl.x - 8, minY, boxW, boxH);
  } else if (stageIdx >= 4) {
    const glz = ctx.createLinearGradient(quad.tl.x, quad.tl.y, quad.br.x, quad.br.y);
    const depthTint = [0.22, 0.26, 0.32, 0.28][tapRank] || 0.26;
    glz.addColorStop(0, `rgba(125, 211, 252, ${(depthTint * 0.85).toFixed(2)})`);
    glz.addColorStop(1, `rgba(0, 113, 227, ${depthTint.toFixed(2)})`);
    ctx.fillStyle = glz;
    ctx.fillRect(quad.tl.x - 8, minY, boxW, boxH);
  }

  // Tactile VisionOS diagonal glass sheen
  const sheen = ctx.createLinearGradient(quad.tl.x, quad.tl.y, quad.br.x, quad.br.y);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(15, 23, 42, 0.06)');
  ctx.fillStyle = sheen;
  ctx.fillRect(quad.tl.x - 8, minY, boxW, boxH);
  ctx.restore();
}

// Draw the Right-Side 3D Glass Card displaying 100% REAL PCA maps with silky laser scanline refresh!
function drawRealOpticalCard(ctx, projectUV, pcaImgs, tapRank, curStage, prevStage, sweepP, opts = {}) {
  const isSweeping = sweepP > 0.01 && sweepP < 0.99 && curStage !== prevStage;
  const tl = projectUV(0, 0), tr = projectUV(1, 0), br = projectUV(1, 1), bl = projectUV(0, 1);
  const quad = { tl, tr, br, bl };

  ctx.save();
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;

  // Soft elevated ambient ground shadow
  if (opts.shadow) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bl.x + 5, bl.y + 13); ctx.lineTo(br.x + 9, br.y + 15);
    ctx.lineTo(br.x - 3, br.y + 23); ctx.lineTo(bl.x - 2, bl.y + 21);
    ctx.closePath();
    ctx.fillStyle = isSweeping ? 'rgba(0, 113, 227, 0.14)' : 'rgba(15, 23, 42, 0.08)';
    ctx.filter = 'blur(7px)';
    ctx.fill();
    ctx.restore();
  }

  // Clip cleanly to the 3D card quad and paint previous/new real PCA stage separated by laser veil!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y);
  ctx.closePath();
  ctx.fillStyle = '#f6f8fb';
  ctx.fill();
  ctx.clip();

  if (isSweeping) {
    const slL = projectUV(0, sweepP), slR = projectUV(1, sweepP);
    // Bottom half: previous real stage
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(slL.x - 4, slL.y); ctx.lineTo(slR.x + 4, slR.y);
    ctx.lineTo(br.x + 4, br.y + 4); ctx.lineTo(bl.x - 4, bl.y + 4);
    ctx.closePath(); ctx.clip();
    paintRealStageFace(ctx, projectUV, pcaImgs, tapRank, prevStage, quad);
    ctx.restore();

    // Top half: freshly refreshed real stage
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl.x - 4, tl.y - 4); ctx.lineTo(tr.x + 4, tr.y - 4);
    ctx.lineTo(slR.x + 4, slR.y); ctx.lineTo(slL.x - 4, slL.y);
    ctx.closePath(); ctx.clip();
    paintRealStageFace(ctx, projectUV, pcaImgs, tapRank, curStage, quad);
    ctx.restore();

    // Silky luminous optical refresh scanline
    const slTopL = projectUV(0, Math.max(0, sweepP - 0.16));
    const slTopR = projectUV(1, Math.max(0, sweepP - 0.16));
    const sg = ctx.createLinearGradient(slTopL.x, slTopL.y, slL.x, slL.y);
    sg.addColorStop(0, 'rgba(0, 113, 227, 0)');
    sg.addColorStop(1, 'rgba(0, 113, 227, 0.24)');
    ctx.beginPath();
    ctx.moveTo(slTopL.x, slTopL.y); ctx.lineTo(slTopR.x, slTopR.y);
    ctx.lineTo(slR.x, slR.y); ctx.lineTo(slL.x, slL.y);
    ctx.closePath(); ctx.fillStyle = sg; ctx.fill();

    ctx.beginPath(); ctx.moveTo(slL.x, slL.y); ctx.lineTo(slR.x, slR.y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(0, 113, 227, 0.85)'; ctx.lineWidth = 0.8; ctx.stroke();
  } else {
    paintRealStageFace(ctx, projectUV, pcaImgs, tapRank, curStage, quad);
  }
  ctx.restore();

  // Whisper-thin precision glass edge
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y);
  ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y);
  ctx.closePath();
  ctx.strokeStyle = isSweeping ? 'rgba(0, 113, 227, 0.72)' : (curStage >= 3 ? 'rgba(0, 113, 227, 0.42)' : 'rgba(15, 23, 42, 0.15)');
  ctx.lineWidth = opts.lineWidth || (isSweeping ? 1.5 : 1.15);
  ctx.stroke();

  ctx.restore();
  return quad;
}

// ============================================================================
// ACT 0: OFFICIAL FULL ARCHITECTURE DIAGRAM + LIVE INPUT ENTRY + CAMERA ZOOM!
// Displays each foundation encoder's authentic official paper architecture
// (V-JEPA 2.1, DINOv2, I-JEPA, OpenCLIP, InternVideo2, VideoMAEv2, X-CLIP),
// feeds the real HD input frame into the official stem, highlights the exact
// frozen N× Transformer Blocks box Punctum taps, and smoothly camera-zooms
// straight into that block box to seamlessly reveal the 48/40/24 3D crystal deck!
// ============================================================================
const OFFICIAL_ARCH = {
  vjepa: {
    subtitle: 'Joint-Embedding Predictive Video Pretraining (Meta AI)',
    inputLabel: '64f Video',
    inputPos: [0.076, 0.535],
    nodes: {
      stem:   { x: 0.232, y: 0.345, w: 152, h: 68, title: 'Masked Tubelet', sub: '2×16×16 · 3D RoPE', role: 'stem' },
      hero:   { x: 0.482, y: 0.345, w: 248, h: 110, title: 'Context Encoder', sub: '48× ViT-G Blocks', role: 'hero', nBars: 16 },
      pred:   { x: 0.728, y: 0.345, w: 152, h: 68, title: 'Predictor', sub: '12× Transformer', role: 'ghost' },
      tStem:  { x: 0.232, y: 0.725, w: 152, h: 68, title: 'Full Tubelet', sub: 'Unmasked · 3D RoPE', role: 'ghost' },
      target: { x: 0.482, y: 0.725, w: 248, h: 72, title: 'EMA Target Encoder', sub: '48× ViT-G · Stop-Grad', role: 'ghost' },
      loss:   { x: 0.908, y: 0.535, w: 136, h: 66, title: 'L₁ Latent Loss', sub: 'Pretraining only', role: 'ghost' }
    },
    edges: [
      { from: 'input', to: 'stem', active: true, rail: 'split' },
      { from: 'stem', to: 'hero', active: true },
      { from: 'hero', to: 'pred', ghost: true },
      { from: 'input', to: 'tStem', ghost: true, rail: 'split' },
      { from: 'tStem', to: 'target', ghost: true },
      { from: 'pred', to: 'loss', ghost: true, rail: 'merge' },
      { from: 'target', to: 'loss', ghost: true, rail: 'merge' },
      { from: 'hero', to: 'target', ghost: true, vertical: true, label: 'EMA' }
    ]
  },
  dinov2: {
    subtitle: 'Self-Distillation with Register Tokens (Meta AI)',
    inputLabel: 'Image Frame',
    inputPos: [0.076, 0.535],
    nodes: {
      stem:    { x: 0.232, y: 0.345, w: 154, h: 68, title: 'Masked / Local', sub: '14px · [CLS]+4Reg', role: 'stem' },
      hero:    { x: 0.482, y: 0.345, w: 248, h: 110, title: 'Student Backbone', sub: '40× ViT-g · SwiGLU', role: 'hero', nBars: 14 },
      heads:   { x: 0.728, y: 0.345, w: 154, h: 68, title: 'Student Heads', sub: 'DINO + iBOT', role: 'ghost' },
      tStem:   { x: 0.232, y: 0.725, w: 154, h: 68, title: 'Global Crops', sub: 'Unmasked 14px', role: 'ghost' },
      teacher: { x: 0.482, y: 0.725, w: 248, h: 72, title: 'EMA Teacher', sub: '40× ViT-g · Stop-Grad', role: 'ghost' },
      tHeads:  { x: 0.728, y: 0.725, w: 154, h: 68, title: 'Teacher Heads', sub: 'Sinkhorn-Knopp', role: 'ghost' },
      loss:    { x: 0.908, y: 0.535, w: 136, h: 66, title: 'Self-Distill', sub: 'Cross-Entropy', role: 'ghost' }
    },
    edges: [
      { from: 'input', to: 'stem', active: true, rail: 'split' },
      { from: 'stem', to: 'hero', active: true },
      { from: 'hero', to: 'heads', ghost: true },
      { from: 'input', to: 'tStem', ghost: true, rail: 'split' },
      { from: 'tStem', to: 'teacher', ghost: true },
      { from: 'teacher', to: 'tHeads', ghost: true },
      { from: 'heads', to: 'loss', ghost: true, rail: 'merge' },
      { from: 'tHeads', to: 'loss', ghost: true, rail: 'merge' },
      { from: 'hero', to: 'teacher', ghost: true, vertical: true, label: 'EMA' }
    ]
  },
  ijepa: {
    subtitle: 'Masked Image Latent Prediction without [CLS] (Meta AI)',
    inputLabel: 'Image Frame',
    inputPos: [0.076, 0.535],
    nodes: {
      stem:   { x: 0.232, y: 0.345, w: 154, h: 68, title: 'Context Patches', sub: '16×16 · No [CLS]', role: 'stem' },
      hero:   { x: 0.482, y: 0.345, w: 248, h: 110, title: 'Context Encoder', sub: '40× ViT-g Blocks', role: 'hero', nBars: 14 },
      pred:   { x: 0.728, y: 0.345, w: 154, h: 68, title: 'Narrow Predictor', sub: '+ Mask Tokens', role: 'ghost' },
      tStem:  { x: 0.232, y: 0.725, w: 154, h: 68, title: 'Full Patches', sub: '16×16 + 2D PE', role: 'ghost' },
      target: { x: 0.482, y: 0.725, w: 248, h: 72, title: 'Target Encoder', sub: '40× ViT-g · EMA', role: 'ghost' },
      loss:   { x: 0.908, y: 0.535, w: 136, h: 66, title: 'L₂ Target Loss', sub: 'Latent space', role: 'ghost' }
    },
    edges: [
      { from: 'input', to: 'stem', active: true, rail: 'split' },
      { from: 'stem', to: 'hero', active: true },
      { from: 'hero', to: 'pred', ghost: true },
      { from: 'input', to: 'tStem', ghost: true, rail: 'split' },
      { from: 'tStem', to: 'target', ghost: true },
      { from: 'pred', to: 'loss', ghost: true, rail: 'merge' },
      { from: 'target', to: 'loss', ghost: true, rail: 'merge' },
      { from: 'hero', to: 'target', ghost: true, vertical: true, label: 'EMA' }
    ]
  },
  openclip: {
    subtitle: 'Dual-Tower Vision–Language Contrastive Pretraining (ViT-g/14)',
    inputLabel: 'Image Frame',
    inputPos: [0.095, 0.345],
    nodes: {
      stem:   { x: 0.262, y: 0.345, w: 152, h: 68, title: '14×14 + [CLS]', sub: 'Vision Patches', role: 'stem' },
      hero:   { x: 0.520, y: 0.345, w: 252, h: 110, title: 'Vision Tower', sub: '40× ViT-g Blocks', role: 'hero', nBars: 14 },
      textIn: { x: 0.215, y: 0.725, w: 186, h: 64, title: '"a corgi on beach..."', sub: 'BPE Text Tokens', role: 'ghost' },
      textTw: { x: 0.520, y: 0.725, w: 252, h: 72, title: 'Text Tower', sub: '24× Causal Transformer', role: 'ghost' },
      matrix: { x: 0.835, y: 0.535, w: 166, h: 110, title: 'Contrastive I · Tᵀ', sub: 'Cosine Matrix', role: 'ghost', matrix: true }
    },
    edges: [
      { from: 'input', to: 'stem', active: true },
      { from: 'stem', to: 'hero', active: true },
      { from: 'textIn', to: 'textTw', ghost: true },
      { from: 'hero', to: 'matrix', ghost: true, rail: 'merge' },
      { from: 'textTw', to: 'matrix', ghost: true, rail: 'merge' }
    ]
  },
  internvideo2: {
    subtitle: 'Stage-2 Video–Audio–Text Alignment Foundation Model (OpenGVLab)',
    inputLabel: '4f Video',
    inputPos: [0.074, 0.345],
    nodes: {
      stem:   { x: 0.228, y: 0.345, w: 150, h: 68, title: '4f · 1×14×14', sub: 'Joint Video Stem', role: 'stem' },
      hero:   { x: 0.476, y: 0.345, w: 248, h: 110, title: 'Video Encoder', sub: '40× Joint ViT-g', role: 'hero', nBars: 14 },
      vPool:  { x: 0.724, y: 0.345, w: 158, h: 68, title: 'Attn Pool + Proj', sub: 'Visual Align Branch', role: 'ghost' },
      mIn:    { x: 0.228, y: 0.725, w: 150, h: 66, title: 'Text & Audio', sub: 'Caption · Mel Spec', role: 'ghost' },
      modal:  { x: 0.476, y: 0.725, w: 248, h: 72, title: 'BERT & BEATs', sub: 'Cross-Modal Encoders', role: 'ghost' },
      mProj:  { x: 0.724, y: 0.725, w: 158, h: 68, title: 'Cross-Modal Proj', sub: 'Shared Embedding', role: 'ghost' },
      align:  { x: 0.908, y: 0.535, w: 140, h: 68, title: 'VTC / VTM / VTG', sub: 'Stage 2 Losses', role: 'ghost' }
    },
    edges: [
      { from: 'input', to: 'stem', active: true },
      { from: 'stem', to: 'hero', active: true },
      { from: 'hero', to: 'vPool', ghost: true },
      { from: 'mIn', to: 'modal', ghost: true },
      { from: 'modal', to: 'mProj', ghost: true },
      { from: 'vPool', to: 'align', ghost: true, rail: 'merge' },
      { from: 'mProj', to: 'align', ghost: true, rail: 'merge' }
    ]
  },
  videomaev2: {
    subtitle: 'Asymmetric Dual-Masking Video Autoencoder (90% Enc · 50% Dec)',
    inputLabel: '16f Video',
    inputPos: [0.080, 0.52],
    nodes: {
      stem:  { x: 0.236, y: 0.52, w: 150, h: 74, title: '2×14×14 Mask', sub: '90% Tube-Mask', role: 'stem' },
      hero:  { x: 0.480, y: 0.52, w: 252, h: 116, title: 'ViT-g Encoder', sub: '40× Joint · Sin PE', role: 'hero', nBars: 14 },
      dec:   { x: 0.722, y: 0.52, w: 160, h: 74, title: 'Shallow Decoder', sub: '4× · 50% Dec Mask', role: 'ghost' },
      recon: { x: 0.902, y: 0.52, w: 138, h: 70, title: 'Pixel Recon', sub: 'MSE Loss', role: 'ghost' }
    },
    edges: [
      { from: 'input', to: 'stem', active: true },
      { from: 'stem', to: 'hero', active: true },
      { from: 'hero', to: 'dec', ghost: true },
      { from: 'dec', to: 'recon', ghost: true }
    ]
  },
  xclip: {
    subtitle: 'Cross-Frame Communication & Video-Specific Prompting (Microsoft)',
    inputLabel: '8f Video',
    inputPos: [0.074, 0.345],
    nodes: {
      stem:   { x: 0.222, y: 0.345, w: 144, h: 68, title: '8f Patches', sub: '+ Msg Token Mₜ', role: 'stem' },
      hero:   { x: 0.466, y: 0.345, w: 244, h: 110, title: 'Cross-Frame ViT', sub: '24× ViT-L · Mₜ', role: 'hero', nBars: 10 },
      integ:  { x: 0.714, y: 0.345, w: 160, h: 68, title: 'MIT Integrator', sub: 'Multi-Frame Trans.', role: 'ghost' },
      textTw: { x: 0.466, y: 0.725, w: 216, h: 70, title: 'Text Encoder', sub: 'CLIP Text Tower', role: 'ghost' },
      prompt: { x: 0.714, y: 0.725, w: 160, h: 68, title: 'Video Prompt Gen', sub: 'Cross-Attn Prompt', role: 'ghost' },
      sim:    { x: 0.904, y: 0.535, w: 136, h: 66, title: 'Cosine Sim', sub: 'Video ↔ Text', role: 'ghost' }
    },
    edges: [
      { from: 'input', to: 'stem', active: true },
      { from: 'stem', to: 'hero', active: true },
      { from: 'hero', to: 'integ', ghost: true },
      { from: 'textTw', to: 'prompt', ghost: true },
      { from: 'integ', to: 'prompt', ghost: true, vertical: true, label: 'Prompt' },
      { from: 'integ', to: 'sim', ghost: true, rail: 'merge' },
      { from: 'prompt', to: 'sim', ghost: true, rail: 'merge' }
    ]
  }
};

function drawOfficialArchitecture(ctx, w, h, enc, meta, inputImg, cycleT, pFadeEnd) {
  if (cycleT > 3.45) return;
  const spec = OFFICIAL_ARCH[enc.id];
  if (!spec) return;

  const pIn = easeOutCubic(cycleT / 0.42);
  const pFlow = easeInOutCubic((cycleT - 0.38) / 1.48); // Input glides into Stem -> enters N× Blocks Hero box!
  const pZoom = easeInOutCubic((cycleT - 2.00) / 1.38); // Smooth Apple-Keynote Camera Zoom onto Hero N× Blocks!
  const ghostAlpha = pIn * (1 - easeOutCubic(clamp01(pZoom * 1.65)));
  const heroAlpha = pIn * (1 - easeInOutCubic(clamp01((pZoom - 0.50) / 0.50)));
  if (heroAlpha <= 0.01) return;

  // Responsive box & typography scale so enlarged labels stay crisp & never clip across 900..1440px widths
  const sc = Math.min(1.04, Math.max(0.82, w / 1160));
  const fsc = Math.min(1.0, sc);
  const resolved = {};
  Object.entries(spec.nodes).forEach(([k, n]) => {
    resolved[k] = {
      ...n,
      cx: w * n.x,
      cy: h * n.y,
      bw: n.w * sc,
      bh: n.h * sc
    };
  });
  const inpCx = w * spec.inputPos[0];
  const inpCy = h * spec.inputPos[1];
  const inpSz = 74 * sc;
  resolved.input = { cx: inpCx, cy: inpCy, bw: inpSz, bh: inpSz };
  const hero = resolved.hero;

  ctx.save();
  ctx.globalAlpha = pFadeEnd;

  // Whisper-soft glacial aura right behind the official Hero N× Blocks box
  const auraR = (145 + pZoom * 115) * sc;
  const ag = ctx.createRadialGradient(hero.cx, hero.cy, 8, hero.cx, hero.cy, auraR);
  ag.addColorStop(0, `rgba(168, 216, 255, ${(0.22 * heroAlpha).toFixed(2)})`);
  ag.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = ag;
  ctx.fillRect(0, 0, w, h);

  // Top Editorial Title & Bottom Legend (fade cleanly away as camera zooms into the N× Blocks!)
  if (ghostAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = ghostAlpha * pFadeEnd;
    const titleStr = `${enc.name} Official Architecture`;
    const subStr = `  ·  ${spec.subtitle}`;
    const titleFont = `600 ${(14 * fsc).toFixed(1)}px "Inter", sans-serif`;
    const subFont = `500 ${(11.5 * fsc).toFixed(1)}px "JetBrains Mono", monospace`;
    ctx.font = titleFont;
    const tw = ctx.measureText(titleStr).width;
    ctx.font = subFont;
    const sw = ctx.measureText(subStr).width;
    const hx = w * 0.5 - (tw + sw) * 0.5;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1d1d1f';
    ctx.font = titleFont;
    ctx.fillText(titleStr, hx, 28);
    ctx.fillStyle = '#86868b';
    ctx.font = subFont;
    ctx.fillText(subStr, hx + tw, 28);

    // Subtle 1-line bottom legend explaining solid blue (Punctum zooms here) vs dashed pretraining branches
    const legY = h - 18;
    ctx.font = `500 ${(11 * fsc).toFixed(1)}px "Inter", sans-serif`;
    const l1 = 'Frozen backbone (Punctum zooms & taps here)';
    const l2 = 'Pretraining-only branch (unused at inference)';
    const l1w = ctx.measureText(l1).width;
    const l2w = ctx.measureText(l2).width;
    const lx = w * 0.5 - (18 + l1w + 30 + 18 + l2w) * 0.5;
    ctx.beginPath(); ctx.roundRect(lx, legY - 8.5, 12, 9, 2.5);
    ctx.fillStyle = '#eff6ff'; ctx.fill();
    ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.fillText(l1, lx + 18, legY);

    const lx2 = lx + 18 + l1w + 30;
    ctx.beginPath(); ctx.roundRect(lx2, legY - 8.5, 12, 9, 2.5);
    ctx.fillStyle = '#f8fafc'; ctx.fill();
    ctx.setLineDash([2.5, 2]); ctx.strokeStyle = 'rgba(148, 163, 184, 0.72)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#94a3b8'; ctx.fillText(l2, lx2 + 18, legY);
    ctx.restore();
  }

  // Apply Camera Zoom Transform anchored directly on the Hero N× Transformer Blocks box!
  const zoomScale = lerp(1.0, 2.55, pZoom);
  const targetCenterX = lerp(hero.cx, w * 0.48, pZoom);
  const targetCenterY = lerp(hero.cy, h * 0.55, pZoom);
  ctx.save();
  ctx.translate(targetCenterX, targetCenterY);
  ctx.scale(zoomScale, zoomScale);
  ctx.translate(-hero.cx, -hero.cy);

  // Compute 100% mirror-symmetrical shared vertical split & merge rails (ZERO staggered crooked Z-bends!)
  const splitRailX = (resolved.input.cx + resolved.input.bw * 0.5 + resolved.stem.cx - resolved.stem.bw * 0.5) * 0.5;
  const mergeEdges = spec.edges.filter((e) => e.rail === 'merge');
  let mergeRailX = 0;
  if (mergeEdges.length) {
    const maxSrcRight = Math.max(...mergeEdges.map((e) => resolved[e.from].cx + resolved[e.from].bw * 0.5));
    const dstLeft = resolved[mergeEdges[0].to].cx - resolved[mergeEdges[0].to].bw * 0.5;
    mergeRailX = (maxSrcRight + dstLeft) * 0.5;
  }

  // 1. Symmetrical Orthogonal Wires connecting Official Architecture modules (100% aligned top & bottom!)
  spec.edges.forEach((e) => {
    const a = resolved[e.from], b = resolved[e.to];
    if (!a || !b) return;
    const edgeAlpha = ghostAlpha;
    if (edgeAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = edgeAlpha * pFadeEnd;
    ctx.strokeStyle = e.active
      ? (pFlow > 0.15 ? 'rgba(0, 113, 227, 0.55)' : 'rgba(15, 23, 42, 0.22)')
      : 'rgba(148, 163, 184, 0.42)';
    ctx.lineWidth = e.active ? 1.25 : 0.95;
    if (e.ghost) ctx.setLineDash([4, 3.5]);

    ctx.beginPath();
    if (e.vertical) {
      const y0 = a.cy + a.bh * 0.5;
      const y1 = b.cy - b.bh * 0.5;
      ctx.moveTo(a.cx, y0);
      ctx.lineTo(b.cx, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(b.cx - 3.5, y1 - 5.5); ctx.lineTo(b.cx, y1); ctx.lineTo(b.cx + 3.5, y1 - 5.5);
      ctx.stroke();
      if (e.label) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = `500 ${(10 * fsc).toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'left';
        ctx.fillText(e.label, a.cx + 7, (y0 + y1) * 0.5 + 3.5);
      }
    } else if (e.rail === 'split' || e.rail === 'merge') {
      const x0 = a.cx + a.bw * 0.5;
      const y0 = a.cy;
      const x1 = b.cx - b.bw * 0.5;
      const y1 = b.cy;
      const rx = e.rail === 'split' ? splitRailX : mergeRailX;
      ctx.moveTo(x0, y0);
      ctx.lineTo(rx, y0);
      ctx.lineTo(rx, y1);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x1 - 5.5, y1 - 3.3); ctx.lineTo(x1, y1); ctx.lineTo(x1 - 5.5, y1 + 3.3);
      ctx.stroke();
    } else {
      const x0 = a.cx + a.bw * 0.5;
      const y0 = a.cy;
      const x1 = b.cx - b.bw * 0.5;
      const y1 = b.cy;
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x1 - 5.5, y1 - 3.3); ctx.lineTo(x1, y1); ctx.lineTo(x1 - 5.5, y1 + 3.3);
      ctx.stroke();
    }
    ctx.restore();
  });

  // 2. Render Official Architecture Cards (Ghost pretraining branches -> Stem -> Hero N× Blocks!)
  Object.entries(resolved).forEach(([key, n]) => {
    if (key === 'input') return;
    const isHero = n.role === 'hero';
    const isStem = n.role === 'stem';
    const cardAlpha = isHero ? heroAlpha : ghostAlpha;
    if (cardAlpha <= 0.01) return;

    const stemLit = isStem && pFlow > 0.25 && pFlow < 0.78;
    const heroLit = isHero && (pFlow > 0.62 || pZoom > 0.02);

    ctx.save();
    ctx.globalAlpha = cardAlpha * pFadeEnd;

    // Soft studio shadow on active Stem & Hero cards
    if (isHero || isStem) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(n.cx - n.bw * 0.5 + 2, n.cy - n.bh * 0.5 + 8, n.bw - 4, n.bh - 2, 12);
      ctx.fillStyle = heroLit ? 'rgba(0, 113, 227, 0.12)' : 'rgba(15, 23, 42, 0.05)';
      ctx.filter = 'blur(8px)';
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.roundRect(n.cx - n.bw * 0.5, n.cy - n.bh * 0.5, n.bw, n.bh, 12);
    if (isHero) {
      const hg = ctx.createLinearGradient(n.cx - n.bw * 0.5, n.cy - n.bh * 0.5, n.cx + n.bw * 0.5, n.cy + n.bh * 0.5);
      hg.addColorStop(0, heroLit ? 'rgba(240, 248, 255, 0.98)' : 'rgba(255, 255, 255, 0.96)');
      hg.addColorStop(1, heroLit ? 'rgba(224, 241, 255, 0.94)' : 'rgba(244, 248, 254, 0.94)');
      ctx.fillStyle = hg;
    } else if (isStem) {
      ctx.fillStyle = stemLit ? 'rgba(238, 246, 255, 0.98)' : 'rgba(255, 255, 255, 0.95)';
    } else {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
    }
    ctx.fill();

    if (n.role === 'ghost') ctx.setLineDash([4, 3.5]);
    ctx.lineWidth = isHero ? (heroLit ? 1.7 : 1.4) : (stemLit ? 1.35 : 1.0);
    ctx.strokeStyle = isHero
      ? '#0071e3'
      : (stemLit ? '#0071e3' : (isStem ? 'rgba(15, 23, 42, 0.22)' : 'rgba(148, 163, 184, 0.48)'));
    ctx.stroke();
    ctx.setLineDash([]);

    if (isHero) {
      // Miniature translucent vertical Transformer block slivers inside the Hero box (foreshadowing the zoom into 48/40/24 squares!)
      const bars = n.nBars || 14;
      const barSpan = n.bw - 38;
      const barTop = n.cy + 7;
      const barH = n.bh * 0.32;
      for (let b = 0; b < bars; b++) {
        const bx = n.cx - barSpan * 0.5 + (b / (bars - 1)) * barSpan;
        const isQuartile = b === Math.round((bars - 1) * 0.25) || b === Math.round((bars - 1) * 0.5) || b === Math.round((bars - 1) * 0.75) || b === bars - 1;
        ctx.beginPath();
        ctx.roundRect(bx - 2.4, barTop, 4.8, barH, 1.6);
        ctx.fillStyle = isQuartile ? 'rgba(0, 113, 227, 0.62)' : 'rgba(0, 113, 227, 0.14)';
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1d1d1f';
      ctx.font = `600 ${(13.5 * fsc).toFixed(1)}px "Inter", sans-serif`;
      ctx.fillText(n.title, n.cx, n.cy - n.bh * 0.22);
      ctx.fillStyle = '#0071e3';
      ctx.font = `600 ${(10.8 * fsc).toFixed(1)}px "JetBrains Mono", monospace`;
      ctx.fillText(n.sub, n.cx, n.cy - n.bh * 0.03);

      // Quiet micro-tag above Hero box before zoom begins
      if (ghostAlpha > 0.05) {
        ctx.save();
        ctx.globalAlpha = ghostAlpha * pFadeEnd;
        ctx.fillStyle = '#0071e3';
        ctx.font = `600 ${(10.5 * fsc).toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.fillText('↓  Zoom into frozen blocks', n.cx, n.cy - n.bh * 0.5 - 11);
        ctx.restore();
      }
    } else if (n.matrix) {
      // Crisp 4×4 diagonal-lit cosine similarity matrix for OpenCLIP!
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b';
      ctx.font = `600 ${(11.5 * fsc).toFixed(1)}px "Inter", sans-serif`;
      ctx.fillText(n.title, n.cx, n.cy - n.bh * 0.29);
      const cell = 11.5 * sc, gap = 3 * sc, total = 4 * cell + 3 * gap;
      const mx0 = n.cx - total * 0.5, my0 = n.cy - 11 * sc;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = r === c ? 'rgba(0, 113, 227, 0.42)' : 'rgba(148, 163, 184, 0.16)';
          ctx.beginPath(); ctx.roundRect(mx0 + c * (cell + gap), my0 + r * (cell + gap), cell, cell, 2.2); ctx.fill();
        }
      }
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = isStem ? (stemLit ? '#0071e3' : '#1d1d1f') : '#64748b';
      ctx.font = `${isStem ? '600' : '500'} ${((isStem ? 12 : 11.5) * fsc).toFixed(1)}px "Inter", sans-serif`;
      ctx.fillText(n.title, n.cx, n.cy - 4.5);
      ctx.fillStyle = isStem ? '#6e6e73' : '#94a3b8';
      ctx.font = `500 ${(10 * fsc).toFixed(1)}px "JetBrains Mono", monospace`;
      ctx.fillText(n.sub, n.cx, n.cy + 14.5);
    }
    ctx.restore();
  });

  // 3. Real HD Input Image Thumbnail on Left + Traveling Live Input Token gliding into Stem -> Hero N× Blocks!
  if (ghostAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = ghostAlpha * pFadeEnd;

    // Static clean HD Input thumbnail card on far left
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(inpCx - inpSz * 0.5, inpCy - inpSz * 0.5, inpSz, inpSz, 9);
    ctx.fillStyle = '#f1f5f9'; ctx.fill();
    if (inputImg && inputImg.complete && inputImg.naturalWidth) {
      ctx.save(); ctx.clip();
      ctx.drawImage(inputImg, inpCx - inpSz * 0.5, inpCy - inpSz * 0.5, inpSz, inpSz);
      ctx.restore();
    }
    ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1d1d1f';
    ctx.font = `600 ${(11.5 * fsc).toFixed(1)}px "Inter", sans-serif`;
    ctx.fillText(spec.inputLabel, inpCx, inpCy + inpSz * 0.5 + 19);

    // Live traveling mini HD frame gliding cleanly RIGHT ALONG the orthogonal rail from Input -> Stem -> Hero N× Blocks!
    if (pFlow > 0.01 && pFlow < 0.99) {
      const stem = resolved.stem;
      const hasSplit = Math.abs(inpCy - stem.cy) > 4;
      let tx, ty, tSz;
      if (pFlow < 0.46) {
        const u = pFlow / 0.46;
        if (hasSplit) {
          if (u < 0.25) {
            tx = lerp(inpCx + inpSz * 0.5, splitRailX, u / 0.25);
            ty = inpCy;
          } else if (u < 0.72) {
            tx = splitRailX;
            ty = lerp(inpCy, stem.cy, (u - 0.25) / 0.47);
          } else {
            tx = lerp(splitRailX, stem.cx, (u - 0.72) / 0.28);
            ty = stem.cy;
          }
        } else {
          tx = lerp(inpCx + inpSz * 0.5, stem.cx, u);
          ty = stem.cy;
        }
        tSz = lerp(inpSz * 0.52, 24 * sc, u);
      } else {
        const u = (pFlow - 0.46) / 0.54;
        tx = lerp(stem.cx, hero.cx - hero.bw * 0.34, u);
        ty = hero.cy;
        tSz = lerp(24 * sc, 20 * sc, u);
      }
      ctx.save();
      ctx.beginPath(); ctx.roundRect(tx - tSz * 0.5, ty - tSz * 0.5, tSz, tSz, 4);
      if (inputImg && inputImg.complete && inputImg.naturalWidth) {
        ctx.save(); ctx.clip();
        ctx.drawImage(inputImg, tx - tSz * 0.5, ty - tSz * 0.5, tSz, tSz);
        ctx.restore();
      }
      ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.restore(); // end Camera Zoom transform
  ctx.restore(); // end pFadeEnd
}

function initEncoderStudio() {
  const dock = document.getElementById('encoderDock');
  const indicator = document.getElementById('dockIndicator');
  const canvas = document.getElementById('encoderMorphCanvas');
  if (!dock || !canvas) return;
  const ctx = canvas.getContext('2d');

  // Real HD input video frame + all 7 encoders' real PCA feature maps!
  const inputImg = new Image();
  inputImg.src = 'assets/depth/depth-input-1.png';

  const pcaCache = {};
  ENCODERS.forEach((enc) => {
    if (enc.id === 'vjepa') {
      const b12 = new Image(); b12.src = 'assets/depth/depth-early-1.png';
      const b24 = new Image(); b24.src = 'assets/depth/depth-b24-1.jpg';
      const b36 = new Image(); b36.src = 'assets/depth/depth-b36-1.jpg';
      const b48 = new Image(); b48.src = 'assets/depth/depth-late-1.png';
      pcaCache[enc.id] = [b12, b24, b36, b48];
    } else {
      const e = new Image(); e.src = enc.pcaEarly;
      const l = new Image(); l.src = enc.pcaLate;
      pcaCache[enc.id] = [e, e, l, l];
    }
  });

  const encName = document.getElementById('encName');
  const encModality = document.getElementById('encModality');
  const encSpecLine = document.getElementById('encSpecLine');
  const encBaseVal = document.getElementById('encBaseVal');
  const encOursVal = document.getElementById('encOursVal');
  const encDeltaPill = document.getElementById('encDeltaPill');
  const beatPill = document.getElementById('encBeatPill');
  const stageMeta = document.getElementById('encStageMeta');

  const N = ENCODERS.length;
  let activeIdx = 0;
  let cycleT = 0;
  let lastTs = performance.now();
  let cw = 1100, ch = 452, inView = true;

  // Interactive gentle 3D tilt matching Hero Snowboard!
  let tiltAngle = 0;
  let isDragging = false;
  let dragStartX = 0;

  let curWeights = [0.16, 0.26, 0.34, 0.24];
  let curBase = 73.33;
  let curPunctum = 95.79;

  function syncSize() {
    const rect = layoutSize(canvas);
    const dpr = canvasPixelRatio();
    cw = rect.width; ch = rect.height;
    if (cw < 40 || ch < 40) return;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(syncSize).observe(canvas);
  new IntersectionObserver((es) => { inView = es[0]?.isIntersecting ?? true; }, { rootMargin: '150px' }).observe(canvas);

  const tabs = [];
  ENCODERS.forEach((enc, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'enc-tab';
    btn.setAttribute('role', 'tab');
    btn.textContent = enc.name;
    btn.addEventListener('click', () => selectEncoder(idx, true));
    dock.appendChild(btn);
    tabs.push(btn);
  });

  function positionThumb() {
    const el = tabs[activeIdx];
    if (!el || !indicator) return;
    indicator.style.width = `${el.offsetWidth}px`;
    indicator.style.transform = `translateX(${el.offsetLeft - 4}px)`;
  }

  function selectEncoder(idx, reset = true) {
    activeIdx = ((idx % N) + N) % N;
    if (reset) cycleT = 0;
    const enc = ENCODERS[activeIdx];
    const meta = ENCODER_META[enc.id];

    tabs.forEach((b, i) => {
      b.classList.toggle('active', i === activeIdx);
      b.setAttribute('aria-selected', i === activeIdx ? 'true' : 'false');
    });
    positionThumb();

    encName.textContent = enc.name;
    encModality.textContent = `${enc.modality === 'VIDEO' ? 'Video' : 'Image'} · ${enc.spec.split('·')[0].trim()}`;
    encSpecLine.textContent = meta.anatomy;
    encBaseVal.textContent = `${enc.baseline.toFixed(2)}%`;
    encOursVal.textContent = `${enc.punctum.toFixed(2)}%`;
    encDeltaPill.textContent = `+${enc.delta.toFixed(2)} pp`;
    if (stageMeta) stageMeta.textContent = `${meta.shortTag} · Taps B${enc.tapped.join(', B')} → 1.4% STS`;
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (isDragging) {
      tiltAngle = Math.max(-1, Math.min(1, (e.clientX - dragStartX) / (140 * layoutScale())));
    } else {
      const rect = canvas.getBoundingClientRect();
      tiltAngle = (((e.clientX - rect.left) / rect.width) - 0.5) * 0.42;
    }
  });
  canvas.addEventListener('pointerup', () => { isDragging = false; });

  // Deterministic 1.4% STS ripple token coordinates on each lifted PCA plate
  const stsDotsUV = [
    [0.24, 0.28], [0.68, 0.24], [0.46, 0.52], [0.76, 0.68], [0.30, 0.74]
  ];

  // 5 architectural stages for the Punctum Residual Bottleneck Adapter exemplar (×4 independent copies for A₁–A₄)
  const STAGE_NAMES = [
    '1/5 · Bridge W_b',
    '2/5 · LayerNorm',
    '3/5 · Down (1408→32)',
    '4/5 · GELU',
    '5/5 · Up + Skip (+x)'
  ];

  function render(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (inView && cw > 40 && ch > 40) {
      cycleT += dt;
      if (cycleT >= CYCLE_LEN) {
        cycleT = 0;
        selectEncoder(activeIdx + 1, false);
      }

      const enc = ENCODERS[activeIdx];
      const meta = ENCODER_META[enc.id];
      const pcaImgs = pcaCache[enc.id];
      const ease = 1 - Math.exp(-8 * dt);
      curBase += (enc.baseline - curBase) * ease;
      curPunctum += (enc.punctum - curPunctum) * ease;
      for (let k = 0; k < 4; k++) curWeights[k] += (meta.weights[k] - curWeights[k]) * ease;

      const w = cw, h = ch;
      ctx.clearRect(0, 0, w, h);

      // -----------------------------------------------------------------------
      // TIMING PHASES (Seamless 3-Act Continuous Cinema · 15.4s total):
      //  Act 0 (0.00–3.20s): Official Full Architecture -> HD input enters Stem -> Camera Zoom into N× Frozen Blocks!
      //  Act 1 (3.20–6.45s): Full-count 48/40/24 3D Crystal Block Stack fans open -> Video passes through -> 4 depths lift!
      //  Act 2 (6.45–15.4s): 4 depths stack left -> Exemplar morphs through Straight-Line Adapter + Single-Pass ω -> Finale!
      // -----------------------------------------------------------------------
      const t = Math.max(0, cycleT - ACT0_DUR);
      const pAct1In = easeOutCubic((cycleT - (ACT0_DUR - 0.55)) / 0.65);
      const pFan = easeInOutCubic(t / 0.68);
      const travelStart = 0.58;
      const travelDur = 2.15;
      const pTravel = easeInOutCubic((t - travelStart) / travelDur);
      const pDeckFade = (t < 3.15 ? 1 : (1 - easeInOutCubic((t - 3.15) / 0.68))) * pAct1In;
      const pMorph = easeInOutCubic((t - 3.25) / 1.25);
      const pNN = easeOutCubic((t - 3.75) / 0.75);
      const pFinale = easeOutCubic((t - 8.30) / 0.75);
      const pFadeEnd = cycleT > CYCLE_LEN - 0.40 ? 1 - easeInOutCubic((cycleT - (CYCLE_LEN - 0.40)) / 0.40) : 1;

      if (beatPill) {
        if (cycleT < 2.00) beatPill.textContent = `1 · ${enc.name} official architecture`;
        else if (cycleT < ACT0_DUR + 0.15) beatPill.textContent = `2 · Zoom into ${enc.totalBlocks} frozen blocks`;
        else if (t < 3.15) beatPill.textContent = '3 · Pass through & pull 4 depths';
        else if (t < 4.65) beatPill.textContent = '4 · Stack 4 depths → Adapter';
        else if (t < 8.30) beatPill.textContent = '5 · Exemplar pass → Live feature refresh';
        else beatPill.textContent = '6 · 4 adapted depths → LOF-5';
      }

      // Render Act 0: Official Full Architecture -> Input Entry -> Camera Zoom into Frozen N× Blocks!
      drawOfficialArchitecture(ctx, w, h, enc, meta, inputImg, cycleT, pFadeEnd);

      ctx.save();
      ctx.globalAlpha = pFadeEnd;

      // Act 1 3D perspective camera parameters (2-point upright architectural perspective matching Hero Snowboard!)
      const rotYAct1 = (-0.22 - 0.24 * pFan) + tiltAngle * 0.14;
      const elevAct1 = 44 + 84 * pFan;
      const tiltAct1 = 0;

      const nLayers = meta.layersShown;
      const baseSize = Math.min(144, w * 0.132);
      const fanLeftX = Math.max(baseSize * 0.72 + 48, w * 0.165);
      const fanRightX = Math.min(w * 0.825, w - 140);
      const stepX = (fanRightX - fanLeftX) / (nLayers - 1);
      const stackedCenterX = w * 0.48;
      const stackedCenterY = h * 0.56;
      const stackSpanX = nLayers <= 24 ? 54 : (nLayers <= 40 ? 74 : 84);

      const slotGeom = (slot) => {
        const tNorm = slot / (nLayers - 1);
        const depthScale = Math.max(0.74, 1 - tNorm * 0.16 * pFan);
        const s = baseSize * depthScale;
        const stX = stackedCenterX - stackSpanX * 0.35 + tNorm * stackSpanX;
        const stY = stackedCenterY + 18 - tNorm * (stackSpanX * 0.55);
        const fnX = fanLeftX + slot * stepX;
        const fnY = h * 0.625 - tNorm * 58;
        return {
          cx: lerp(stX, fnX, pFan),
          cy: lerp(stY, fnY, pFan),
          size: s,
          depthScale
        };
      };

      const startSlot = -Math.max(1.6, nLayers * 0.10);
      const endSlot = (nLayers - 1) + Math.max(1.2, nLayers * 0.06);
      const travelSlot = lerp(startSlot, endSlot, pTravel);
      const videoAlpha = (pTravel < 0.93 ? 1 : clamp01(1 - (pTravel - 0.93) / 0.07)) * pDeckFade;

      // Act 2 Hero 3-Zone Composition + Bottom Global Context Weighting Bypass (ω):
      // LEFT: 4 Extracted Depths Stacked -> CENTER: 5-Stage Residual Adapter + Bottom Weight Bypass (ω) -> RIGHT: Live Refreshing Feature Card!
      const stackSize = Math.min(108, Math.max(88, w * 0.098));
      const leftX = w * 0.130;
      const nnLeft = w * 0.278;
      const nnRight = w * 0.698;
      const nnTop = 52;
      const nnBot = 266;
      const nnMidY = (nnTop + nnBot) * 0.5;
      const leftY = nnMidY + 10;
      const rightX = w * 0.864;
      const rightY = nnMidY + 6;
      const rotYAct2 = -0.32 + tiltAngle * 0.11;

      // =======================================================================
      // ACT 1 + TRANSITION OUT: FULL-COUNT TRANSLUCENT BACKBONE DECK (48 / 40 / 24 LAYERS!)
      // =======================================================================
      const inPureAct1 = pMorph <= 0.001;

      if (pDeckFade > 0.01) {
        const drawQueue = [];
        const deckDropY = (1 - pDeckFade) * 26;

        // ONE single continuous architectural ground shadow beneath the full 24/40/48-layer crystal spine (ultra-smooth 120fps!)
        {
          const g0 = slotGeom(0);
          const gN = slotGeom(nLayers - 1);
          const p0 = makePlateProjector(g0.cx, g0.cy + deckDropY, g0.size, g0.size, rotYAct1, elevAct1, tiltAct1, 1040);
          const pN = makePlateProjector(gN.cx, gN.cy + deckDropY, gN.size, gN.size, rotYAct1, elevAct1, tiltAct1, 1040);
          const bl0 = p0(0, 1), br0 = p0(1, 1), brN = pN(1, 1), blN = pN(0, 1);
          ctx.save();
          ctx.globalAlpha = 0.90 * pDeckFade * pFadeEnd;
          ctx.beginPath();
          ctx.moveTo(bl0.x + 4, bl0.y + 13);
          ctx.lineTo(br0.x + 6, br0.y + 15);
          ctx.lineTo(brN.x + 4, brN.y + 15);
          ctx.lineTo(blN.x + 2, blN.y + 13);
          ctx.closePath();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.065)';
          ctx.filter = 'blur(9px)';
          ctx.fill();
          ctx.restore();
        }

        // Traveling clean HD input frame gliding straight through the full 48/40/24-layer crystal stack
        if (videoAlpha > 0.02) {
          drawQueue.push({
            depthKey: travelSlot,
            draw: () => {
              const g = slotGeom(travelSlot);
              const vProj = makePlateProjector(g.cx, g.cy + deckDropY, g.size, g.size, rotYAct1, elevAct1, tiltAct1, 1040);
              const vQuad = draw3DGlassPlate(ctx, vProj, {
                img: inputImg,
                fill: '#f1f5f9',
                stroke: '#0071e3',
                lineWidth: 2.0,
                shadow: true,
                shadowDrop: 14,
                shadowColor: 'rgba(0, 113, 227, 0.16)',
                alpha: videoAlpha
              });
              if (pTravel < 0.18) {
                ctx.save();
                ctx.globalAlpha = (1 - pTravel / 0.18) * videoAlpha * pFadeEnd;
                ctx.fillStyle = '#0071e3';
                ctx.font = '600 11.5px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(enc.modality === 'VIDEO' ? 'Video frames' : 'Input frames', (vQuad.bl.x + vQuad.br.x) * 0.5, Math.max(vQuad.bl.y, vQuad.br.y) + 20);
                ctx.restore();
              }
            }
          });
        }

        // Full-count crystal-clear Transformer layers (48 for V-JEPA, 40 for DINOv2/I-JEPA/OpenCLIP/InternVideo2/VideoMAEv2, 24 for X-CLIP!)
        const waveW = Math.max(1.8, nLayers * 0.075);
        const isVideoEnc = enc.modality === 'VIDEO';
        for (let i = 0; i < nLayers; i++) {
          const tapRank = meta.taps.indexOf(i);
          const isTap = tapRank !== -1;

          drawQueue.push({
            depthKey: i,
            draw: () => {
              const g = slotGeom(i);
              const passDist = Math.abs(travelSlot - i);
              const passGlow = (pTravel > 0.01 && videoAlpha > 0.05) ? Math.max(0, 1 - passDist / waveW) : 0;

              if (!isTap) {
                const proj = makePlateProjector(g.cx, g.cy + deckDropY, g.size, g.size, rotYAct1, elevAct1, tiltAct1, 1040);
                const isInFrontOfVideo = videoAlpha > 0.05 && i < travelSlot;
                draw3DGlassPlate(ctx, proj, {
                  fill: passGlow > 0.10
                    ? `rgba(0, 113, 227, ${(0.04 + passGlow * 0.14).toFixed(2)})`
                    : isInFrontOfVideo
                      ? (isVideoEnc ? 'rgba(244, 249, 255, 0.14)' : 'rgba(248, 250, 252, 0.14)')
                      : (isVideoEnc ? 'rgba(240, 247, 255, 0.22)' : 'rgba(248, 249, 252, 0.22)'),
                  stroke: passGlow > 0.12
                    ? `rgba(0, 113, 227, ${(0.34 + passGlow * 0.52).toFixed(2)})`
                    : (isVideoEnc ? 'rgba(136, 170, 212, 0.48)' : 'rgba(162, 174, 190, 0.46)'),
                  lineWidth: passGlow > 0.12 ? 1.25 : 0.72,
                  shadow: false,
                  alpha: 0.96 * pDeckFade
                });
              } else {
                // Single continuous time-based easeOutCubic triggered the exact instant travelSlot reaches block i!
                // Eliminates deceleration stall & post-travel jump on the final block (Block 40 / 48 / 24).
                const hitFrac = clamp01((i - startSlot) / (endSlot - startSlot));
                const hitTime = travelStart + invEaseInOutCubic(hitFrac) * travelDur;
                const liftProg = easeOutCubic((t - hitTime) / 0.50);
                const liftAmt = liftProg * (78 * g.depthScale);

                // Recessed dashed slot left behind in the deck (fades smoothly with the deck!)
                if (liftAmt > 5) {
                  const slotProj = makePlateProjector(g.cx, g.cy + deckDropY, g.size, g.size, rotYAct1, elevAct1, tiltAct1, 1040);
                  const stl = slotProj(0, 0), str = slotProj(1, 0), sbr = slotProj(1, 1), sbl = slotProj(0, 1);
                  ctx.save();
                  ctx.globalAlpha = clamp01(liftAmt / 36) * 0.55 * pDeckFade * pFadeEnd;
                  ctx.strokeStyle = '#0071e3';
                  ctx.lineWidth = 1.1;
                  ctx.setLineDash([4, 4]);
                  ctx.beginPath();
                  ctx.moveTo(stl.x, stl.y); ctx.lineTo(str.x, str.y);
                  ctx.lineTo(sbr.x, sbr.y); ctx.lineTo(sbl.x, sbl.y);
                  ctx.closePath(); ctx.stroke();
                  ctx.setLineDash([]);
                  ctx.restore();
                }

                // Draw tapped plate inside z-sorted queue ONLY during pure Act 1 (once pMorph > 0, it renders cleanly above the fading deck!)
                if (inPureAct1) {
                  const cy = g.cy - liftAmt;
                  const pcaReveal = clamp01(liftProg * 1.45);
                  const proj = makePlateProjector(g.cx, cy, g.size, g.size, rotYAct1, elevAct1, tiltAct1, 1040);
                  const pcaImg = pcaImgs[tapRank];

                  if (pcaReveal < 0.08) {
                    draw3DGlassPlate(ctx, proj, {
                      fill: passGlow > 0.1 ? `rgba(0, 113, 227, ${(0.08 + passGlow * 0.18).toFixed(2)})` : 'rgba(232, 244, 255, 0.36)',
                      stroke: passGlow > 0.1 ? '#0071e3' : 'rgba(0, 113, 227, 0.48)',
                      lineWidth: passGlow > 0.1 ? 1.55 : 1.0,
                      shadow: false
                    });
                  } else {
                    const quad = draw3DGlassPlate(ctx, proj, {
                      img: pcaImg,
                      fill: '#eef6ff',
                      stroke: '#0071e3',
                      lineWidth: 1.95,
                      shadow: true,
                      shadowDrop: 14 + liftAmt * 0.45,
                      shadowColor: 'rgba(0, 113, 227, 0.14)',
                      alpha: 0.35 + pcaReveal * 0.65
                    });

                    // Ripple-wave 1.4% STS blue dots bloom as each PCA square lifts up!
                    if (liftProg > 0.30) {
                      const dotProg = clamp01((liftProg - 0.30) / 0.70);
                      stsDotsUV.forEach(([u, v], di) => {
                        const localP = clamp01(dotProg * 1.4 - di * 0.12);
                        if (localP <= 0.02) return;
                        const p = proj(u, v);
                        if (localP < 0.92) {
                          ctx.beginPath(); ctx.arc(p.x, p.y, 3 + localP * 14, 0, Math.PI * 2);
                          ctx.strokeStyle = `rgba(0, 113, 227, ${(1 - localP) * 0.62})`;
                          ctx.lineWidth = 1.3; ctx.stroke();
                        }
                        ctx.beginPath(); ctx.arc(p.x, p.y, 3.2 * easeOutCubic(localP), 0, Math.PI * 2);
                        ctx.fillStyle = '#0071e3'; ctx.fill();
                        ctx.lineWidth = 1.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
                      });
                    }

                    if (liftAmt > 18) {
                      const topMidX = (quad.tl.x + quad.tr.x) * 0.5;
                      const topMidY = Math.min(quad.tl.y, quad.tr.y) - 12;
                      ctx.save();
                      ctx.globalAlpha = clamp01((liftAmt - 18) / 26) * pFadeEnd;
                      ctx.textAlign = 'center';
                      ctx.fillStyle = '#1d1d1f';
                      ctx.font = '700 12px "JetBrains Mono", monospace';
                      ctx.fillText(`Block ${enc.tapped[tapRank]}`, topMidX, topMidY);
                      ctx.restore();
                    }
                  }
                }
              }
            }
          });
        }

        // Smooth zoom-in arrival of the 48/40/24-layer crystal block stack directly out of the Act 0 Hero box!
        ctx.save();
        if (pAct1In < 0.999) {
          const zSc = lerp(0.68, 1.0, pAct1In);
          ctx.translate(stackedCenterX, stackedCenterY);
          ctx.scale(zSc, zSc);
          ctx.translate(-stackedCenterX, -stackedCenterY);
        }
        drawQueue.sort((a, b) => b.depthKey - a.depthKey);
        drawQueue.forEach((item) => item.draw());
        ctx.restore();

        // Apple-Keynote Architectural Signature Footer (clean modality + full architecture spec, ZERO cryptic symbols!)
        ctx.save();
        ctx.globalAlpha = pDeckFade * pFadeEnd;
        const footCenterX = lerp(stackedCenterX, (fanLeftX + fanRightX) * 0.5, pFan);
        const footY = h - 20;
        const namePart = enc.name;
        const specPart = `  |  ${meta.footerSpec}`;
        ctx.font = '600 13.5px "Inter", sans-serif';
        const nameW = ctx.measureText(namePart).width;
        ctx.font = '500 11.5px "JetBrains Mono", monospace';
        const specW = ctx.measureText(specPart).width;
        const totalW = 14 + nameW + specW;
        const sx = footCenterX - totalW * 0.5;

        // Crisp modality dot (Apple Blue = Video Backbone, Slate = Image Backbone)
        ctx.beginPath(); ctx.arc(sx + 4, footY - 4.5, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = isVideoEnc ? '#0071e3' : '#64748b'; ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#1d1d1f';
        ctx.font = '600 13.5px "Inter", sans-serif';
        ctx.fillText(namePart, sx + 14, footY);

        ctx.fillStyle = '#6e6e73';
        ctx.font = '500 11.5px "JetBrains Mono", monospace';
        ctx.fillText(specPart, sx + 14 + nameW, footY);
        ctx.restore();
      }

      // Whisper-soft MorphMind glacial ambient aura in Act 2
      drawAmbientAura(ctx, w, h, pNN, cycleT);

      // =======================================================================
      // ACT 2: ULTRA-REFINED ARCHITECTURAL BEZIER NEURAL NETWORK (EXACT REAL TOPOLOGY, ZERO HEAVY BOXES!)
      // Exact Punctum Adapter equation: A_l' = x + Up(GELU(Down(LN(x)))), where x = W_b(A_l)
      //  - Col 0 (6) ==[Dense 6x6 Bezier: Bridge W_b]==> Col 1 (6 inside slim frosted LayerNorm sleeve)
      //  - Col 1 (6) ==[Dense 6->3 Funnel: Down r=32]==> Col 2 (3 sapphire) --[1:1 Parallel: GELU]--> Col 3 (3 gated)
      //  - Col 3 (3) ==[Dense 3->6 Funnel: Up 32->1408]==> Col 4 (6) --> (+) Residual Skip (+x from post-W_b!)
      //  - Bottom open-air Global Context Weighting (ω): μ -> shared W_b -> real mini 3->4 Bezier MLP -> w₁–w₄ -> × Σ wₗ Aₗ′
      // =======================================================================
      const stackOffsetX = 8.5;
      const stackOffsetY = -7.5;
      const lensMidY = nnMidY + 10;
      const conduitY = lensMidY;

      const archLeft = w * 0.246;
      const archRight = w * 0.732;
      const archSpan = archRight - archLeft;

      // Exact 5 neuron columns matching the real layer topology:
      // Col 0: Input (inDim) | Col 1: Post-W_b + LayerNorm (1408) | Col 2: Down (r=32) | Col 3: GELU (r=32) | Col 4: Up (1408)
      const colCounts = [6, 6, 3, 3, 6];
      const colSpanH = [118, 118, 48, 48, 118];
      const colXs = [
        archLeft + archSpan * 0.03, // Col 0: Input tokens
        archLeft + archSpan * 0.25, // Col 1: Bridge W_b output -> LayerNorm sleeve
        archLeft + archSpan * 0.48, // Col 2: Down-projected bottleneck (r=32)
        archLeft + archSpan * 0.61, // Col 3: Element-wise GELU activation (r=32)
        archLeft + archSpan * 0.84  // Col 4: Up-projected output (1408)
      ];
      const xPlus = archLeft + archSpan * 0.945;
      const xSkipStart = colXs[1] - 18; // Mathematically exact: taps right AFTER W_b and right BEFORE LayerNorm!

      const colNodes = colCounts.map((cnt, ci) => {
        const arr = [];
        const hh = colSpanH[ci];
        for (let i = 0; i < cnt; i++) {
          const frac = cnt === 1 ? 0.5 : i / (cnt - 1);
          arr.push({ x: colXs[ci], y: lensMidY - hh * 0.5 + frac * hh });
        }
        return arr;
      });

      // Exact stage centers for activation waves & scanline sync (0:W_b, 1:LN, 2:Down, 3:GELU, 4:Up+Skip)
      const stageCenters = [
        (colXs[0] + colXs[1]) * 0.5,
        colXs[1],
        (colXs[1] + colXs[2]) * 0.5,
        (colXs[2] + colXs[3]) * 0.5,
        (colXs[3] + colXs[4]) * 0.5
      ];

      // Deliberate, unhurried exemplar peel & 5-stage neural pass-through (~3.6s total)
      const peelP = easeInOutCubic((t - 4.62) / 0.50);
      const rawPass = clamp01((t - 5.10) / 3.05);
      const passE = lerp(rawPass, easeInOutCubic(rawPass), 0.30);
      const probeStartX = colXs[0] - 24;
      const probeEndX = xPlus + 14;
      const probeX = lerp(probeStartX, probeEndX, passE);
      const probeFadeOut = t > 8.15 ? 1 - easeInOutCubic((t - 8.15) / 0.38) : 1;

      const stageFracs = stageCenters.map((sx) => clamp01((sx - 24 - probeStartX) / (probeEndX - probeStartX)));
      let curStage = -1;
      if (t >= 5.10) {
        for (let s = 0; s < 5; s++) {
          if (passE >= stageFracs[s]) curStage = s;
        }
      }
      const prevStage = curStage - 1;
      const sweepP = curStage >= 0
        ? easeOutCubic(clamp01((passE - stageFracs[curStage]) / 0.125))
        : 0;
      const isRefreshing = curStage >= 0 && sweepP < 0.98 && t < 8.45;

      const stageAct = stageCenters.map((sx) => {
        if (t < 4.95 || t > 8.45) return 0;
        return Math.max(0, 1 - Math.abs(probeX - sx) / 68) * probeFadeOut;
      });
      const colAct = colXs.map((cx) => {
        if (t < 4.95 || t > 8.45) return 0;
        return Math.max(0, 1 - Math.abs(probeX - cx) / 56) * probeFadeOut;
      });

      const leftEdgeRight = leftX + stackSize * 0.56;
      const rightEdgeLeft = rightX - stackSize * 0.54;
      const splitX = lerp(leftEdgeRight, colXs[0] - 10, 0.50);
      const fuseX = lerp(xPlus + 14, rightEdgeLeft, 0.50);

      // 1. Render Sleek Open-Air Architectural Bezier Neural Network + Exact Skip (+x) + Open-Air Context Bypass (ω)
      if (pNN > 0.01) {
        ctx.save();
        ctx.globalAlpha = pNN * pFadeEnd;
        const wCenter = (colXs[0] + xPlus) * 0.5;

        // Clean pure-typography architecture title floating gracefully above the neural network (ZERO pill box!)
        const hdrTitle = 'Evidence Adapter';
        const hdrSub = `·  ×4 independent (A₁–A₄)  ·  ${meta.inDim} → 1408`;
        ctx.font = '600 13.5px "Inter", sans-serif';
        const tW = ctx.measureText(hdrTitle).width;
        ctx.font = '500 11px "JetBrains Mono", monospace';
        const sW = ctx.measureText(hdrSub).width;
        const hdrStartX = wCenter - (tW + 8 + sW) * 0.5;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1d1d1f';
        ctx.font = '600 13.5px "Inter", sans-serif';
        ctx.fillText(hdrTitle, hdrStartX, 24);
        ctx.fillStyle = '#86868b';
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText(hdrSub, hdrStartX + tW + 8, 24);

        // Whisper-clean horizontal entry & exit conduits fanning cleanly into Col 0 and out of Col 4 -> (+) -> (×) -> Right
        ctx.beginPath();
        ctx.moveTo(leftEdgeRight, conduitY); ctx.lineTo(colXs[0] - 18, conduitY);
        ctx.moveTo(colXs[4] + 18, conduitY); ctx.lineTo(rightEdgeLeft, conduitY);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
        ctx.lineWidth = 0.95;
        ctx.stroke();

        // Crisp straight fan-in from left rail into Col 0 & fan-out from Col 4 into (+)
        ctx.beginPath();
        colNodes[0].forEach((n) => {
          ctx.moveTo(colXs[0] - 18, conduitY);
          ctx.lineTo(n.x, n.y);
        });
        colNodes[4].forEach((n) => {
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(colXs[4] + 18, conduitY);
        });
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.11)';
        ctx.lineWidth = 0.75;
        ctx.stroke();

        // Delicate luminous sync photon gliding into the Right Card on each stage refresh
        if (isRefreshing) {
          const syncT = clamp01(sweepP * 1.45);
          const sx = lerp(xPlus + 10, rightEdgeLeft, syncT);
          const tailX = lerp(xPlus + 10, rightEdgeLeft, Math.max(0, syncT - 0.36));
          const sg = ctx.createLinearGradient(tailX, conduitY, sx, conduitY);
          sg.addColorStop(0, 'rgba(0, 113, 227, 0)');
          sg.addColorStop(1, 'rgba(0, 113, 227, 0.90)');
          ctx.beginPath(); ctx.moveTo(tailX, conduitY); ctx.lineTo(sx, conduitY);
          ctx.strokeStyle = sg; ctx.lineWidth = 1.9; ctx.lineCap = 'round'; ctx.stroke();
          ctx.beginPath(); ctx.arc(sx, conduitY, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = '#0071e3'; ctx.fill();
          ctx.lineCap = 'butt';
        }

        // Helper: Razor-Crisp Straight Bipartite Weight Mesh (TRUE Linear Layers: Bridge W_b, Down, Up!)
        const drawDenseLinearLayer = (srcNodes, dstNodes, act, seed, isBottleneck) => {
          const xL = srcNodes[0].x, xR = dstNodes[0].x;
          const pulseT = act > 0.05 ? clamp01((probeX - xL) / (xR - xL)) : -1;

          for (let i = 0; i < srcNodes.length; i++) {
            for (let j = 0; j < dstNodes.length; j++) {
              const p1 = srcNodes[i], p2 = dstNodes[j];
              const wStrength = hash2(i * 11 + seed, j * 7 + activeIdx, 4);
              const isStrong = wStrength > 0.56;

              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);

              if (act > 0.08 && isStrong) {
                ctx.strokeStyle = `rgba(0, 113, 227, ${(0.16 + act * (0.28 + wStrength * 0.28)).toFixed(2)})`;
                ctx.lineWidth = 0.8 + act * 0.65;
              } else {
                const baseA = isBottleneck ? (0.07 + wStrength * 0.10) : (0.045 + wStrength * 0.085);
                ctx.strokeStyle = isBottleneck
                  ? `rgba(0, 113, 227, ${(baseA + act * 0.14).toFixed(2)})`
                  : `rgba(15, 23, 42, ${baseA.toFixed(2)})`;
                ctx.lineWidth = isStrong ? 0.85 : 0.62;
              }
              ctx.stroke();

              // Crisp luminous signal spark gliding straight along key active linear weights
              if (pulseT > 0.04 && pulseT < 0.96 && wStrength > 0.72) {
                const bx = lerp(p1.x, p2.x, pulseT);
                const by = lerp(p1.y, p2.y, pulseT);
                ctx.beginPath(); ctx.arc(bx, by, 1.85, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 113, 227, ${(0.85 * act).toFixed(2)})`;
                ctx.fill();
              }
            }
          }
        };

        // Soft sapphire studio glow subtly framing the compressed r=32 bottleneck (Col 2 -> Col 3)
        const bnMidX = (colXs[2] + colXs[3]) * 0.5;
        const bnRad = 58 + Math.max(stageAct[2], stageAct[3]) * 18;
        const bnGlow = ctx.createRadialGradient(bnMidX, lensMidY, 4, bnMidX, lensMidY, bnRad);
        bnGlow.addColorStop(0, `rgba(0, 113, 227, ${(0.09 + Math.max(stageAct[2], stageAct[3]) * 0.12).toFixed(2)})`);
        bnGlow.addColorStop(1, 'rgba(0, 113, 227, 0)');
        ctx.fillStyle = bnGlow;
        ctx.beginPath(); ctx.arc(bnMidX, lensMidY, bnRad, 0, Math.PI * 2); ctx.fill();

        // Draw TRUE architectural synaptic layers:
        // 1) Dense 6×6 Bridge W_b (Col 0 -> Col 1)
        drawDenseLinearLayer(colNodes[0], colNodes[1], stageAct[0], 1, false);
        // 2) Dense 6→3 Converging Funnel Down r=32 (Col 1 -> Col 2)
        drawDenseLinearLayer(colNodes[1], colNodes[2], stageAct[2], 2, true);
        // 3) Element-wise 1:1 Parallel GELU Paths (Col 2 -> Col 3 — strictly 1-to-1, NOT dense all-to-all!)
        const geluAct = stageAct[3];
        for (let i = 0; i < 3; i++) {
          const p1 = colNodes[2][i], p2 = colNodes[3][i];
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = geluAct > 0.10
            ? `rgba(0, 113, 227, ${(0.42 + geluAct * 0.50).toFixed(2)})`
            : 'rgba(0, 113, 227, 0.34)';
          ctx.lineWidth = geluAct > 0.10 ? 1.55 : 1.15;
          ctx.stroke();

          // Tiny delicate element-wise activation gate mark on the midpoint of each parallel ray
          const mx = (p1.x + p2.x) * 0.5;
          ctx.beginPath(); ctx.arc(mx, p1.y, 2.0, 0, Math.PI * 2);
          ctx.fillStyle = geluAct > 0.15 ? '#0071e3' : '#93c5fd';
          ctx.fill();
        }
        // 4) Dense 3→6 Expanding Funnel Up 32->1408 (Col 3 -> Col 4)
        drawDenseLinearLayer(colNodes[3], colNodes[4], stageAct[4], 3, true);

        // Sleek Translucent Vertical Frosted Glass Sleeve on Col 1 = LayerNorm (couples all 6 channels vertically!)
        const lnAct = stageAct[1];
        const lnTop = colNodes[1][0].y - 13;
        const lnH = (colNodes[1][5].y - colNodes[1][0].y) + 26;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(colXs[1] - 10, lnTop, 20, lnH, 10);
        ctx.fillStyle = lnAct > 0.12
          ? `rgba(232, 244, 255, ${(0.88 + lnAct * 0.10).toFixed(2)})`
          : 'rgba(248, 250, 252, 0.88)';
        ctx.fill();
        ctx.lineWidth = lnAct > 0.12 ? 1.35 : 0.95;
        ctx.strokeStyle = lnAct > 0.12 ? 'rgba(0, 113, 227, 0.78)' : 'rgba(15, 23, 42, 0.16)';
        ctx.stroke();
        ctx.restore();

        // Sleek Translucent Sapphire Capsule framing Element-wise GELU at Col 3 (distinguishes nonlinear activation!)
        const geTop = colNodes[3][0].y - 13;
        const geH = (colNodes[3][2].y - colNodes[3][0].y) + 26;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(colXs[3] - 11, geTop, 22, geH, 11);
        ctx.fillStyle = geluAct > 0.12
          ? `rgba(219, 238, 255, ${(0.90 + geluAct * 0.08).toFixed(2)})`
          : 'rgba(239, 246, 255, 0.88)';
        ctx.fill();
        ctx.lineWidth = geluAct > 0.12 ? 1.4 : 1.05;
        ctx.strokeStyle = geluAct > 0.12 ? 'rgba(0, 113, 227, 0.86)' : 'rgba(0, 113, 227, 0.42)';
        ctx.stroke();
        ctx.restore();

        // Draw ALL 5 columns of crisp Apple-precision micro-neurons!
        colNodes.forEach((nodes, ci) => {
          const cA = colAct[ci];
          const isSapphireCol = ci === 2 || ci === 3;
          nodes.forEach((n, ni) => {
            const isGeluMuted = ci === 3 && ni === 1 && geluAct < 0.05; // Subtle visual cue that GELU gates channels selectively
            const r = isSapphireCol ? 3.8 : 3.3;

            if (cA > 0.14) {
              ctx.beginPath(); ctx.arc(n.x, n.y, r + 4.5 + cA * 2.5, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(0, 113, 227, ${(0.14 + cA * 0.14).toFixed(2)})`;
              ctx.fill();
            }

            ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
            if (cA > 0.22) {
              ctx.fillStyle = '#0071e3';
            } else if (ci === 3 && !isGeluMuted) {
              ctx.fillStyle = 'rgba(0, 113, 227, 0.85)';
            } else if (isSapphireCol) {
              ctx.fillStyle = '#ffffff';
            } else {
              ctx.fillStyle = '#ffffff';
            }
            ctx.fill();

            ctx.lineWidth = cA > 0.22 ? 1.4 : (isSapphireCol ? 1.35 : 1.15);
            ctx.strokeStyle = cA > 0.22
              ? '#ffffff'
              : (isSapphireCol ? '#0071e3' : 'rgba(71, 85, 105, 0.46)');
            ctx.stroke();
          });
        });

        // Subtle crisp dimension markers right above the column tops (quiet mono: 1664 · 1408 · 32 · 1408)
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = '500 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(meta.inDim, colXs[0], colNodes[0][0].y - 15);
        ctx.fillText('1408', colXs[1], lnTop - 8);
        ctx.fillStyle = 'rgba(0, 113, 227, 0.72)';
        ctx.fillText('r=32', bnMidX, geTop - 9);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('1408', colXs[4], colNodes[4][0].y - 15);
        ctx.restore();

        // Exact Residual Skip Arc (+x): taps right AFTER Bridge W_b (before LayerNorm!), arches over bottleneck, drops into (+)
        const skipY = colNodes[0][0].y - 44;
        const sr = 8;
        ctx.save();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
        ctx.lineWidth = 0.95;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(xSkipStart, colNodes[1][0].y - 2);
        ctx.lineTo(xSkipStart, skipY + sr);
        ctx.quadraticCurveTo(xSkipStart, skipY, xSkipStart + sr, skipY);
        ctx.lineTo(xPlus - sr, skipY);
        ctx.quadraticCurveTo(xPlus, skipY, xPlus, skipY + sr);
        ctx.lineTo(xPlus, conduitY - 9);
        ctx.stroke();
        ctx.setLineDash([]);

        // Tiny crisp tap dot showing exact pre-LN skip takeoff
        ctx.beginPath(); ctx.arc(xSkipStart, colNodes[1][0].y - 2, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = rawPass > 0.14 ? '#0071e3' : 'rgba(15, 23, 42, 0.30)'; ctx.fill();

        const skipP = clamp01((passE - 0.15) / 0.80);
        const skipActive = skipP > 0.02 && skipP < 0.98 && probeFadeOut > 0.05;
        if (skipActive) {
          const orbX = lerp(xSkipStart + sr, xPlus - sr, skipP);
          const tailX = Math.max(xSkipStart + sr, orbX - 46);
          const sg = ctx.createLinearGradient(tailX, skipY, orbX, skipY);
          sg.addColorStop(0, 'rgba(0, 113, 227, 0)');
          sg.addColorStop(1, 'rgba(0, 113, 227, 0.88)');
          ctx.beginPath(); ctx.moveTo(tailX, skipY); ctx.lineTo(orbX, skipY);
          ctx.strokeStyle = sg; ctx.lineWidth = 1.65; ctx.stroke();
          ctx.beginPath(); ctx.arc(orbX, skipY, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = '#0071e3'; ctx.fill();
        }

        ctx.fillStyle = skipActive ? '#0071e3' : '#94a3b8';
        ctx.font = '500 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('residual skip (+x)', (xSkipStart + xPlus) * 0.5, skipY - 9);

        // Crisp frosted residual add (+) ring directly after Col 4 (exact geometric center!)
        const plusLit = (curStage >= 4 && t < 8.45) || pFinale > 0.05;
        ctx.beginPath(); ctx.arc(xPlus, conduitY, 8, 0, Math.PI * 2);
        ctx.fillStyle = plusLit ? '#eef6ff' : '#ffffff'; ctx.fill();
        ctx.lineWidth = 1.1; ctx.strokeStyle = plusLit ? '#0071e3' : 'rgba(15, 23, 42, 0.24)'; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(xPlus - 3.3, conduitY); ctx.lineTo(xPlus + 3.3, conduitY);
        ctx.moveTo(xPlus, conduitY - 3.3); ctx.lineTo(xPlus, conduitY + 3.3);
        ctx.strokeStyle = plusLit ? '#0071e3' : '#1d1d1f';
        ctx.lineWidth = 1.25; ctx.lineCap = 'round'; ctx.stroke();
        ctx.restore();

        // Crisp 5-Stage Layer Labels aligned on ONE clean baseline with subtle vertical tick guides to exact layers!
        const labelBaseY = lensMidY + 90;
        const stageLabels = [
          { x: lerp(colXs[0], colXs[1], 0.40), title: 'Bridge W_b', sub: `${meta.inDim}→1408`, tickTop: lensMidY + 65, act: stageAct[0], done: curStage >= 0 },
          { x: colXs[1], title: 'LayerNorm', sub: 'μ=0, σ=1', tickTop: lnTop + lnH + 3, act: stageAct[1], done: curStage >= 1 },
          { x: lerp(colXs[1], colXs[2], 0.56), title: 'Down', sub: '1408→32', tickTop: lensMidY + 52, act: stageAct[2], done: curStage >= 2 },
          { x: bnMidX, title: 'GELU', sub: '1:1 act.', tickTop: geTop + geH + 3, act: stageAct[3], done: curStage >= 3 },
          { x: lerp(colXs[3], colXs[4], 0.50), title: 'Up', sub: '32→1408', tickTop: lensMidY + 52, act: stageAct[4], done: curStage >= 4 }
        ];
        stageLabels.forEach((sl) => {
          // Whisper-thin vertical tick connecting label cleanly to its exact layer
          ctx.beginPath();
          ctx.moveTo(sl.x, sl.tickTop);
          ctx.lineTo(sl.x, labelBaseY - 14);
          ctx.strokeStyle = sl.act > 0.16 ? 'rgba(0, 113, 227, 0.45)' : 'rgba(15, 23, 42, 0.10)';
          ctx.lineWidth = 0.8;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = sl.act > 0.18 ? '#0071e3' : (sl.done ? '#1d1d1f' : '#475569');
          ctx.font = '600 11.5px "Inter", sans-serif';
          ctx.fillText(sl.title, sl.x, labelBaseY);

          ctx.fillStyle = sl.act > 0.18 ? 'rgba(0, 113, 227, 0.85)' : '#94a3b8';
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.fillText(sl.sub, sl.x, labelBaseY + 15);
        });

        // ---------------------------------------------------------------------
        // BOTTOM OPEN-AIR GLOBAL CONTEXT WEIGHTING BYPASS (ω)
        // μ (Mean Pool) -> shared W_b -> REAL Mini 3->4 Bezier MLP (LN·MLP) -> 4 naked weight filaments (w₁–w₄) -> ×
        // ---------------------------------------------------------------------
        const byY = h - 82;
        const cornerR = 10;
        const byProg = clamp01((t - 5.05) / 3.10);
        const byWeightsP = easeOutCubic(clamp01((byProg - 0.48) / 0.28));
        const byClimbP = easeInOutCubic(clamp01((byProg - 0.74) / 0.26));
        const fuseHit = (byClimbP > 0.84 || pFinale > 0.05) ? 1 : 0;

        const xMu = lerp(splitX, fuseX, 0.13);
        const xWb = lerp(splitX, fuseX, 0.28);
        const xMlpL = lerp(splitX, fuseX, 0.43);
        const xMlpR = lerp(splitX, fuseX, 0.54);
        const xMlpMid = (xMlpL + xMlpR) * 0.5;
        const wGapL = lerp(splitX, fuseX, 0.62);
        const wGapR = lerp(splitX, fuseX, 0.93);
        const wStart = lerp(splitX, fuseX, 0.66);
        const wEnd = lerp(splitX, fuseX, 0.89);

        // Clean hairline bypass rail broken around the real mini MLP and 4 open-air weight filaments
        ctx.beginPath();
        ctx.moveTo(splitX, conduitY);
        ctx.lineTo(splitX, byY - cornerR);
        ctx.quadraticCurveTo(splitX, byY, splitX + cornerR, byY);
        ctx.lineTo(xMlpL - 10, byY);
        ctx.moveTo(xMlpR + 10, byY);
        ctx.lineTo(wGapL, byY);
        ctx.moveTo(wGapR, byY);
        ctx.lineTo(fuseX - cornerR, byY);
        ctx.quadraticCurveTo(fuseX, byY, fuseX, byY - cornerR);
        ctx.lineTo(fuseX, conduitY);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Subtle directional chevron right before the 4 weight filaments
        ctx.beginPath();
        ctx.moveTo(wGapL - 4, byY - 2.8);
        ctx.lineTo(wGapL, byY);
        ctx.lineTo(wGapL - 4, byY + 2.8);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Tiny clean split dot on left conduit
        ctx.beginPath(); ctx.arc(splitX, conduitY, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = byProg > 0.02 ? '#0071e3' : 'rgba(15, 23, 42, 0.28)'; ctx.fill();

        // Single luminous blue light droplet gliding ONCE along the bypass rail and arriving at × in sync with the top path!
        const activeDrop = (byProg > 0.01 && byProg < 0.99) ? byProg : -1;
        let dropX = -999;
        if (activeDrop >= 0) {
          let ox = splitX, oy = byY;
          if (activeDrop < 0.16) {
            oy = lerp(conduitY, byY, activeDrop / 0.16);
          } else if (activeDrop < 0.84) {
            ox = lerp(splitX, fuseX, (activeDrop - 0.16) / 0.68);
            dropX = ox;
          } else {
            ox = fuseX;
            oy = lerp(byY, conduitY, (activeDrop - 0.84) / 0.16);
          }
          const inGap = oy >= byY - 1 && ((ox > xMlpL - 10 && ox < xMlpR + 10) || (ox > wGapL && ox < wGapR));
          if (!inGap) {
            ctx.beginPath(); ctx.arc(ox, oy, 5.2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 113, 227, 0.18)'; ctx.fill();
            ctx.beginPath(); ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = '#0071e3'; ctx.fill();
          }
        }

        // Frosted mini-glass nodes for μ (Mean Pool) & shared W_b
        const drawGlassNode = (nx, nw, nh, text, sub, opts = {}) => {
          const nearDrop = dropX > 0 ? Math.max(0, 1 - Math.abs(dropX - nx) / 36) : 0;
          const lit = nearDrop > 0.25;
          ctx.save();
          ctx.beginPath();
          if (opts.circle) ctx.arc(nx, byY, nw * 0.5, 0, Math.PI * 2);
          else ctx.roundRect(nx - nw * 0.5, byY - nh * 0.5, nw, nh, 7);
          ctx.fillStyle = lit
            ? `rgba(236, 245, 255, ${(0.92 + nearDrop * 0.08).toFixed(2)})`
            : 'rgba(255, 255, 255, 0.94)';
          ctx.fill();
          if (opts.dashed) ctx.setLineDash([3, 2.5]);
          ctx.lineWidth = lit ? 1.15 : 0.9;
          ctx.strokeStyle = lit
            ? 'rgba(0, 113, 227, 0.78)'
            : (opts.accentBorder ? 'rgba(0, 113, 227, 0.42)' : 'rgba(15, 23, 42, 0.16)');
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.textAlign = 'center';
          ctx.fillStyle = lit ? '#0071e3' : (opts.accentText ? '#0071e3' : '#1d1d1f');
          ctx.font = opts.font || '600 12px "JetBrains Mono", monospace';
          ctx.fillText(text, nx, byY + 4);

          ctx.fillStyle = '#94a3b8';
          ctx.font = '500 11px "JetBrains Mono", monospace';
          ctx.fillText(sub, nx, byY + 29);
          ctx.restore();
        };

        drawGlassNode(xMu, 28, 28, 'μ', 'Mean Pool', { circle: true, font: '600 14px "Inter", sans-serif' });
        drawGlassNode(xWb, 54, 26, 'W_b', 'Shared', { dashed: true, accentBorder: true, accentText: true });

        // REAL Miniature Open-Air 3 -> 4 Bezier MLP matching the exact sleek visual language of the main adapter above!
        const mlpAct = dropX > 0 ? Math.max(0, 1 - Math.abs(dropX - xMlpMid) / 48) : 0;
        const mIn = [-11, 0, 11].map((dy) => ({ x: xMlpL, y: byY + dy }));
        const mOut = [-13.5, -4.5, 4.5, 13.5].map((dy) => ({ x: xMlpR, y: byY + dy }));
        const mMid = (xMlpL + xMlpR) * 0.5;
        // Fan in/out hairlines
        ctx.beginPath();
        mIn.forEach((p) => { ctx.moveTo(xMlpL - 10, byY); ctx.lineTo(p.x, p.y); });
        mOut.forEach((p) => { ctx.moveTo(p.x, p.y); ctx.lineTo(xMlpR + 10, byY); });
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)'; ctx.lineWidth = 0.7; ctx.stroke();

        // 3×4 crisp straight synapses
        mIn.forEach((p1) => {
          mOut.forEach((p2) => {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = mlpAct > 0.15
              ? `rgba(0, 113, 227, ${(0.22 + mlpAct * 0.45).toFixed(2)})`
              : 'rgba(15, 23, 42, 0.14)';
            ctx.lineWidth = mlpAct > 0.15 ? 0.95 : 0.7;
            ctx.stroke();
          });
        });
        [...mIn, ...mOut].forEach((p, idx) => {
          const isOut = idx >= 3;
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = mlpAct > 0.2 ? '#0071e3' : (isOut ? '#eff6ff' : '#ffffff'); ctx.fill();
          ctx.lineWidth = 1.0;
          ctx.strokeStyle = (mlpAct > 0.2 || isOut) ? '#0071e3' : 'rgba(71, 85, 105, 0.45)';
          ctx.stroke();
        });
        ctx.textAlign = 'center';
        ctx.fillStyle = mlpAct > 0.2 ? '#0071e3' : '#94a3b8';
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText('LN·MLP → Softmax', xMlpMid, byY + 29);

        // 4 NAKED ultra-slim floating weight filaments directly in open air over the ambient aura
        const maxWVal = Math.max(...curWeights);
        for (let k = 0; k < 4; k++) {
          const bx = lerp(wStart, wEnd, k / 3);
          const liveW = lerp(0.25, curWeights[k], byWeightsP);
          const isPeak = byWeightsP > 0.35 && Math.abs(curWeights[k] - maxWVal) < 0.005;
          const shimmer = dropX > 0 ? Math.max(0, 1 - Math.abs(dropX - bx) / 28) : 0;
          const barW = 3.8, maxH = 22;
          const fillH = Math.max(4, (liveW / 0.38) * maxH);

          ctx.fillStyle = (isPeak || shimmer > 0.45) ? '#0071e3' : (byWeightsP < 0.05 ? '#cbd5e1' : '#94a3b8');
          ctx.beginPath();
          ctx.roundRect(bx - barW * 0.5, byY + 4 - fillH, barW, fillH, 1.9);
          ctx.fill();

          ctx.fillStyle = (isPeak || shimmer > 0.45) ? '#0071e3' : '#6e6e73';
          ctx.font = `${isPeak ? '600' : '500'} 12px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(`${Math.round(liveW * 100)}%`, bx, byY + 4 - maxH - 8);

          ctx.fillStyle = '#94a3b8';
          ctx.font = '500 11.5px "JetBrains Mono", monospace';
          ctx.fillText(`w${k + 1}`, bx, byY + 29);
        }

        // Single whisper-quiet centered footer explaining the bottom bypass clearly
        ctx.fillStyle = '#86868b';
        ctx.font = '500 12px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Global context weighting (ω)  ·  learns depth weights w₁–w₄  →  M = Σ wₗ Aₗ′', wCenter, byY + 53);

        // Minimal delicate floating `×` ring (exact geometric center!) + quiet `Σ wₗ Aₗ′` fusion annotation above it
        ctx.beginPath(); ctx.arc(fuseX, conduitY, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = fuseHit ? '#0071e3' : '#ffffff'; ctx.fill();
        ctx.lineWidth = 1.05; ctx.strokeStyle = fuseHit ? '#0071e3' : 'rgba(15, 23, 42, 0.22)'; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(fuseX - 2.6, conduitY - 2.6); ctx.lineTo(fuseX + 2.6, conduitY + 2.6);
        ctx.moveTo(fuseX + 2.6, conduitY - 2.6); ctx.lineTo(fuseX - 2.6, conduitY + 2.6);
        ctx.strokeStyle = fuseHit ? '#ffffff' : '#1d1d1f';
        ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.stroke();

        ctx.fillStyle = fuseHit ? '#0071e3' : '#86868b';
        ctx.font = '500 11.5px "JetBrains Mono", monospace';
        ctx.fillText('Σ wₗ Aₗ′', fuseX, conduitY - 16);

        ctx.restore();
      }

      // 2. Render Left 4-Card Stacked Deck & Passing Exemplar gliding smoothly across the Bezier Neural Network!
      if (!inPureAct1) {
        // Left 4-Card Stacked Deck (Back 3 cards: B48 -> B36 -> B24)
        for (let k = 3; k >= 1; k--) {
          const deckIdx = meta.taps[k];
          const g = slotGeom(deckIdx);
          const act1Cy = g.cy - 78 * g.depthScale;
          const tx = leftX + k * stackOffsetX;
          const ty = leftY + k * stackOffsetY;
          const ts = stackSize * (1 - k * 0.04);

          const cx = lerp(g.cx, tx, pMorph);
          const cy = lerp(act1Cy, ty, pMorph);
          const sz = lerp(g.size, ts, pMorph);
          const rot = lerp(rotYAct1, rotYAct2, pMorph);
          const elev = lerp(elevAct1, 44, pMorph);
          const tilt = 0;

          const proj = makePlateProjector(cx, cy, sz, sz, rot, elev, tilt, 1060);
          draw3DGlassPlate(ctx, proj, {
            img: pcaImgs[k],
            fill: '#f6f8fb',
            stroke: 'rgba(15, 23, 42, 0.14)',
            lineWidth: 1.0,
            shadow: true,
            shadowDrop: 12,
            shadowColor: 'rgba(15, 23, 42, 0.07)',
            alpha: lerp(1.0, 0.88 - k * 0.09, pMorph)
          });
        }

        // Subtle dashed front outline left on left stack when exemplar peels off
        if (peelP > 0.08) {
          const slotProj = makePlateProjector(leftX, leftY, stackSize, stackSize, rotYAct2, 44, 0, 1060);
          draw3DGlassPlate(ctx, slotProj, {
            img: pcaImgs[0],
            fill: '#f1f5f9',
            stroke: 'rgba(0, 113, 227, 0.28)',
            lineWidth: 1.0,
            dashed: true,
            alpha: 0.30 * clamp01(peelP * 1.5)
          });
        }

        // Front Exemplar Card gliding cleanly across the 5 neural network columns (translucent + glowing input injection dots!)
        const sculptureQueue = [];
        {
          const deckIdx = meta.taps[0];
          const g = slotGeom(deckIdx);
          const act1Cy = g.cy - 78 * g.depthScale;
          let exX = lerp(g.cx, leftX, pMorph);
          let exY = lerp(act1Cy, leftY, pMorph);
          let exSz = lerp(g.size, stackSize, pMorph);
          let exRot = lerp(rotYAct1, rotYAct2, pMorph);
          let exElev = lerp(elevAct1, 44, pMorph);
          let exTilt = 0;
          let inGlass = 0;

          if (peelP > 0) {
            const entrySz = Math.min(76, stackSize * 0.70);
            if (rawPass <= 0.001) {
              exX = lerp(leftX, probeStartX, peelP);
              exY = lerp(leftY, lensMidY, peelP);
              exSz = lerp(stackSize, entrySz, peelP);
              inGlass = peelP * 0.4;
            } else {
              exX = probeX;
              exY = lensMidY;
              // Smoothly compress through Down -> GELU bottleneck and expand through Up!
              let envScale = 1.0;
              if (exX >= colXs[1] && exX < colXs[2]) {
                envScale = lerp(1.0, 0.56, clamp01((exX - colXs[1]) / (colXs[2] - colXs[1])));
              } else if (exX >= colXs[2] && exX <= colXs[3]) {
                envScale = 0.56;
              } else if (exX > colXs[3] && exX <= colXs[4]) {
                envScale = lerp(0.56, 1.0, clamp01((exX - colXs[3]) / (colXs[4] - colXs[3])));
              }
              exSz = entrySz * envScale;
              exRot = rotYAct2 - 0.06;
              inGlass = 1.0;
            }
          }

          if (probeFadeOut > 0.02) {
            sculptureQueue.push({
              depthKey: 0,
              draw: () => {
                const exProj = makePlateProjector(exX, exY, exSz, exSz, exRot, exElev, exTilt, 1060);
                if (inGlass > 0.15 && curStage >= 0) {
                  // Moving exemplar itself visibly transforms layer-by-layer in lockstep with the Right Card!
                  drawRealOpticalCard(ctx, exProj, pcaImgs, 0, curStage, prevStage, sweepP, {
                    shadow: true,
                    alpha: probeFadeOut,
                    lineWidth: 1.65
                  });
                } else {
                  draw3DGlassPlate(ctx, exProj, {
                    img: pcaImgs[0],
                    imgAlpha: lerp(1.0, 0.82, inGlass),
                    fill: '#f4f8fd',
                    stroke: inGlass > 0.4 ? '#0071e3' : 'rgba(15, 23, 42, 0.20)',
                    lineWidth: inGlass > 0.4 ? 1.65 : 1.1,
                    shadow: true,
                    shadowDrop: 12,
                    shadowColor: inGlass > 0.4 ? 'rgba(0, 113, 227, 0.18)' : 'rgba(15, 23, 42, 0.09)',
                    alpha: probeFadeOut
                  });
                }

                // Delicate luminous white-blue input sparkles injecting into the active neurons as the exemplar glides!
                if (inGlass > 0.3) {
                  ctx.save();
                  ctx.globalAlpha = probeFadeOut * inGlass * pFadeEnd;
                  stsDotsUV.forEach(([u, v], di) => {
                    const p = exProj(u, v);
                    const pulseR = 3.2 + 3.0 * Math.sin(cycleT * 8 + di * 1.5);
                    ctx.beginPath(); ctx.arc(p.x, p.y, pulseR, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(0, 113, 227, 0.22)'; ctx.fill();
                    ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
                    ctx.fillStyle = '#ffffff'; ctx.fill();
                    ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 0.95; ctx.stroke();
                  });
                  ctx.restore();
                }
              }
            });
          }
        }

        sculptureQueue.sort((a, b) => b.depthKey - a.depthKey);
        sculptureQueue.forEach((item) => item.draw());

        // Left Stack clear architectural caption
        if (pMorph > 0.55) {
          const capA = clamp01((pMorph - 0.55) / 0.45);
          ctx.save();
          ctx.globalAlpha = capA * pFadeEnd;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#1d1d1f';
          ctx.font = '600 12.5px "Inter", sans-serif';
          ctx.fillText('4 Extracted Depths', leftX + 10, leftY + stackSize * 0.56 + 24);
          ctx.fillStyle = '#6e6e73';
          ctx.font = '500 10.5px "JetBrains Mono", monospace';
          ctx.fillText(`B${enc.tapped.join(' · B')}`, leftX + 10, leftY + stackSize * 0.56 + 41);
          ctx.fillStyle = '#94a3b8';
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.fillText('1.4% STS tokens (A₁–A₄)', leftX + 10, leftY + stackSize * 0.56 + 57);
          ctx.restore();
        }
      }

      // 3. Render RIGHT-SIDE 100% REAL-PCA LIVE-REFRESHING 3D CARD (ZERO FAKE BLOBS, ZERO BOXES!)
      if (pNN > 0.01) {
        ctx.save();
        ctx.globalAlpha = pNN * pFadeEnd;

        // Symmetrical 4-card Adapted 3D Stack in Finale
        if (pFinale > 0.02) {
          for (let k = 3; k >= 1; k--) {
            const bx = rightX + k * stackOffsetX * pFinale;
            const by = rightY + k * stackOffsetY * pFinale;
            const bs = stackSize * (1 - k * 0.04);
            const bProj = makePlateProjector(bx, by, bs, bs, rotYAct2, 44, 0, 1060);
            drawRealOpticalCard(ctx, bProj, pcaImgs, k, 4, 4, 1, {
              lineWidth: 1.0,
              alpha: pFinale * (0.88 - k * 0.09)
            });
          }
        }

        // Front Right Live Real-PCA Card
        const rProj = makePlateProjector(rightX, rightY, stackSize, stackSize, rotYAct2, 44, 0, 1060);
        const rQuad = drawRealOpticalCard(ctx, rProj, pcaImgs, 0, curStage, prevStage, sweepP, {
          shadow: true
        });

        // Pure Typographic Stage Indicator above card (ZERO bordered pill box!)
        const stageLabel = curStage < 0
          ? 'Raw depth (A₁)'
          : (pFinale > 0.5 ? 'Adapted Memory (A₁′–A₄′)' : STAGE_NAMES[curStage]);
        const badgeX = rightX + pFinale * 8;
        const badgeY = Math.min(rQuad.tl.y, rQuad.tr.y) - 18 - pFinale * 22;
        ctx.textAlign = 'center';
        ctx.fillStyle = isRefreshing ? '#0071e3' : (curStage >= 0 ? '#1d1d1f' : '#86868b');
        ctx.font = `${isRefreshing ? '600' : '500'} 12px "Inter", sans-serif`;
        ctx.fillText(stageLabel, badgeX, badgeY);

        // Pure Apple Editorial Readout cleanly beneath card (ZERO boxed sparkline!)
        const footY = Math.max(rQuad.bl.y, rQuad.br.y) + 30;
        if (pFinale > 0.08) {
          const rollAuc = lerp(curBase, curPunctum, pFinale);
          const rollDelta = rollAuc - curBase;
          ctx.save();
          ctx.globalAlpha = pFinale * pFadeEnd;
          ctx.font = '600 19px "Inter Tight", "Inter", sans-serif';
          const mainStr = `${rollAuc.toFixed(2)}%`;
          const mainW = ctx.measureText(mainStr).width;
          ctx.font = '600 11.5px "JetBrains Mono", monospace';
          const deltaStr = `+${rollDelta.toFixed(2)} pp`;
          const deltaW = ctx.measureText(deltaStr).width;
          const startX = rightX - (mainW + 8 + deltaW) * 0.5;

          ctx.textAlign = 'left';
          ctx.fillStyle = '#1d1d1f';
          ctx.font = '600 19px "Inter Tight", "Inter", sans-serif';
          ctx.fillText(mainStr, startX, footY);
          ctx.fillStyle = '#0071e3';
          ctx.font = '600 11.5px "JetBrains Mono", monospace';
          ctx.fillText(deltaStr, startX + mainW + 8, footY - 1);

          ctx.textAlign = 'center';
          ctx.fillStyle = '#86868b';
          ctx.font = '500 10.2px "JetBrains Mono", monospace';
          ctx.fillText(`Q-Former → LOF-5 · Base ${curBase.toFixed(1)}%`, rightX, footY + 18);
          ctx.restore();
        } else {
          ctx.fillStyle = '#86868b';
          ctx.font = '500 12px "Inter", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Live adapted feature', rightX, footY - 4);
        }

        ctx.restore();
      }

      ctx.restore(); // end pFadeEnd

      // Minimal razor-thin auto-cycle hairline along very bottom
      const prog = clamp01(cycleT / CYCLE_LEN);
      ctx.fillStyle = '#edf1f7'; ctx.fillRect(0, h - 2.5, w, 2.5);
      ctx.fillStyle = '#0071e3'; ctx.fillRect(0, h - 2.5, w * prog, 2.5);
    }
    requestAnimationFrame(render);
  }

  window.addEventListener('resize', positionThumb);
  syncSize();
  selectEncoder(0, true);
  setTimeout(positionThumb, 120);
  requestAnimationFrame(render);
}

    return { initEncoderStudio };
  })();

  const { initReference3D } = (function () {
// ============================================================================
// Section 4: Real-Reference 3D Geodesic Core Manifold
// - Top-down camera angle (pitch = -0.42): perspective floor grid cleanly underneath sphere
// - Silky continuous 60fps transitions across ALL 4 stages:
//     0->1: stretched cloud smoothly fits into unit isotropic core + solid motion trails
//     1->2: test probe glides in smoothly + 5 neighbor rays draw sequentially + neighbor highlight
//     2->3: manifold glides gently right + calibration card slides/fades in & grows histogram bars
//     3->0: smooth exit + poetic downward fade-in arrival
// ============================================================================

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function gaussian(rand) {
  return Math.sqrt(-2 * Math.log(Math.max(1e-6, rand()))) * Math.cos(2 * Math.PI * rand());
}

function easeOutCubic(x) {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

function initReference3D() {
  const canvas = document.getElementById('refManifoldCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // 78% concentrated fitted real core + 22% sparser outer real videos
  const rand = seededRandom(2027);
  const realPoints = [];
  for (let i = 0; i < 128; i++) {
    const isOuter = i >= 100;
    const spread = isOuter ? 1.24 : 0.44;
    const fx = gaussian(rand) * spread;
    const fy = gaussian(rand) * spread;
    const fz = gaussian(rand) * spread;
    realPoints.push({
      isOuter,
      delay: rand() * 0.42,
      dropDist: 0.46 + rand() * 0.34,
      raw: [fx * 2.15, fy * 0.36, fz * 0.58],
      fit: [fx, fy, fz]
    });
  }

  let stage = 0;
  let probeType = 'ai';

  // Continuous smoothly interpolated animation channels (NO sudden snaps between any stages!)
  let stdMorph = 0;
  let trailAlphaSmooth = 0;
  let coreRingAlpha = 0.22;
  let probeMorph = 1;       // 1 = AI outlier, 0 = Real inside core
  let probeAlpha = 0;       // 0 -> 1 fade & glide-in on Stage 2+
  let rayProg = 0;          // 0 -> 1 sequential draw of 5 neighbor rays
  let manifoldShiftX = 0;   // 0 -> +58px gentle rightward shift on Stage 3 for Calibration Card
  let calAlpha = 0;         // 0 -> 1 smooth slide/fade of calibration card
  let calBarProg = 0;       // 0 -> 1 smooth upward growth of calibration histogram bars

  // Top-down camera angle looking cleanly down onto the floor grid!
  let yaw = 0.55;
  let pitch = -0.42;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const compactReference = window.matchMedia('(max-width: 1068px)');
  const STAGE_DURATION = 2.75; // seconds per stage on desktop
  let stageElapsed = 0;
  let entranceClock = 0;
  let lastTs = performance.now();

  const accPills = document.querySelectorAll('[data-ref-stage]');
  const probeBtns = document.querySelectorAll('[data-probe]');
  const probeDot = document.getElementById('refProbeDot');
  const probeLabel = document.getElementById('refProbeLabel');

  function updateUI() {
    accPills.forEach((pill, i) => {
      const expanded = i === stage;
      pill.classList.toggle('active', expanded);
      pill.setAttribute('aria-expanded', String(expanded));
    });
    const isAI = probeType === 'ai';
    if (probeDot) probeDot.style.background = isAI ? '#d45d2a' : '#059669';
    if (probeLabel) probeLabel.textContent = isAI ? 'Test video (AI)' : 'Test video (Real)';
  }

  function setStage(idx, extraHoldSec = 0) {
    stage = ((idx % 4) + 4) % 4;
    stageElapsed = -extraHoldSec;
    if (stage === 0) entranceClock = 0;
    updateUI();
  }

  accPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      setStage(Number(btn.dataset.refStage), 1.8);
    });
  });

  probeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      probeType = btn.dataset.probe;
      probeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (stage < 2) setStage(2, 1.5);
      else stageElapsed = -1.2;
      updateUI();
    });
  });

  let cw = 0, ch = 0, inView = true;

  function resize() {
    const rect = layoutSize(canvas);
    const dpr = canvasPixelRatio();
    cw = rect.width; ch = rect.height;
    if (cw < 10 || ch < 10) return;
    canvas.width = Math.max(1, Math.floor(cw * dpr));
    canvas.height = Math.max(1, Math.floor(ch * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((es) => { inView = es[0]?.isIntersecting ?? true; }, { rootMargin: '120px' }).observe(canvas);

  function project3D(x, y, z, w, h, shiftX) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const fov = 4.9;
    const scale = Math.min(w, h) * 0.255 * (fov / (fov + z2 + 2.4));
    const offsetY = w < 500 ? calAlpha * 52 : 0;
    return { sx: w * 0.49 + shiftX + x1 * scale, sy: h * 0.48 + offsetY - y2 * scale, z: z2, scale };
  }

  function drawGeodesicRing(w, h, shiftX, rx, ry, rz, plane, strokeStyle) {
    ctx.beginPath();
    for (let a = 0; a <= 64; a++) {
      const th = (a / 64) * Math.PI * 2;
      let x = 0, y = 0, z = 0;
      if (plane === 0) { x = Math.cos(th) * rx; y = Math.sin(th) * ry; }
      else if (plane === 1) { x = Math.cos(th) * rx; z = Math.sin(th) * rz; }
      else { y = Math.cos(th) * ry; z = Math.sin(th) * rz; }
      const p = project3D(x, y, z, w, h, shiftX);
      if (a === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  function drawCalibrationCard(alpha, barProg) {
    if (alpha <= 0.01) return;
    const slideX = (1 - easeOutCubic(alpha)) * -18;
    const bx = 18 + slideX, by = 18, bw = 216, bh = 94;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = 'rgba(0, 113, 227, 0.24)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0071e3';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillText('REAL CALIBRATION TAIL', bx + 12, by + 19);

    const bars = [12, 32, 44, 40, 28, 18, 11, 7, 4, 2, 1];
    const baseLine = by + 72;
    bars.forEach((v, i) => {
      const localP = easeOutCubic(Math.max(0, Math.min(1, barProg * 1.35 - i * 0.04)));
      const bhBar = v * 0.86 * localP;
      ctx.fillStyle = i >= 8 ? 'rgba(200, 90, 50, 0.56)' : 'rgba(71, 112, 138, 0.36)';
      ctx.beginPath();
      ctx.roundRect(bx + 12 + i * 17, baseLine - bhBar, 13, bhBar, 2.5);
      ctx.fill();
    });

    const threshX = bx + 12 + 8 * 17 - 2;
    const lineH = 44 * easeOutCubic(barProg);
    ctx.strokeStyle = '#c85a32';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(threshX, by + 28); ctx.lineTo(threshX, by + 28 + lineH); ctx.stroke();

    const targetPx = probeType === 'ai' ? bx + 178 : bx + 52;
    const px = bx + 20 + (targetPx - (bx + 20)) * easeOutCubic(barProg);
    ctx.fillStyle = probeType === 'ai' ? '#c85a32' : '#059669';
    ctx.beginPath(); ctx.arc(px, baseLine - 6, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#52606d';
    ctx.font = '500 9px "JetBrains Mono", monospace';
    ctx.fillText('α = 0.05', threshX - 18, by + 85);
    ctx.restore();
  }

  function render(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    entranceClock += dt;

    const w = cw, h = ch;
    if (!inView || w < 10 || h < 10) { requestAnimationFrame(render); return; }

    // Keep the expanded step stationary while reading the stacked layout.
    if (!dragging && (phoneLayout || !compactReference.matches)) {
      stageElapsed += dt;
      if (stageElapsed >= STAGE_DURATION) {
        setStage(stage + 1, 0);
      }
    }

    // Frame-rate independent smooth exponential interpolation for ALL 4 stage transitions!
    const lerp = (cur, target, speed) => cur + (target - cur) * (1 - Math.exp(-speed * dt));

    stdMorph = lerp(stdMorph, stage === 0 ? 0 : 1, 5.2);
    trailAlphaSmooth = lerp(trailAlphaSmooth, stage === 1 ? 0.32 : stage >= 2 ? 0.11 : 0, 4.5);
    coreRingAlpha = lerp(coreRingAlpha, stage >= 1 ? 1 : 0.2, 4.8);
    probeMorph = lerp(probeMorph, probeType === 'ai' ? 1 : 0, 5.8);
    probeAlpha = lerp(probeAlpha, stage >= 2 ? 1 : 0, 5.0);
    rayProg = lerp(rayProg, stage >= 2 ? 1 : 0, 3.8);
    manifoldShiftX = lerp(manifoldShiftX, stage === 3 && w >= 500 ? 54 : 0, 4.2);
    calAlpha = lerp(calAlpha, stage === 3 ? 1 : 0, 5.0);
    calBarProg = lerp(calBarProg, stage === 3 ? 1 : 0, 3.6);

    if (!dragging) yaw += dt * 0.24;

    ctx.clearRect(0, 0, w, h);

    // Perspective floor grid cleanly BELOW the floating 3D sphere!
    ctx.strokeStyle = 'rgba(71, 112, 138, 0.15)';
    ctx.lineWidth = 1;
    const floorY = -1.22;
    for (let g = -2; g <= 2; g += 0.5) {
      const a = project3D(g, floorY, -1.5, w, h, manifoldShiftX);
      const b = project3D(g, floorY, 1.5, w, h, manifoldShiftX);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
    }
    for (let g = -1.5; g <= 1.5; g += 0.5) {
      const a = project3D(-2, floorY, g, w, h, manifoldShiftX);
      const b = project3D(2, floorY, g, w, h, manifoldShiftX);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
    }

    // Solid 3-ring geodesic wireframe core (contracts smoothly on Stage 0 -> 1!)
    const rx = 0.85 + (1 - stdMorph) * 1.08;
    const ry = 0.85 - (1 - stdMorph) * 0.46;
    const rz = 0.85 - (1 - stdMorph) * 0.26;
    const ringCol = `rgba(0, 113, 227, ${(0.16 + coreRingAlpha * 0.40).toFixed(2)})`;
    drawGeodesicRing(w, h, manifoldShiftX, rx, ry, rz, 0, ringCol);
    drawGeodesicRing(w, h, manifoldShiftX, rx, ry, rz, 1, ringCol);
    drawGeodesicRing(w, h, manifoldShiftX, rx, ry, rz, 2, ringCol);

    // Real video embeddings with smooth downward arrival in Stage 0 and isotropic fit in Stage 1+
    const pts3D = realPoints.map((p, idx) => {
      const enterP = stage === 0 ? easeOutCubic((entranceClock - p.delay) / 0.82) : 1;
      const dropOffsetY = (1 - enterP) * p.dropDist;

      const x = p.raw[0] + (p.fit[0] - p.raw[0]) * stdMorph;
      const y = p.raw[1] + (p.fit[1] - p.raw[1]) * stdMorph + dropOffsetY;
      const z = p.raw[2] + (p.fit[2] - p.raw[2]) * stdMorph;
      const proj = project3D(x, y, z, w, h, manifoldShiftX);
      const rawProj = project3D(p.raw[0], p.raw[1], p.raw[2], w, h, manifoldShiftX);
      return { idx, isOuter: p.isOuter, enterP, x, y, z, ...proj, rawProj };
    });

    // Clean thin solid motion trails during Stage 1 standardization (smoothly fades across stages)
    if (trailAlphaSmooth > 0.01 && stdMorph > 0.04) {
      pts3D.forEach((p, i) => {
        if (i % 2 !== 0 && !p.isOuter) return;
        ctx.beginPath();
        ctx.moveTo(p.rawProj.sx, p.rawProj.sy);
        ctx.lineTo(p.sx, p.sy);
        ctx.strokeStyle = `rgba(71, 112, 138, ${(trailAlphaSmooth * stdMorph).toFixed(3)})`;
        ctx.lineWidth = 0.95;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.rawProj.sx, p.rawProj.sy, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(71, 112, 138, ${(trailAlphaSmooth * 1.15 * stdMorph).toFixed(3)})`;
        ctx.fill();
      });
    }

    // Smoothly gliding probe position (glides gently from outer entry into place as probeAlpha 0 -> 1!)
    const entryOffset = (1 - easeOutCubic(probeAlpha)) * 0.72;
    const px = 0.12 + probeMorph * 1.48 + entryOffset;
    const py = 0.06 + probeMorph * 0.78 + entryOffset * 0.45;
    const pz = -0.08 + probeMorph * 0.52;
    const probeProj = project3D(px, py, pz, w, h, manifoldShiftX);

    const neighborSet = new Set();
    let neighbors = [];
    if (probeAlpha > 0.02) {
      neighbors = [...pts3D]
        .map((p) => ({ ...p, dist: Math.hypot(p.x - px, p.y - py, p.z - pz) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 5);
      neighbors.forEach((n) => neighborSet.add(n.idx));

      // Sequentially growing solid neighbor rays (NO sudden pop!)
      const isAI = probeType === 'ai';
      neighbors.forEach((n, ni) => {
        const segP = easeOutCubic(Math.max(0, Math.min(1, rayProg * 1.45 - ni * 0.08)));
        if (segP <= 0.01) return;
        const ex = probeProj.sx + (n.sx - probeProj.sx) * segP;
        const ey = probeProj.sy + (n.sy - probeProj.sy) * segP;
        ctx.beginPath();
        ctx.moveTo(probeProj.sx, probeProj.sy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = isAI
          ? `rgba(200, 90, 50, ${(0.58 * probeAlpha).toFixed(3)})`
          : `rgba(5, 150, 105, ${(0.58 * probeAlpha).toFixed(3)})`;
        ctx.lineWidth = 1.45;
        ctx.stroke();
      });
    }

    // Depth-sorted real embeddings
    pts3D.sort((a, b) => b.z - a.z);
    pts3D.forEach((p) => {
      if (p.enterP <= 0.01) return;
      const isNbr = neighborSet.has(p.idx) && rayProg > 0.25;
      const nbrMix = isNbr ? Math.min(1, (rayProg - 0.25) / 0.5) * probeAlpha : 0;
      const baseR = p.isOuter ? 3.2 : 3.9;
      const r = Math.max(2.4, (baseR + nbrMix * 1.4) * (p.scale / 82));

      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      if (nbrMix > 0.15) {
        const cr = Math.round(48 + (0 - 48) * nbrMix);
        const cg = Math.round(96 + (113 - 96) * nbrMix);
        const cb = Math.round(134 + (227 - 134) * nbrMix);
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, 0.96)`;
      } else {
        const baseA = p.isOuter ? 0.5 : 0.84;
        const alpha = Math.max(0.15, Math.min(0.92, baseA - p.z * 0.12)) * p.enterP;
        ctx.fillStyle = `rgba(48, 96, 134, ${alpha.toFixed(3)})`;
      }
      ctx.fill();
    });

    // Smoothly fading & pulsing test probe
    if (probeAlpha > 0.02) {
      const isAI = probeType === 'ai';
      const pulse = 1 + Math.sin(now * 0.004) * 0.14;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, probeAlpha));

      ctx.beginPath();
      ctx.arc(probeProj.sx, probeProj.sy, 14 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = isAI ? 'rgba(200, 90, 50, 0.14)' : 'rgba(5, 150, 105, 0.14)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(probeProj.sx, probeProj.sy, 6.6, 0, Math.PI * 2);
      ctx.fillStyle = isAI ? '#c85a32' : '#059669';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      const lx = Math.max(16, Math.min(w - 115, probeProj.sx + 12));
      const ly = Math.max(24, Math.min(h - 24, probeProj.sy - 8));
      ctx.font = '600 12px "Inter", sans-serif';
      ctx.fillStyle = '#1d1d1f';
      ctx.fillText(isAI ? 'Test video' : 'Real test video', lx, ly);
      ctx.restore();
    }

    // Smoothly sliding/growing calibration card in Stage 3!
    drawCalibrationCard(calAlpha, calBarProg);

    requestAnimationFrame(render);
  }

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    yaw += (e.clientX - lastX) * 0.008 / layoutScale();
    pitch = Math.max(-1.05, Math.min(0.28, pitch + (e.clientY - lastY) * 0.006 / layoutScale()));
    lastX = e.clientX; lastY = e.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => { dragging = false; });

  window.addEventListener('resize', resize);
  resize();
  updateUI();
  requestAnimationFrame(render);
}

    return { initReference3D };
  })();

  const { initBenchmarks, initWhyCharts } = (function () {
    const { BENCHMARKS, FIG3_DATA, FIG4_PARTITIONS, TABLE4_ABLATION, TABLE5_SCORERS, TABLE_S5_REFSIZE } = __data;
// ============================================================================
// Sections 5 & 6: Main Benchmark Tables (CENTER-ALIGNED EQUAL COLUMNS · Weak -> Strong)
// + GPU-Composited Native-Refresh-Rate (120Hz/144Hz/240Hz) Infinite Ablations Marquee
// + ALL-BLUE Table 5 (Zero dull grey!) + Clickable Scorer Pills
// + Rich Interactive Hover Detail Tooltips Across ALL 6 Ablation & Design-Choice Cards!
// ============================================================================

const TABLE_S5_BACC = [82.73, 83.63, 85.72, 87.16, 87.05, 87.29]; // Real Supplement Table S5 bAcc (%)

function initBenchmarks() {
  const summaryCols = document.querySelectorAll('.ctable-col');
  const titleEl = document.getElementById('benchTitle');
  const subEl = document.getElementById('benchSub');
  const paperLink = document.getElementById('benchPaperLink');
  const filterWrap = document.getElementById('benchCategoryFilters');
  const tableEl = document.getElementById('benchTable');
  if (!tableEl) return;

  let activeSuite = 'open';
  let activeCategory = 'All';
  let sortCol = 'mean';
  let sortDir = 'asc';

  const getSuite = () => BENCHMARKS[activeSuite];

  function renderFilters() {
    const suite = getSuite();
    filterWrap.innerHTML = '';
    suite.categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `seg-item${activeCategory === cat ? ' active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderFilters();
        renderTable();
      });
      filterWrap.appendChild(btn);
    });
  }

  function renderTable() {
    const suite = getSuite();
    const allMeans = [...new Set(suite.rows.map((r) => r.mean))].sort((a, b) => b - a);
    const colTops = suite.columns.map((_, ci) => {
      const s = [...suite.rows.map((r) => r.scores[ci])].sort((a, b) => b - a);
      return { best: s[0], second: s.find((v) => v < s[0]) ?? s[1] };
    });

    const others = suite.rows
      .filter((r) => r.cat !== 'Ours' && (activeCategory === 'All' || r.cat === activeCategory))
      .sort((a, b) => {
        const va = sortCol === 'mean' ? a.mean : a.scores[sortCol];
        const vb = sortCol === 'mean' ? b.mean : b.scores[sortCol];
        return sortDir === 'asc' ? va - vb : vb - va;
      });
    const oursRow = suite.rows.find((r) => r.cat === 'Ours');
    const rows = oursRow ? [...others, oursRow] : others;

    const numCols = suite.columns.length;
    const perColWidth = numCols <= 4 ? '148px' : numCols <= 11 ? '68px' : '78px';
    const totalMinW = 112 + 72 + numCols * parseInt(perColWidth, 10);
    tableEl.style.minWidth = `${totalMinW}px`;

    const colgroup = `<colgroup>
      <col style="width:112px" />
      <col style="width:72px" />
      ${suite.columns.map(() => `<col style="width:${perColWidth}" />`).join('')}
    </colgroup>`;

    const arr = (k) => (sortCol === k ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '');
    const thead = `<thead><tr>
      <th class="sticky-1">Method</th>
      <th class="sticky-2"><button type="button" class="sort-btn" data-sort="mean">Mean${arr('mean')}</button></th>
      ${suite.columns.map((c, i) => `<th><button type="button" class="sort-btn" data-sort="${i}">${c}${arr(i)}</button></th>`).join('')}
    </tr></thead>`;

    let tbody = '<tbody>';
    rows.forEach((r) => {
      const isOurs = r.cat === 'Ours';
      const mCls = r.mean === allMeans[0] ? 'cell-best' : r.mean === allMeans[1] ? 'cell-second' : '';
      tbody += `<tr class="${isOurs ? 'row-ours' : ''}">
        <td class="sticky-1">${r.method}</td>
        <td class="sticky-2 ${mCls}">${r.mean.toFixed(2)}</td>
        ${r.scores.map((v, i) => `<td class="${v === colTops[i].best ? 'cell-best' : v === colTops[i].second ? 'cell-second' : ''}">${v.toFixed(2)}</td>`).join('')}
      </tr>`;
    });
    tbody += '</tbody>';
    tableEl.innerHTML = colgroup + thead + tbody;

    tableEl.querySelectorAll('.sort-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sort === 'mean' ? 'mean' : Number(btn.dataset.sort);
        if (sortCol === key) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        else { sortCol = key; sortDir = 'asc'; }
        renderTable();
      });
    });
  }

  function switchSuite(key) {
    activeSuite = key;
    activeCategory = 'All';
    sortCol = 'mean';
    sortDir = 'asc';
    const suite = getSuite();

    summaryCols.forEach((c) => c.classList.toggle('active', c.dataset.bench === key));
    titleEl.textContent = suite.title;
    subEl.textContent = suite.subtitle;
    if (paperLink) {
      paperLink.textContent = `${suite.paperRef} ›`;
      paperLink.href = suite.paperHref;
    }

    renderFilters();
    renderTable();
  }

  summaryCols.forEach((c) => c.addEventListener('click', () => switchSuite(c.dataset.bench)));
  switchSuite('open');
}

// ============================================================================
// GPU-Composited Native-Hz (120Hz/144Hz/240Hz) Interactive Ablations Marquee
// ============================================================================
function initWhyCharts() {
  const track = document.getElementById('whyTrack');
  if (!track) return;
  const wrap = track.parentElement;

  const originals = [...track.querySelectorAll('.wtile')];
  originals.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.dataset.clone = 'true';
    track.appendChild(clone);
  });

  const allCards = [...track.querySelectorAll('.wtile')];
  const items = allCards.map((card) => {
    const canvas = card.querySelector('canvas[data-chart]');
    return {
      card,
      canvas,
      ctx: canvas ? canvas.getContext('2d') : null,
      type: canvas ? canvas.dataset.chart : '',
      w: 0, h: 0, left: 0, width: 448
    };
  });

  let loopWidth = 2800;
  let viewportW = window.innerWidth || 1360;
  let sectionInView = true;

  function syncLayout() {
    viewportW = wrap ? wrap.clientWidth : (window.innerWidth || 1360);
    if (allCards.length >= originals.length * 2) {
      loopWidth = allCards[originals.length].offsetLeft - allCards[0].offsetLeft;
    }
    const dpr = canvasPixelRatio();
    items.forEach((it) => {
      it.left = it.card.offsetLeft;
      it.width = it.card.offsetWidth;
      if (it.canvas && it.ctx) {
        const w = it.canvas.clientWidth;
        const h = it.canvas.clientHeight;
        if (w > 20 && h > 20) {
          it.w = w; it.h = h;
          const pw = Math.floor(w * dpr), ph = Math.floor(h * dpr);
          if (it.canvas.width !== pw || it.canvas.height !== ph) {
            it.canvas.width = pw; it.canvas.height = ph;
          }
          it.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }
    });
  }

  const ro = new ResizeObserver(syncLayout);
  if (wrap) ro.observe(wrap);
  ro.observe(track);
  new IntersectionObserver((es) => {
    sectionInView = es[0]?.isIntersecting ?? true;
  }, { rootMargin: '160px' }).observe(wrap || track);
  setTimeout(syncLayout, 50);

  // ---- INTERACTIVE STATE FOR ALL 6 CARDS! ----
  const sortedT4 = [...TABLE4_ABLATION].sort((a, b) => a.auc - b.auc);
  const t5Heads = [
    { name: 'MLP', values: [81.79, 88.73, 90.18, 92.82, 95.26] },
    { name: 'Linear', values: [90.64, 90.38, 91.50, 94.08, 95.32] },
    { name: 'Linear SVM', values: [83.26, 90.17, 91.33, 94.21, 95.79] }
  ];
  const t5Scorers = ['Direct', 'GMM', 'K-Means', 'KNN', 'LOF-5'];
  const t5Palette = ['#60a5fa', '#3b82f6', '#2563eb', '#0284c7', '#0071e3']; // ALL-BLUE spectrum!
  const t5CurVals = t5Heads.map((h) => h.values[4]);

  let t4HoverRow = -1;
  let t5LockedScorer = -1; // -1 = auto-cycle; 0..4 = user clicked scorer pill!
  let t5HoverHead = -1;
  let fig3HoverIdx = -1;
  let fig4HoverIdx = -1;
  let s2HoverPair = -1;    // 0 = Pooled, 1 = Worst-Gen
  let s5HoverIdx = -1;

  // Bind rich pointermove + click interactivity on all 12 canvases (originals + seamless clones!)
  items.forEach((it) => {
    if (!it.canvas) return;
    const c = it.canvas;

    if (it.type === 'table4') {
      c.addEventListener('pointermove', (e) => {
        const point = layoutPoint(e, c);
        const my = point.y;
        const padT = 18, padB = 26;
        if (my >= padT && my <= point.height - padB) {
          t4HoverRow = Math.max(0, Math.min(sortedT4.length - 1, Math.floor(((my - padT) / (point.height - padT - padB)) * sortedT4.length)));
        } else { t4HoverRow = -1; }
      });
      c.addEventListener('pointerleave', () => { t4HoverRow = -1; });
    } else if (it.type === 'table5') {
      c.addEventListener('click', (e) => {
        const point = layoutPoint(e, c);
        const mx = point.x, my = point.y;
        if (my <= 32) {
          const idx = Math.max(0, Math.min(4, Math.floor((mx / point.width) * 5)));
          t5LockedScorer = idx;
        }
      });
      c.addEventListener('pointermove', (e) => {
        const point = layoutPoint(e, c);
        const my = point.y;
        const padT = 54, padB = 42;
        if (my >= padT && my <= point.height - padB) {
          t5HoverHead = Math.max(0, Math.min(2, Math.floor(((my - padT) / (point.height - padT - padB)) * 3)));
        } else { t5HoverHead = -1; }
      });
      c.addEventListener('pointerleave', () => { t5HoverHead = -1; });
    } else if (it.type === 'fig3') {
      c.addEventListener('pointermove', (e) => {
        const point = layoutPoint(e, c);
        const padL = 40, padR = 46;
        const u = Math.max(0, Math.min(1, (point.x - padL) / Math.max(1, point.width - padL - padR)));
        fig3HoverIdx = Math.round(u * (FIG3_DATA.length - 1));
      });
      c.addEventListener('pointerleave', () => { fig3HoverIdx = -1; });
    } else if (it.type === 'fig4') {
      c.addEventListener('pointermove', (e) => {
        const point = layoutPoint(e, c);
        const padL = 38, padR = 10;
        const u = (point.x - padL) / Math.max(1, point.width - padL - padR);
        if (u >= 0 && u <= 1) fig4HoverIdx = Math.min(FIG4_PARTITIONS.length - 1, Math.floor(u * FIG4_PARTITIONS.length));
        else fig4HoverIdx = -1;
      });
      c.addEventListener('pointerleave', () => { fig4HoverIdx = -1; });
    } else if (it.type === 'tableS2') {
      c.addEventListener('pointermove', (e) => {
        const point = layoutPoint(e, c);
        const my = point.y;
        s2HoverPair = my < point.height * 0.48 ? 0 : 1;
      });
      c.addEventListener('pointerleave', () => { s2HoverPair = -1; });
    } else if (it.type === 'tableS5') {
      c.addEventListener('pointermove', (e) => {
        const point = layoutPoint(e, c);
        const padL = 38, padR = 18;
        const u = Math.max(0, Math.min(1, (point.x - padL) / Math.max(1, point.width - padL - padR)));
        s5HoverIdx = Math.round(u * (TABLE_S5_REFSIZE.length - 1));
      });
      c.addEventListener('pointerleave', () => { s5HoverIdx = -1; });
    }
  });

  // Seamless GPU-composited sub-pixel translate3d offset + interactive horizontal drag & inertia!
  let offsetPx = 0;
  let hovered = false;
  let isDragging = false;
  let dragActive = false; // becomes true once horizontal movement exceeds 5px (keeps pill clicks crisp!)
  let dragStartX = 0;
  let dragStartOffset = 0;
  let lastDragX = 0;
  let lastDragTime = 0;
  let velocityPxPerSec = 0;
  let lastTs = performance.now();

  function wrapOffset(val) {
    if (loopWidth <= 100) return 0;
    return ((val % loopWidth) + loopWidth) % loopWidth;
  }

  function applyOffset() {
    track.style.transform = `translate3d(${-offsetPx.toFixed(3)}px, 0, 0)`;
  }

  const dragHost = wrap || track;

  dragHost.addEventListener('pointerenter', () => { hovered = true; });
  dragHost.addEventListener('pointerleave', () => {
    hovered = false;
    if (isDragging) {
      isDragging = false;
      dragActive = false;
      if (wrap) wrap.classList.remove('is-dragging');
    }
  });

  dragHost.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    dragActive = false;
    hovered = true;
    dragStartX = e.clientX;
    dragStartOffset = offsetPx;
    lastDragX = e.clientX;
    lastDragTime = performance.now();
    velocityPxPerSec = 0;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dxTotal = (e.clientX - dragStartX) / layoutScale();
    if (!dragActive && Math.abs(e.clientX - dragStartX) > 5) {
      dragActive = true;
      if (wrap) wrap.classList.add('is-dragging');
    }
    if (!dragActive) return;

    const now = performance.now();
    const dtMove = Math.max(0.004, (now - lastDragTime) / 1000);
    const stepDx = (e.clientX - lastDragX) / layoutScale();
    velocityPxPerSec = velocityPxPerSec * 0.45 + (-stepDx / dtMove) * 0.55;
    lastDragX = e.clientX;
    lastDragTime = now;

    offsetPx = wrapOffset(dragStartOffset - dxTotal);
    applyOffset();
  });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    if (wrap) wrap.classList.remove('is-dragging');
    // Swallow accidental click right after dragging so Table 5 scorer pills aren't mis-clicked
    if (dragActive) {
      const suppress = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      dragHost.addEventListener('click', suppress, { capture: true, once: true });
      setTimeout(() => dragHost.removeEventListener('click', suppress, { capture: true }), 40);
    }
    dragActive = false;
  }

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // Also support trackpad / Shift+Wheel horizontal scrubbing smoothly!
  dragHost.addEventListener('wheel', (e) => {
    const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (Math.abs(horiz) > 1) {
      e.preventDefault();
      offsetPx = wrapOffset(offsetPx + horiz);
      velocityPxPerSec = 0;
      applyOffset();
    }
  }, { passive: false });

  // Helper: sleek bottom detail bar inside each interactive canvas
  function drawDetailFooter(ctx, w, h, text) {
    ctx.fillStyle = '#f0f7ff';
    ctx.beginPath(); ctx.roundRect(0, h - 22, w, 22, 8); ctx.fill();
    ctx.fillStyle = '#0071e3';
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, w * 0.5, h - 8);
    ctx.textAlign = 'left';
  }

  // Card 1: Interactive Animated Paper Table 4 Module Progression Bars
  function drawTable4(ctx, w, h, now) {
    ctx.clearRect(0, 0, w, h);
    const cycle = (now * 0.00055) % (sortedT4.length + 2);
    const autoRow = cycle < 2 ? sortedT4.length - 1 : Math.floor(cycle - 2) % sortedT4.length;
    const activeRow = t4HoverRow >= 0 ? t4HoverRow : autoRow;

    const padT = 18, padB = 28;
    const rowH = (h - padT - padB) / sortedT4.length;
    const barX = 110, barW = w - barX - 64;

    ctx.fillStyle = '#86868b';
    ctx.font = '600 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('STS', 20, 11);
    ctx.fillText('CEA', 50, 11);
    ctx.fillText('RRS', 80, 11);
    ctx.textAlign = 'left';
    ctx.fillText('POOLED AUC (%)', barX, 11);

    sortedT4.forEach((row, i) => {
      const y = padT + i * rowH;
      const cy = y + rowH * 0.5;
      const isAct = i === activeRow;
      const isFinal = !!row.final;

      if (isAct || isFinal) {
        ctx.fillStyle = isAct ? 'rgba(0, 113, 227, 0.12)' : 'rgba(0, 113, 227, 0.05)';
        ctx.beginPath(); ctx.roundRect(0, y + 1, w, rowH - 2, 6); ctx.fill();
      }

      [row.sts, row.cea, row.rrs].forEach((on, ci) => {
        ctx.textAlign = 'center';
        ctx.fillStyle = on ? '#0071e3' : '#d2d2d7';
        ctx.font = `${on ? '700' : '400'} 10px "Inter", sans-serif`;
        ctx.fillText(on ? '✓' : '·', 20 + ci * 30, cy + 3.5);
      });

      const norm = (row.auc - 65) / (98 - 65);
      const pulse = isAct ? 1 + Math.sin(now * 0.006) * 0.018 : 1;
      const bw = Math.max(12, norm * barW * pulse);

      ctx.fillStyle = '#e8f1fb';
      ctx.beginPath(); ctx.roundRect(barX, cy - 4.5, barW, 9, 4.5); ctx.fill();
      ctx.fillStyle = isFinal ? '#0071e3' : isAct ? '#2997ff' : '#93c5fd';
      ctx.beginPath(); ctx.roundRect(barX, cy - 4.5, bw, 9, 4.5); ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = isFinal || isAct ? '#0071e3' : '#1d1d1f';
      ctx.font = `${isFinal || isAct ? '700' : '500'} 9.8px "JetBrains Mono", monospace`;
      ctx.fillText(`${row.auc.toFixed(2)}%`, w - 6, cy + 3.5);
    });

    const cur = sortedT4[activeRow];
    const mods = [cur.sts && 'STS', cur.cea && 'CEA', cur.rrs && 'RRS'].filter(Boolean).join(' + ') || 'Dense Baseline';
    drawDetailFooter(ctx, w, h, `#${cur.no} ${mods} · ${cur.auc.toFixed(2)}% (${cur.delta === '—' ? 'base' : `${cur.delta} pp`})`);
  }

  // Card 2: ALL-BLUE Interactive Head-Spread Convergence (ZERO dull grey! Clickable scorer pills!)
  function drawTable5(ctx, w, h, activeScorer) {
    ctx.clearRect(0, 0, w, h);
    const activeCol = t5Palette[activeScorer];

    // Clickable Blue Scorer Pills at top
    const pillW = (w - 16) / 5;
    t5Scorers.forEach((name, i) => {
      const px = i * (pillW + 4);
      const isOn = i === activeScorer;
      ctx.fillStyle = isOn ? activeCol : '#eef6ff';
      ctx.strokeStyle = isOn ? activeCol : 'rgba(0, 113, 227, 0.20)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(px, 2, pillW, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isOn ? '#ffffff' : '#0071e3';
      ctx.font = `${isOn ? '700' : '500'} 9.2px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(name, px + pillW * 0.5, 17);
    });

    const padL = 74, padR = 54, padT = 54, padB = 46;
    const plotW = w - padL - padR;
    const xMap = (v) => padL + ((v - 80) / 17.5) * plotW;

    [80, 85, 90, 95].forEach((tick) => {
      const tx = xMap(tick);
      ctx.strokeStyle = 'rgba(0, 113, 227, 0.10)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tx, padT - 6); ctx.lineTo(tx, h - padB); ctx.stroke();
      ctx.fillStyle = '#6088b5'; ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.fillText(`${tick}%`, tx, h - 30);
    });

    const minV = Math.min(...t5CurVals), maxV = Math.max(...t5CurVals);
    const xMin = xMap(minV), xMax = xMap(maxV);

    // Rich translucent blue spread ribbon at EVERY scorer stage (never grey!)
    ctx.fillStyle = 'rgba(0, 113, 227, 0.13)';
    ctx.beginPath();
    ctx.roundRect(xMin - 6, padT - 4, Math.max(12, xMax - xMin + 12), h - padT - padB + 4, 8);
    ctx.fill();

    const spread = maxV - minV;
    ctx.fillStyle = activeCol;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`Head spread: ${spread.toFixed(2)} pp`, Math.max(padL + 56, Math.min(w - padR - 50, (xMin + xMax) * 0.5)), 43);

    const rowH = (h - padT - padB) / 3;
    t5Heads.forEach((hd, i) => {
      const y = padT + i * rowH + rowH * 0.5;
      const px = xMap(t5CurVals[i]);
      const isHov = i === t5HoverHead;
      const isPeak = i === 2 && activeScorer === 4;

      if (isHov) {
        ctx.fillStyle = 'rgba(0, 113, 227, 0.07)';
        ctx.beginPath(); ctx.roundRect(2, y - rowH * 0.42, w - 4, rowH * 0.84, 8); ctx.fill();
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = isHov || isPeak ? '#0071e3' : '#1d1d1f';
      ctx.font = '600 11px "Inter", sans-serif';
      ctx.fillText(hd.name, padL - 10, y + 3.5);

      // Soft ice-blue rail track (NO grey!)
      ctx.strokeStyle = '#dcebfb'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();

      // Luminous blue progress fill
      ctx.strokeStyle = isPeak || isHov ? '#0071e3' : activeCol;
      ctx.lineWidth = isPeak || isHov ? 4.2 : 3.2;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(px, y); ctx.stroke();

      ctx.beginPath(); ctx.arc(px, y, isPeak || isHov ? 6.2 : 5.0, 0, Math.PI * 2);
      ctx.fillStyle = isPeak || isHov ? '#0071e3' : activeCol; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = isPeak || isHov ? '#0071e3' : '#1e3a5f';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`${t5CurVals[i].toFixed(2)}%`, w - padR + 8, y + 3.5);
    });

    if (t5HoverHead >= 0) {
      const hd = t5Heads[t5HoverHead];
      const delta = hd.values[activeScorer] - hd.values[0];
      drawDetailFooter(ctx, w, h, `${hd.name} + ${t5Scorers[activeScorer]}: ${hd.values[activeScorer].toFixed(2)}% (${delta >= 0 ? '+' : ''}${delta.toFixed(2)} pp vs Direct)`);
    } else {
      drawDetailFooter(ctx, w, h, `${t5Scorers[activeScorer]} · Range ${minV.toFixed(2)}%–${maxV.toFixed(2)}% · Click any scorer pill`);
    }
  }

  // Card 3: Interactive Fig. 3 Token Budget Scanner
  function drawFig3(ctx, w, h, now) {
    ctx.clearRect(0, 0, w, h);
    const pad = { l: 40, r: 46, t: 28, b: 44 };
    const plotW = w - pad.l - pad.r, plotH = h - pad.t - pad.b;
    const x = (i) => pad.l + (i / (FIG3_DATA.length - 1)) * plotW;
    const yA = (v) => pad.t + ((96.5 - v) / (96.5 - 89.5)) * plotH;
    const yM = (v) => pad.t + ((60 - v) / (60 - 28)) * plotH;

    ctx.font = '600 10px "Inter", sans-serif';
    ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(pad.l, 11); ctx.lineTo(pad.l + 14, 11); ctx.stroke();
    ctx.fillStyle = '#1d1d1f'; ctx.fillText('Regional Top-K AUC', pad.l + 19, 14.5);

    ctx.strokeStyle = '#80bfff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad.l + 144, 11); ctx.lineTo(pad.l + 158, 11); ctx.stroke();
    ctx.fillStyle = '#6e6e73'; ctx.font = '500 10px "Inter", sans-serif'; ctx.fillText('Uniform AUC', pad.l + 163, 14.5);

    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(pad.l + 244, 11); ctx.lineTo(pad.l + 258, 11); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillText('Latency (ms)', pad.l + 263, 14.5);

    [90, 93, 96].forEach((tk) => {
      const ty = yA(tk);
      ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.l, ty); ctx.lineTo(w - pad.r, ty); ctx.stroke();
      ctx.fillStyle = '#86868b'; ctx.font = '400 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'right'; ctx.fillText(`${tk}%`, pad.l - 7, ty + 3);
    });
    [30, 45, 60].forEach((m) => {
      ctx.fillStyle = '#86868b'; ctx.textAlign = 'left';
      ctx.fillText(`${m}ms`, w - pad.r + 7, yM(m) + 3);
    });

    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + plotH);
    grad.addColorStop(0, 'rgba(0, 113, 227, 0.16)');
    grad.addColorStop(1, 'rgba(0, 113, 227, 0)');
    ctx.beginPath();
    FIG3_DATA.forEach((d, i) => (i === 0 ? ctx.moveTo(x(i), yA(d.regAuc)) : ctx.lineTo(x(i), yA(d.regAuc))));
    ctx.lineTo(x(FIG3_DATA.length - 1), pad.t + plotH); ctx.lineTo(x(0), pad.t + plotH); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    ctx.beginPath();
    FIG3_DATA.forEach((d, i) => (i === 0 ? ctx.moveTo(x(i), yM(d.regMs)) : ctx.lineTo(x(i), yM(d.regMs))));
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);

    ctx.beginPath();
    FIG3_DATA.forEach((d, i) => (i === 0 ? ctx.moveTo(x(i), yA(d.uniAuc)) : ctx.lineTo(x(i), yA(d.uniAuc))));
    ctx.strokeStyle = '#80bfff'; ctx.lineWidth = 2; ctx.stroke();

    ctx.beginPath();
    FIG3_DATA.forEach((d, i) => (i === 0 ? ctx.moveTo(x(i), yA(d.regAuc)) : ctx.lineTo(x(i), yA(d.regAuc))));
    ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 2.6; ctx.stroke();

    const clock = (now * 0.00055) % (FIG3_DATA.length + 2);
    const autoIdx = clock < 2 ? 2 : Math.floor(clock - 2) % FIG3_DATA.length;
    const activeIdx = fig3HoverIdx >= 0 ? fig3HoverIdx : autoIdx;
    const activeD = FIG3_DATA[activeIdx];

    const sx = x(activeIdx), sy = yA(activeD.regAuc);
    ctx.strokeStyle = 'rgba(0, 113, 227, 0.34)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(sx, pad.t); ctx.lineTo(sx, pad.t + plotH); ctx.stroke(); ctx.setLineDash([]);

    ctx.beginPath(); ctx.arc(sx, sy, 7.5 + Math.sin(now * 0.006) * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 113, 227, 0.18)'; ctx.fill();

    FIG3_DATA.forEach((d, i) => {
      const px = x(i), py = yA(d.regAuc);
      const isAct = i === activeIdx;
      ctx.beginPath(); ctx.arc(px, py, isAct ? 5.2 : d.peak ? 4.4 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = isAct ? '#0071e3' : '#ffffff'; ctx.fill();
      ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 1.8; ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = isAct || d.peak ? '#1d1d1f' : '#86868b';
      ctx.font = `${isAct || d.peak ? '600' : '400'} 9.2px "JetBrains Mono", monospace`;
      ctx.fillText(d.label, px, h - 28);
    });

    const pillTxt = `${activeD.regAuc.toFixed(2)}% · ${activeD.regMs.toFixed(1)}ms`;
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    const tw = ctx.measureText(pillTxt).width + 14;
    const bx = Math.max(pad.l + 4, Math.min(w - pad.r - tw - 4, sx - tw * 0.5));
    const by = Math.max(pad.t + 2, sy - 27);
    ctx.fillStyle = '#0071e3';
    ctx.beginPath(); ctx.roundRect(bx, by, tw, 19, 9.5); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(pillTxt, bx + tw * 0.5, by + 12.5);

    drawDetailFooter(ctx, w, h, `${activeD.label} tokens (${activeD.share}) · Regional ${activeD.regAuc.toFixed(2)}% vs Uniform ${activeD.uniAuc.toFixed(2)}% · ${activeD.regMs.toFixed(2)} ms`);
  }

  // Card 4: Interactive Clean Full-Width Fig. 4 Spatial Partition Bars
  function drawFig4(ctx, w, h, now) {
    ctx.clearRect(0, 0, w, h);
    const pad = { l: 38, r: 10, t: 28, b: 48 };
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;
    const barSlot = plotW / FIG4_PARTITIONS.length;
    const yMap = (v) => pad.t + ((96.3 - v) / (96.3 - 93.0)) * plotH;

    [93.5, 94.5, 95.5].forEach((tk) => {
      const ty = yMap(tk);
      ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.l, ty); ctx.lineTo(w - pad.r, ty); ctx.stroke();
      ctx.fillStyle = '#86868b'; ctx.font = '400 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right'; ctx.fillText(`${tk.toFixed(1)}%`, pad.l - 6, ty + 3);
    });

    ctx.strokeStyle = '#d2d8e2'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b); ctx.stroke();

    const phase = (now * 0.00055) % (FIG4_PARTITIONS.length + 2);
    const autoIdx = phase < 2 ? 5 : Math.floor(phase - 2) % FIG4_PARTITIONS.length;
    const activeIdx = fig4HoverIdx >= 0 ? fig4HoverIdx : autoIdx;

    FIG4_PARTITIONS.forEach((p, i) => {
      const bw = Math.min(28, barSlot - 8);
      const bx = pad.l + i * barSlot + (barSlot - bw) * 0.5;
      const baseTop = yMap(p.auc);
      const wave = i === activeIdx ? Math.sin(now * 0.006) * 2.2 : 0;
      const by = baseTop - Math.max(0, wave);
      const bh = Math.max(10, (h - pad.b) - by);
      const isAct = i === activeIdx;

      ctx.fillStyle = p.peak ? '#0071e3' : isAct ? '#3b99fc' : '#c7ddf8';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, [6, 6, 2, 2]); ctx.fill();

      if (p.peak || isAct || i === 0) {
        ctx.fillStyle = p.peak || isAct ? '#0071e3' : '#515b6d';
        ctx.font = `${p.peak || isAct ? '700' : '600'} 9px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(p.auc.toFixed(2), bx + bw * 0.5, by - 6);
      }

      ctx.fillStyle = p.peak || isAct ? '#1d1d1f' : '#86868b';
      ctx.font = `${p.peak || isAct ? '600' : '400'} 9.2px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(p.label, bx + bw * 0.5, h - 30);
    });

    const curP = FIG4_PARTITIONS[activeIdx];
    const diff = curP.auc - 93.75;
    drawDetailFooter(ctx, w, h, `Partition ${curP.label} · ${curP.auc.toFixed(2)}% AUC (${diff >= 0 ? '+' : ''}${diff.toFixed(2)} pp vs 1×1)`);
  }

  // Card 5: Interactive Table S2 Q-Former vs Mean Readout (Proportional Full-Height Layout!)
  function drawTableS2(ctx, w, h, now) {
    ctx.clearRect(0, 0, w, h);
    const cycle = (now % 4600) / 4600;
    const grow = cycle < 0.25 ? 1 - Math.pow(1 - cycle / 0.25, 3) : 1;
    const shimmer = (now % 2400) / 2400;
    const maxBarW = w - 68;
    const availH = h - 30;
    const divY = Math.round(availH * 0.50);
    const yPair0 = Math.round(availH * 0.12);
    const yPair1 = Math.round(divY + availH * 0.13);
    const barGap = Math.max(11, Math.round(availH * 0.062));
    const hBase = Math.max(15, Math.min(19, Math.round(availH * 0.082)));
    const hOurs = Math.max(18, Math.min(22, Math.round(availH * 0.098)));

    const drawPair = (pairIdx, y0, title, baseVal, oursVal, deltaStr) => {
      const isHov = s2HoverPair === pairIdx;
      const boxH = barGap + hBase + 8 + hOurs + 24;
      if (isHov) {
        ctx.fillStyle = 'rgba(0, 113, 227, 0.05)';
        ctx.beginPath(); ctx.roundRect(-4, y0 - 15, w + 8, boxH, 10); ctx.fill();
      }
      ctx.fillStyle = isHov ? '#0071e3' : '#6e6e73';
      ctx.font = '600 9.4px "JetBrains Mono", monospace';
      ctx.fillText(title, 0, y0);

      ctx.fillStyle = '#f0f7ff';
      ctx.beginPath(); ctx.roundRect(w - 76, y0 - 11.5, 76, 18, 9); ctx.fill();
      ctx.fillStyle = '#0071e3'; ctx.font = '600 9.2px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(deltaStr, w - 38, y0 + 0.5); ctx.textAlign = 'left';

      const yBase = y0 + barGap;
      const wBase = (baseVal / 100) * maxBarW * grow;
      ctx.fillStyle = '#cbdcf2';
      ctx.beginPath(); ctx.roundRect(0, yBase, wBase, hBase, hBase * 0.5); ctx.fill();
      ctx.fillStyle = '#6080a5'; ctx.font = '500 10.2px "JetBrains Mono", monospace';
      ctx.fillText(`${baseVal.toFixed(2)}%`, wBase + 8, yBase + hBase * 0.72);

      const yOurs = yBase + hBase + 9;
      const wOurs = (oursVal / 100) * maxBarW * grow;
      ctx.fillStyle = '#0071e3';
      ctx.beginPath(); ctx.roundRect(0, yOurs, wOurs, hOurs, hOurs * 0.5); ctx.fill();

      if (wOurs > 30) {
        ctx.save();
        ctx.beginPath(); ctx.roundRect(0, yOurs, wOurs, hOurs, hOurs * 0.5); ctx.clip();
        const sx = shimmer * (wOurs + 60) - 30;
        const sg = ctx.createLinearGradient(sx - 24, 0, sx + 24, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.34)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg; ctx.fillRect(sx - 24, yOurs, 48, hOurs);
        ctx.restore();
      }
      ctx.fillStyle = '#0071e3'; ctx.font = '700 10.8px "JetBrains Mono", monospace';
      ctx.fillText(`${oursVal.toFixed(2)}%`, wOurs + 8, yOurs + hOurs * 0.72);
    };

    drawPair(0, yPair0, 'POOLED AUC · MEAN vs Q-FORMER', 76.26, 95.79, '+19.54 pp');
    ctx.strokeStyle = '#eceff4'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, divY); ctx.lineTo(w, divY); ctx.stroke();
    drawPair(1, yPair1, 'WORST-GENERATOR AUC', 66.01, 91.42, '+25.41 pp');

    const footText = s2HoverPair === 1
      ? 'Worst unseen generator: 66.01% (Mean) → 91.42% (Q-Former · +25.41 pp)'
      : 'Balanced Acc (bAcc): 60.22% (Mean) → 87.29% (Q-Former · +27.07 pp)';
    drawDetailFooter(ctx, w, h, footText);
  }

  // Card 6: Interactive Table S5 Compact Reference Bank Curve
  function drawTableS5(ctx, w, h, now) {
    ctx.clearRect(0, 0, w, h);
    const pad = { l: 38, r: 18, t: 28, b: 48 };
    const plotW = w - pad.l - pad.r, plotH = h - pad.t - pad.b;
    const x = (i) => pad.l + (i / (TABLE_S5_REFSIZE.length - 1)) * plotW;
    const y = (v) => pad.t + ((96.3 - v) / (96.3 - 93.5)) * plotH;

    ctx.fillStyle = 'rgba(0, 113, 227, 0.08)';
    ctx.beginPath();
    ctx.roundRect(x(3), pad.t, x(TABLE_S5_REFSIZE.length - 1) - x(3), plotH, 6);
    ctx.fill();

    ctx.fillStyle = '#0071e3';
    ctx.font = '600 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PLATEAU (≥28.6%)', (x(3) + x(TABLE_S5_REFSIZE.length - 1)) * 0.5, pad.t + plotH - 9);

    [94, 95, 96].forEach((tk) => {
      const ty = y(tk);
      ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.l, ty); ctx.lineTo(w - pad.r, ty); ctx.stroke();
      ctx.fillStyle = '#86868b'; ctx.font = '400 9.2px "JetBrains Mono", monospace';
      ctx.textAlign = 'right'; ctx.fillText(`${tk}%`, pad.l - 6, ty + 3);
    });

    ctx.beginPath();
    TABLE_S5_REFSIZE.forEach((d, i) => (i === 0 ? ctx.moveTo(x(i), y(d.auc)) : ctx.lineTo(x(i), y(d.auc))));
    ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 2.5; ctx.stroke();

    // Tracer bead snaps directly to hovered point OR glides along curve!
    let activeIdx = 3;
    if (s5HoverIdx >= 0) {
      activeIdx = s5HoverIdx;
      const hx = x(activeIdx), hy = y(TABLE_S5_REFSIZE[activeIdx].auc);
      ctx.strokeStyle = 'rgba(0, 113, 227, 0.34)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(hx, pad.t); ctx.lineTo(hx, pad.t + plotH); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(hx, hy, 8, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0, 113, 227, 0.22)'; ctx.fill();
    } else {
      const prog = ((now * 0.00045) % 1) * (TABLE_S5_REFSIZE.length - 1);
      const seg = Math.min(TABLE_S5_REFSIZE.length - 2, Math.floor(prog));
      const frac = prog - seg;
      const bx = x(seg) + (x(seg + 1) - x(seg)) * frac;
      const by = y(TABLE_S5_REFSIZE[seg].auc) + (y(TABLE_S5_REFSIZE[seg + 1].auc) - y(TABLE_S5_REFSIZE[seg].auc)) * frac;
      ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fillStyle = 'rgba(212, 93, 42, 0.22)'; ctx.fill();
      ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, Math.PI * 2); ctx.fillStyle = '#d45d2a'; ctx.fill();
      activeIdx = Math.round(prog);
    }

    ctx.beginPath(); ctx.arc(x(3), y(95.91), 7.5 + Math.sin(now * 0.006) * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 113, 227, 0.16)'; ctx.fill();

    TABLE_S5_REFSIZE.forEach((d, i) => {
      const isFocus = i === activeIdx || d.count === 4000;
      ctx.beginPath(); ctx.arc(x(i), y(d.auc), i === activeIdx ? 5.2 : d.count === 4000 ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = isFocus ? '#0071e3' : '#ffffff'; ctx.fill();
      ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 1.8; ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = isFocus ? '#1d1d1f' : '#86868b';
      ctx.font = `${isFocus ? '600' : '400'} 9.2px "JetBrains Mono", monospace`;
      ctx.fillText(d.label, x(i), h - 30);
    });

    const dCur = TABLE_S5_REFSIZE[activeIdx];
    ctx.fillStyle = '#0071e3'; ctx.font = '600 9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(`${dCur.auc.toFixed(2)}% @ ${dCur.label}`, Math.max(pad.l + 36, Math.min(w - pad.r - 36, x(activeIdx))), y(dCur.auc) - 10);

    drawDetailFooter(ctx, w, h, `${dCur.count.toLocaleString()} clips (${dCur.share}) · AUC ${dCur.auc.toFixed(2)}% · bAcc ${TABLE_S5_BACC[activeIdx].toFixed(2)}% · FPR ${dCur.fpr.toFixed(2)}%`);
  }

  // Native-Refresh-Rate (60–240Hz) GPU Compositor Loop
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (sectionInView) {
      if (!isDragging && loopWidth > 100) {
        if (Math.abs(velocityPxPerSec) > 4) {
          offsetPx = wrapOffset(offsetPx + velocityPxPerSec * dt);
          velocityPxPerSec *= Math.exp(-5.2 * dt);
          if (Math.abs(velocityPxPerSec) <= 4) velocityPxPerSec = 0;
          applyOffset();
        } else if (!hovered) {
          offsetPx = wrapOffset(offsetPx + 46 * dt);
          applyOffset();
        }
      }

      const t5Phase = (now * 0.00042) % 6.5;
      const autoScorer = t5Phase >= 4 ? 4 : Math.floor(t5Phase);
      const activeScorer = t5LockedScorer >= 0 ? t5LockedScorer : autoScorer;
      const t5Alpha = 1 - Math.exp(-6.0 * dt);
      for (let i = 0; i < 3; i++) {
        t5CurVals[i] += (t5Heads[i].values[activeScorer] - t5CurVals[i]) * t5Alpha;
      }

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.ctx || it.w < 20) continue;
        const screenL = it.left - offsetPx;
        const screenR = screenL + it.width;
        if (screenR < -120 || screenL > viewportW + 120) continue;

        if (it.type === 'table4') drawTable4(it.ctx, it.w, it.h, now);
        else if (it.type === 'table5') drawTable5(it.ctx, it.w, it.h, activeScorer);
        else if (it.type === 'fig3') drawFig3(it.ctx, it.w, it.h, now);
        else if (it.type === 'fig4') drawFig4(it.ctx, it.w, it.h, now);
        else if (it.type === 'tableS2') drawTableS2(it.ctx, it.w, it.h, now);
        else if (it.type === 'tableS5') drawTableS5(it.ctx, it.w, it.h, now);
      }
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

    return { initBenchmarks, initWhyCharts };
  })();

// ============================================================================
// Punctum v3 Main Entry — Smooth Reveals & Interactive Modules
// ============================================================================





function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

function initChrome() {
  document.querySelectorAll('a[href="#top"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  const revealEls = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  const copyBtn = document.getElementById('copyBibBtn');
  const bibEl = document.getElementById('bibtexCode');
  if (copyBtn && bibEl) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bibEl.textContent.trim());
        showToast('BibTeX copied');
      } catch {
        const sel = window.getSelection();
        if (!sel) return;
        const range = document.createRange();
        range.selectNodeContents(bibEl);
        sel.removeAllRanges();
        sel.addRange(range);
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } catch {
          // Keep the citation selected for manual copy.
        }
        if (copied) sel.removeAllRanges();
        showToast(copied ? 'BibTeX copied' : 'BibTeX selected for manual copy');
      }
    });
  }
}

function initHeroFlutedGlass() {
  const hero = document.getElementById('hero');
  const backdrop = document.getElementById('heroFlutedCard');
  const canvas = document.getElementById('heroFlutedCanvas');
  if (!hero || !backdrop || !canvas) return;
  const ctx = canvas.getContext('2d');

  // Compact offscreen airy aurora buffer refracted column-by-column through cylindrical vertical glass flutes!
  const buf = document.createElement('canvas');
  const bw = 280, bh = 140;
  buf.width = bw;
  buf.height = bh;
  const bctx = buf.getContext('2d');

  let cw = 1360, ch = 760, inView = true;
  let targetMx = 0, targetMy = 0, mx = 0, my = 0;

  function syncSize() {
    const rect = layoutSize(backdrop);
    const dpr = canvasPixelRatio();
    cw = rect.width;
    ch = rect.height;
    if (cw < 20 || ch < 20) return;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(syncSize).observe(backdrop);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => {
      inView = es[0]?.isIntersecting ?? true;
    }, { rootMargin: '120px' }).observe(hero);
  }
  syncSize();

  hero.addEventListener('pointermove', (e) => {
    const rect = hero.getBoundingClientRect();
    targetMx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetMy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { targetMx = 0; targetMy = 0; }, { passive: true });

  function drawPlume(cx, cy, rx, ry, rot, stops) {
    bctx.save();
    bctx.translate(cx * bw, cy * bh);
    bctx.rotate(rot);
    bctx.scale(rx * bw, ry * bh);
    const g = bctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    stops.forEach(([pos, col]) => g.addColorStop(pos, col));
    bctx.fillStyle = g;
    bctx.beginPath();
    bctx.arc(0, 0, 1, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }

  const startTs = performance.now();
  const fluteW = 14; // Matches CSS .hero-fluted-ribs 14px pitch!

  function render(now) {
    if (inView && cw > 20 && ch > 20) {
      const t = (now - startTs) / 1000;
      mx += (targetMx - mx) * 0.045;
      my += (targetMy - my) * 0.045;

      // 1. Paint airy high-key Apple-light glacial-blue + sakura-rose-pink + soft-periwinkle aurora field
      const base = bctx.createLinearGradient(0, 0, bw, bh * 0.9);
      base.addColorStop(0.00, '#daf0fd');
      base.addColorStop(0.28, '#eaf6ff');
      base.addColorStop(0.55, '#fdf2f8');
      base.addColorStop(0.82, '#edf5ff');
      base.addColorStop(1.00, '#f5faff');
      bctx.fillStyle = base;
      bctx.fillRect(0, 0, bw, bh);

      // Left silky glacial sky-cyan current (filling the left half of the 100svh cover)
      drawPlume(
        0.16 + Math.sin(t * 0.42) * 0.075 + mx * 0.04,
        0.48 + Math.cos(t * 0.34) * 0.08 + my * 0.03,
        0.32, 0.52, 0.12,
        [[0, 'rgba(56, 189, 248, 0.62)'], [0.48, 'rgba(125, 211, 252, 0.36)'], [1, 'rgba(125, 211, 252, 0)']]
      );

      // Soft periwinkle-indigo depth plume (center-right — airy version of the reference's cobalt contrast!)
      drawPlume(
        0.65 + Math.sin(t * 0.38 + 0.6) * 0.075 - mx * 0.04,
        0.50 + Math.cos(t * 0.30) * 0.08,
        0.26, 0.52, -0.10,
        [[0, 'rgba(99, 132, 245, 0.46)'], [0.50, 'rgba(147, 177, 253, 0.24)'], [1, 'rgba(147, 177, 253, 0)']]
      );

      // Hero luminous sakura-rose & coral-pink silk cloud sweeping right behind the full-screen centered title!
      drawPlume(
        0.46 + Math.sin(t * 0.50 + 0.3) * 0.10 + mx * 0.05,
        0.48 + Math.cos(t * 0.40 + 1.1) * 0.09 + my * 0.035,
        0.30, 0.44, 0.14 * Math.cos(t * 0.28),
        [[0, 'rgba(251, 113, 158, 0.58)'], [0.44, 'rgba(249, 168, 212, 0.42)'], [0.78, 'rgba(253, 186, 206, 0.16)'], [1, 'rgba(253, 186, 206, 0)']]
      );

      // Warm coral-peach-pink luminous ribbon gliding across the lower third of the 100svh opening cover
      drawPlume(
        0.42 + Math.cos(t * 0.54 + 2.0) * 0.12 + mx * 0.04,
        0.74 + Math.sin(t * 0.44) * 0.07,
        0.36, 0.26, 0.08,
        [[0, 'rgba(244, 114, 182, 0.52)'], [0.52, 'rgba(253, 164, 175, 0.30)'], [1, 'rgba(253, 164, 175, 0)']]
      );

      // Dreamy blush-pink & soft-lavender shimmer drifting across upper-center & right
      drawPlume(
        0.54 + Math.sin(t * 0.60 + 2.7) * 0.14 - mx * 0.03,
        0.24 + Math.cos(t * 0.48) * 0.07,
        0.28, 0.28, -0.08,
        [[0, 'rgba(244, 143, 197, 0.46)'], [0.55, 'rgba(232, 180, 248, 0.24)'], [1, 'rgba(232, 180, 248, 0)']]
      );

      // Subtle horizontal motion-blur streaks (blush rose + ice blue)
      drawPlume(
        0.36 + Math.sin(t * 0.66) * 0.15,
        0.40 + Math.cos(t * 0.42) * 0.05,
        0.38, 0.095, 0,
        [[0, 'rgba(255, 196, 216, 0.52)'], [0.55, 'rgba(253, 164, 175, 0.20)'], [1, 'rgba(253, 164, 175, 0)']]
      );
      drawPlume(
        0.82 + Math.cos(t * 0.44) * 0.08,
        0.58 + Math.sin(t * 0.36) * 0.08,
        0.28, 0.42, 0,
        [[0, 'rgba(125, 211, 252, 0.42)'], [0.55, 'rgba(249, 198, 224, 0.22)'], [1, 'rgba(186, 230, 253, 0)']]
      );

      // 2. Cylindrical Vertical Fluted Glass Optical Refraction Pass (column-by-column prism warp!)
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const cols = Math.ceil(cw / fluteW);
      const srcStep = (fluteW / cw) * bw;
      const sampleW = Math.min(bw * 0.12, srcStep * 1.95);

      for (let i = 0; i < cols; i++) {
        const dx = i * fluteW;
        const dw = Math.min(fluteW + 0.5, cw - dx);
        const normX = (dx + fluteW * 0.5) / cw;
        const prismShift = Math.sin(i * 0.52 + t * 0.28) * 1.15 + (mx * 1.8);
        let sx = normX * bw - sampleW * 0.42 + prismShift;
        sx = Math.max(0, Math.min(bw - sampleW, sx));
        ctx.drawImage(buf, sx, 0, sampleW, bh, dx, 0, dw, ch);
      }
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

document.addEventListener('DOMContentLoaded', () => {
  initChrome();
  initHeroFlutedGlass();
  initTokenExplorer();
  initHighlights();
  initEncoderStudio();
  initReference3D();
  initBenchmarks();
  initWhyCharts();
});

})();
