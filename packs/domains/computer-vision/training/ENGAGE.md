# Training internals

These are not a new library choice. `gas-cv-detection` and `gas-cv-segmentation` pick the model. `gas-cv-training` is the fine-tune loop.

| Skill | Use when |
|---|---|
| `gas-cv-detector-training` | Assigners, detection losses, NMS variants |
| `gas-cv-segmentation-training` | Pixel losses, ignore index, class IoU |
| `gas-cv-tracking-metrics` | HOTA, MOTA, IDF1, TrackEval |
