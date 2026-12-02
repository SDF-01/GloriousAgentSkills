# Improvement sub-pack

Use when a vision model and pipeline already exist. The job is to find the next real gain, not to replace the framework.

Start at `cv-assess-existing`. Run changes through `cv-improve-loop`. Encoder pretraining stays in `../foundation/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `cv-assess-existing` | First look at their repo, data, and metric. Writes a plan that names skills |
| `cv-improve-loop` | One cycle: measure, hypothesize, experiment, evaluate, ship, monitor |
| `cv-framework-map` | The same measurement on PyTorch, Ultralytics, MMDet, Transformers, or custom code |
| `cv-error-analysis` | Per-class and per-slice errors |
| `cv-failure-mining` | Cluster the mistakes and name the modes |
| `cv-bottleneck-diagnosis` | Decide data versus model before a long train |
| `cv-label-noise` | Find bad labels without deleting them blindly |
| `cv-calibration` | Confidence versus accuracy, thresholds |
| `cv-robustness` | Camera, blur, light, and resolution shift |
| `cv-latency-accuracy` | Pareto of size, quantization, and tiles |
| `cv-ablations` | One factor per run |
| `cv-reproducibility` | A second machine can rerun the number |

Getting started for the teammate: `../GETTING-STARTED.md`.
