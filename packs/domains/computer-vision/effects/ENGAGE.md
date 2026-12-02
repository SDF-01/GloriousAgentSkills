# Effects sub-pack

Visual effects on video the operator is allowed to process. These are not a new detector and not a face identifier.

| Skill | Use when |
|---|---|
| `gas-cv-silhouette-outline` | Draw a line just outside the exact outline of a moving person or object |
| `gas-cv-background-matting` | Replace the background with an alpha matte |
| `gas-cv-motion-trails` | A fading trail behind a tracked id |
| `gas-cv-object-highlight` | A translucent fill on an instance |
| `gas-cv-rotoscope` | A mask a person corrects over time |
| `gas-cv-pose-effect` | A graphic driven by keypoints |
| `gas-cv-ar-overlay` | A 3D graphic on a calibrated view |
| `gas-cv-style-transfer` | A restyle that is not a real photograph |
| `gas-cv-stabilize` | Reduce shake without bending the scene |
| `gas-cv-compositing` | Stack layers on one clock |

Pose skeletons stay in `gas-cv-pose`. Instance masks without the offset line stay in `gas-cv-segmentation`.
