# Computer vision domain

Use when building, training, evaluating, exporting, or serving computer vision systems: classic OpenCV, datasets, detection, segmentation, pose, OCR, tracking, depth, vision-language models, and edge or API deployment.

## When to open this first

User mentions computer vision, OpenCV, YOLO, Ultralytics, Detectron2, MMDetection, SAM, CLIP, DINOv2, timm, torchvision, MediaPipe, Albumentations, COCO, object detection, segmentation, pose, OCR, depth, point cloud, lidar, ONNX, TensorRT, Triton, DeepStream, OpenVINO, CoreML, TFLite, silhouette outline, consent, or a camera model pipeline.

Robot control loops, GPIO, and motor safety stay in `packs/domains/robotics/ENGAGE.md`. Algorithm choice that is not a vision model stays in `packs/domains/algorithms/ENGAGE.md`. Hot-path language tuning stays in `packs/domains/coding/ENGAGE.md`.

Invoke a skill with `/gas-cv-<topic>`. The command file is `.cursor/commands/gas-cv-<topic>.md`. The skill folder and frontmatter `name` are the same string without the slash.

## Load order

1. This file. Teammates with a repo already: `GETTING-STARTED.md`.
2. An existing model or pipeline: `gas-cv-assess-existing`, then `gas-cv-improve-loop`, then one skill from `improve/ENGAGE.md`. Use `gas-cv-framework-map` so the change stays in their stack.
3. Building or continuing an in-house encoder: `gas-cv-foundation-flywheel`, then one skill from `foundation/ENGAGE.md`. Do not load the whole sub-pack.
4. A new task on a public library: `gas-cv-model-selection`, then one task skill.
5. `gas-cv-training` and `gas-cv-metrics` when weights will be fit or scored.
6. `gas-cv-export-runtimes` then `gas-cv-edge-deploy` or `gas-cv-model-serving` when a task model leaves the notebook. Device, browser, and multi-camera serving are `deploy/ENGAGE.md`.
7. `gas-cv-performance` after a measured baseline, not before.
8. Lidar, a mesh pose, or a depth camera: `spatial/ENGAGE.md`.
9. Before promotion: `gas-cv-responsible`.
10. A new encoder design that is not yet MAE, DINO, or CLIP: `frontier/ENGAGE.md`.

## Skills

| Skill | Use when |
|---|---|
| `gas-cv-model-selection` | Picking a library or open model for a vision task |
| `gas-cv-system-architecture` | Scaffolding a train, infer, and serve project |
| `gas-cv-io-preprocess` | Image or video I/O, color, resize, normalize, Kornia |
| `gas-cv-realtime-camera` | Webcam, RTSP, or file streams with bounded latency |
| `gas-cv-opencv` | Filters, features, contours, calibration, geometry |
| `gas-cv-labeling` | CVAT, Label Studio, or Roboflow labeling |
| `gas-cv-dataset-formats` | COCO, YOLO, VOC layouts and conversion |
| `gas-cv-augmentation` | Albumentations pipelines, including boxes and masks |
| `gas-cv-training` | Fine-tuning, transfer learning, hyperparameters, experiment logs |
| `gas-cv-metrics` | IoU, mAP, mIoU, and classification metrics |
| `gas-cv-classification` | timm or torchvision image classification |
| `gas-cv-detection` | Boxes: Ultralytics YOLO, Detectron2, MMDetection, Grounding DINO |
| `gas-cv-segmentation` | Semantic or instance masks, including SAM 2 |
| `gas-cv-pose` | Keypoints and skeletons, YOLO pose or MediaPipe Tasks |
| `gas-cv-ocr` | PaddleOCR, EasyOCR, or Tesseract |
| `gas-cv-faces` | Face detection or recognition on data the operator may use |
| `gas-cv-tracking` | Multi-object tracking with supervision and ByteTrack |
| `gas-cv-depth-pointcloud` | Monocular depth and Open3D point clouds |
| `gas-cv-vision-language` | CLIP, OpenCLIP, DINOv2, and vision-language models |
| `gas-cv-export-runtimes` | ONNX, TensorRT, OpenVINO, CoreML, TFLite, quantization |
| `gas-cv-edge-deploy` | Raspberry Pi or NVIDIA Jetson deployment |
| `gas-cv-model-serving` | HTTP or Triton inference service |
| `gas-cv-performance` | Latency, throughput, and profiling after a baseline |
| `gas-cv-foundation-flywheel` | One full iteration of the in-house foundation loop |
| `gas-cv-assess-existing` | Audit a model the team already has, and write a plan |
| `gas-cv-improve-loop` | One measure, hypothesize, experiment, evaluate, ship, monitor cycle |

