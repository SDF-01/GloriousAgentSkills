# Frontier model design

Read `../FRONTIER-RESEARCH.md` for the papers. Open one skill. A full pass is `gas-cv-frontier-design`. MAE, DINO-style, and CLIP-style runs that already have a config stay in `gas-cv-fm-pretraining`.

| Skill | Use when |
|---|---|
| `gas-cv-frontier-router` | You are not sure which design choice is open |
| `gas-cv-frontier-design` | The design doc before a cluster job |
| `gas-cv-siglip` | Sigmoid versus softmax contrastive loss |
| `gas-cv-jepa` | Predict latent blocks, not pixels |
| `gas-cv-dense-ssl` | A long teacher-student run is losing the dense map |
| `gas-cv-vit-registers` | High-norm tokens on background patches |
| `gas-cv-native-resolution` | Keep aspect ratio instead of a square resize |
| `gas-cv-vlm-design` | Encoder, connector, and a language model |
| `gas-cv-layer-align` | Which layer is the embedding |
| `gas-cv-visual-tokens` | Discrete codes versus continuous features |
| `gas-cv-data-filtering` | The filter is the experiment |
| `gas-cv-sam-engine` | A promptable-mask data loop |
| `gas-cv-token-merge` | Shorter sequences by merging tokens |
| `gas-cv-vision-moe` | Sparse experts |
| `gas-cv-video-world` | Action-free video pretraining, then a small action model |
| `gas-cv-frontier-eval` | Contamination and the full benchmark list |
| `gas-cv-vlm-grounding` | A fluent answer that is not on the image |
