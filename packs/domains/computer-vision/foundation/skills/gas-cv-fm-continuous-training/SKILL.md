---
name: gas-cv-fm-continuous-training
description: Use for /gas-cv-fm-continuous-training. Use when closing the loop on an in-house vision model with production failures, active learning, a model registry, shadow or A/B deploy, and drift checks.
---

# Continuous training

This is the bookkeeping between iterations. The train command itself is `gas-cv-fm-distributed-train`. The decision to run it is `gas-cv-foundation-flywheel`.

## Failures

Log misses with a reason code: wrong class, missed small object, new camera, corrupt frame, drift. Store the image only if the privacy note allows (`gas-cv-labeling` and the ledger). A path plus a hash is enough when the pixels already live in the data lake.

Cap the queue. A million unreviewed frames is not a dataset.

## Active learning

Each cycle, add a bounded batch:

- uncertain: margin or entropy on the head you serve
- diverse: far from the embeddings you already labeled (`gas-cv-fm-data-curation` embedding step)
- balanced across reason codes

Send that batch to humans (`gas-cv-labeling`). Pseudo-labels do not skip the human for a gate set. The gate set is only human labels or a public val split.

## Cadence

Write it down, then follow it:

- adapt or distill on a schedule you can staff (for example a weekly head update)
- continued pretraining only when the ledger grew by a threshold you set, or a probe has been flat and the iteration sentence says more data

Do not pretrain because a dashboard looked idle.

## Registry

One row per checkpoint. MLflow is fine if it is already the store:

```python
import mlflow
mlflow.set_experiment("vision-foundation")
with mlflow.start_run():
    mlflow.log_param("data_version", data_version)
    mlflow.log_param("code_commit", commit)
    mlflow.log_metric("internal_probe", score)
```

Minimum columns if you do not have MLflow: id, parent id, data version, commit, eval json path, stage (`train`, `shadow`, `promoted`, `rejected`).

Promotion is a stage change after `gas-cv-fm-evaluation` passes and shadow holds. Training finished is not a stage change.

## Shadow and A/B

1. Shadow: the promoted model still answers. The candidate logs its output. Compare agreement and the internal slices.
2. A/B: only after shadow did not breach the gate. Split traffic on an account or camera id, not on a random frame from the same video (that leaks).
3. Rollback is the previous promoted id. Keep those weights.

## Drift

Watch, do not auto-retrain on a wiggle:

- mean embedding shift versus the promotion window
- prediction entropy
- input resolution and the fraction of decode failures

A threshold is a number you set from a quiet week of production, written in the suite. When it trips, open a flywheel iteration. Do not launch pretraining from the alert alone.

## Checklist

- [ ] Failure reasons are a fixed enum
- [ ] Human queue is capped
- [ ] Gate labels are human or a public val split
- [ ] Registry has data version and commit
- [ ] Shadow before A/B
- [ ] Rollback id still loads
