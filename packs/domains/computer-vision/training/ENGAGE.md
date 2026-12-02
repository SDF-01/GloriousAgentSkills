# Training internals

These are not a new library choice. `gas-cv-detection` and `gas-cv-segmentation` pick the model. `gas-cv-training` is the fine-tune loop.

| Skill | Use when |
|---|---|
| `gas-cv-detector-training` | Assigners, detection losses, NMS variants |
| `gas-cv-segmentation-training` | Pixel losses, ignore index, class IoU |
| `gas-cv-tracking-metrics` | HOTA, MOTA, IDF1, TrackEval |
| `gas-cv-lr-schedule` | Warmup, cosine, or step, one change at a time |
| `gas-cv-optimizers` | AdamW or SGD, and weight decay |
| `gas-cv-ema` | EMA or SWA weights, without double-averaging |
| `gas-cv-semi-supervised` | Labeled loss plus confident unlabeled images |
| `gas-cv-tta` | Flips or scales at eval time |
| `gas-cv-curriculum` | An easier-to-harder order versus a shuffle |
| `gas-cv-regularization` | Weight decay, label smoothing, dropout, drop-path |
| `gas-cv-amp-debug` | NaNs or a gap under mixed precision |
| `gas-cv-loss-debug` | A term that is zero, NaN, or dominating |
| `gas-cv-overfit` | Memorization versus a leak versus underfitting |
