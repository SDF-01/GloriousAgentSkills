# Improvement sub-pack

Use when a vision model and pipeline already exist. The job is to find the next real gain, not to replace the framework.

Start at `gas-cv-assess-existing`. Run changes through `gas-cv-improve-loop`. Encoder pretraining stays in `../foundation/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-cv-assess-existing` | First look at their repo, data, and metric. Writes a plan that names skills |
| `gas-cv-improve-loop` | One cycle: measure, hypothesize, experiment, evaluate, ship, monitor |
| `gas-cv-framework-map` | The same measurement on PyTorch, Ultralytics, MMDet, Transformers, or custom code |
| `gas-cv-error-analysis` | Per-class and per-slice errors |
| `gas-cv-failure-mining` | Cluster the mistakes and name the modes |
| `gas-cv-bottleneck-diagnosis` | Decide data versus model before a long train |
| `gas-cv-label-noise` | Find bad labels without deleting them blindly |
| `gas-cv-calibration` | Confidence versus accuracy, thresholds |
| `gas-cv-robustness` | Camera, blur, light, and resolution shift |
| `gas-cv-latency-accuracy` | Pareto of size, quantization, and tiles |
| `gas-cv-ablations` | One factor per run |
| `gas-cv-reproducibility` | A second machine can rerun the number |

Getting started for the teammate: `../GETTING-STARTED.md`.