## Sub-packs

| Path | What it is |
|---|---|
| `improve/ENGAGE.md` | Error analysis, labels, calibration, robustness, ablations, reproducibility |
| `foundation/ENGAGE.md` | Data engine, pretraining, distributed train, eval gates, embeddings |
| `tasks/ENGAGE.md` | Panoptic, keypoints, tracking, retrieval, lanes, and the earlier task failures |
| `data/ENGAGE.md` | Simulators, auto-label, FiftyOne, contracts, redaction, versions |
| `geometry/ENGAGE.md` | Stereo and multi-view |
| `recipes/ENGAGE.md` | Inspection and document photos |
| `generative/ENGAGE.md` | Synthetic train images |
| `effects/ENGAGE.md` | Outline, matting, rotoscope, pose graphics, AR, stabilize |
| `evals/ENGAGE.md` | ImageNet, COCO, LVIS, ADE20K, Cityscapes, MOT file protocols |
| `video/ENGAGE.md` | Action clips, VideoMAE, temporal localization |
| `training/ENGAGE.md` | Detector and segmentation training internals, tracking metrics |
| `ocr/ENGAGE.md` | Script-specific OCR and page layout |
| `runtimes/ENGAGE.md` | QAT, TensorRT, OpenVINO |
| `verticals/ENGAGE.md` | Medical, aerial, assembly, checkout, site work, wildlife, broadcast, driving |
| `deploy/ENGAGE.md` | Triton, DeepStream, browser, mobile, accelerators, cloud, cost |
| `spatial/ENGAGE.md` | Lidar, fusion, 3D tracks, pose, bird's-eye, grasp, depth cameras |
| `governance/ENGAGE.md` | License, consent, fairness, robustness, the ship checklist |
| `frontier/ENGAGE.md` | Design choices for an in-house frontier vision or vision-language model |
| `adapters/ENGAGE.md` | TensorFlow, JAX, ONNX, OpenMMLab, Paddle, TAO, and the predict template |

## Foundation sub-pack

Train and improve your own vision encoder, not only consume YOLO or CLIP. Router: `packs/domains/computer-vision/foundation/ENGAGE.md`. Start an iteration at `gas-cv-foundation-flywheel`.

| Skill | Use when |
|---|---|
| `gas-cv-fm-router` | Choosing which foundation skill applies |
| `gas-cv-fm-architecture` | Model family, repo layout, compute, and cost |
| `gas-cv-fm-data-sourcing` | Licensing and allowed image or video ingestion |
| `gas-cv-fm-data-curation` | Dedup, quality, NSFW and PII filters, captions, mixture |
| `gas-cv-fm-data-shards` | WebDataset shards and data versions |
| `gas-cv-fm-pretraining` | ViT, MAE, DINO-style, or CLIP-style pretraining |
| `gas-cv-fm-distributed-train` | DDP, FSDP2, DeepSpeed, checkpoints, clusters |
| `gas-cv-fm-adaptation` | Probes, heads, LoRA, distillation |
| `gas-cv-fm-evaluation` | Benchmarks, regression gates, model cards |
| `gas-cv-fm-continuous-training` | Failures, active learning, registry, shadow, drift |
| `gas-cv-fm-embeddings-platform` | Embeddings API and batch feature jobs |

## Working rules

- Pin package versions. Vision APIs move. If a snippet raises `TypeError` or `AttributeError`, read the installed package docs before rewriting the call.
- Do not invent weights, mAP numbers, or device FPS. Measure them.
- OpenCV images are BGR `uint8`. PyTorch and most Hugging Face processors expect RGB.
- A clearance or overlap claim needs a measurement. A script that returns is not a metric.
- Face recognition, tracking, and cameras that observe people need a lawful purpose, notice or consent where required, and a retention limit. Do not build covert identification or scrape faces to name people.
- One task, one primary library. A second library needs a reason (export target, labeling tool, or a measured failure of the first).

## Docs to re-check

- Ultralytics: https://docs.ultralytics.com/
- OpenCV: https://docs.opencv.org/
- Albumentations: https://albumentations.ai/docs/
- supervision: https://supervision.roboflow.com/
- Transformers vision: https://huggingface.co/docs/transformers/
- MediaPipe Tasks: https://developers.google.com/edge/mediapipe/solutions/guide
