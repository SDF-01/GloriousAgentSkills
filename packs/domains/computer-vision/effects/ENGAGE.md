# Effects sub-pack

Visual effects on video the operator is allowed to process. These are not a new detector and not a face identifier.

| Skill | Use when |
|---|---|
| `gas-cv-silhouette-outline` | Draw a line just outside the exact outline of a moving person or object |
| `gas-cv-background-matting` | Replace the background with an alpha matte |
| `gas-cv-motion-trails` | A fading trail behind a tracked id |
| `gas-cv-object-highlight` | A translucent fill on an instance |

Pose skeletons stay in `gas-cv-pose`. Instance masks without the offset line stay in `gas-cv-segmentation`.
