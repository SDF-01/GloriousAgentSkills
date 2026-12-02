---
name: cv-fm-router
description: Use when deciding which in-house vision foundation skill to open, including data, pretraining, distributed training, adaptation, eval gates, or the embeddings platform.
---

# Foundation router

If the user wants a full cycle, open `cv-foundation-flywheel` and stop reading here. Otherwise open one row.

| Ask | Skill |
|---|---|
| What should the encoder be, where does code live, how many GPUs | `cv-fm-architecture` |
| Can we download or ingest these images or videos | `cv-fm-data-sourcing` |
| Dedup, blur, NSFW, captions, mix weights | `cv-fm-data-curation` |
| Tars, WebDataset, data version pin | `cv-fm-data-shards` |
| MAE, DINO-style, CLIP-style, patch size | `cv-fm-pretraining` |
| torchrun, FSDP, DeepSpeed, resume, Slurm | `cv-fm-distributed-train` |
| Linear probe, detection head, LoRA, distill | `cv-fm-adaptation` |
| ImageNet, COCO, ADE20K, internal gate, model card | `cv-fm-evaluation` |
| Failures, human labels, registry, shadow, drift | `cv-fm-continuous-training` |
| Embeddings HTTP or batch feature job | `cv-fm-embeddings-platform` |
| Boxes, masks, OCR, pose with an existing library | `packs/domains/computer-vision/ENGAGE.md`, not this sub-pack |

Using a published DINOv2 or CLIP checkpoint for features is `cv-vision-language`. Training your own is this sub-pack.

Open one skill. Do not stack pretraining and a new data mixture and a new head in one iteration (`cv-foundation-flywheel`).
