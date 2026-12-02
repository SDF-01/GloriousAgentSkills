# Vision foundation sub-pack

Use when the work is to build, pretrain, adapt, evaluate, and keep training an in-house vision encoder and the platform around it.

Off-the-shelf tools (OpenCV, YOLO, SAM, a public CLIP checkpoint) stay in the parent `../ENGAGE.md`. This sub-pack is the loop that produces your own weights.

## When to open this

User mentions a foundation model, pretraining, MAE, DINO, DINOv2-style training, CLIP training, ViT from scratch, WebDataset, FSDP, data engine, model registry, embeddings platform, or "keep training our vision model".

## One iteration

Open `cv-foundation-flywheel` and follow it. It points at the skill for each step. Do not start a cluster job from this file alone.

## Skills

| Order | Skill | Step |
|---|---|---|
| 0 | `cv-fm-router` | Which skill, if the flywheel is not the ask |
| 1 | `cv-fm-architecture` | Family, repo, compute cap |
| 2 | `cv-fm-data-sourcing` | License ledger and allowed downloads |
| 3 | `cv-fm-data-curation` | Dedup, quality, safety filters, mixture |
| 4 | `cv-fm-data-shards` | WebDataset version |
| 5 | `cv-fm-pretraining` | Objective and official recipe |
| 6 | `cv-fm-distributed-train` | Launch, checkpoint, resume |
| 7 | `cv-fm-evaluation` | Gates and model card |
| 8 | `cv-fm-adaptation` | Probe, head, LoRA, or distill |
| 9 | `cv-fm-embeddings-platform` | Serve vectors |
| 10 | `cv-fm-continuous-training` | Failures, registry, shadow, drift |

Downstream boxes, masks, and OCR still use the parent task skills. This sub-pack does not reimplement YOLO.

## Working rules

- Unknown license is not included. There is no "scrape first, check later".
- The first run is a small proxy on data you may use. Web-scale is a later iteration that survived the gates.
- Every promoted checkpoint has a data version, a code commit, and an eval file. A folder of weights is not a release.
- Do not invent loss curves, ImageNet scores, or dollar costs. Measure step time and read the invoice.
- People, NSFW, and document images are filtered or redacted before they enter pretraining. Face embeddings for identity are `cv-faces`, and only when that skill's limits allow it.
