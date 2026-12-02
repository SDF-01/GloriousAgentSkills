# Tasks sub-pack

Skills for a system that already has a task model and a specific failure.

| Skill | Use when |
|---|---|
| `gas-cv-small-objects` | Small boxes are the missed slice. Tiling and image size |
| `gas-cv-video-data` | Frames from video may leak across splits |
| `gas-cv-class-imbalance` | A rare class is hidden by the mean metric |
| `gas-cv-domain-shift` | A new camera or site |
| `gas-cv-anomaly-detection` | Mostly normal images, few defects |
| `gas-cv-counting` | The product number is a count |
| `gas-cv-change-detection` | Two aligned images, mark what changed |
| `gas-cv-multi-label` | Several labels can be true on one image |
| `gas-cv-panoptic` | Thing instances and stuff classes, scored with PQ |
| `gas-cv-keypoint-training` | Train a keypoint model, not only run one |
| `gas-cv-multicamera-tracking` | One id across calibrated cameras |
| `gas-cv-reid` | Appearance match for products or vehicles, people only under the faces limits |
| `gas-cv-referring-seg` | A text phrase selects one mask |
| `gas-cv-fine-grained` | Sibling classes that differ by a small part |
| `gas-cv-few-shot` | N-way K-shot, prototype baseline first |
| `gas-cv-image-retrieval` | Gallery search and recall at K |
| `gas-cv-lane-detection` | Lane lines in a forward camera, no driving command |

Detection, segmentation, pose, OCR, faces, and tracking stay in the parent `../ENGAGE.md`. Geometry is `../geometry/ENGAGE.md`. Recipes are `../recipes/ENGAGE.md`.
