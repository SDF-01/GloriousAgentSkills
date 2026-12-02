# Computer vision domain

Use when building, training, evaluating, exporting, or serving computer vision systems: classic OpenCV, datasets, detection, segmentation, pose, OCR, tracking, depth, vision-language models, and edge or API deployment.

## When to open this first

User mentions computer vision, OpenCV, YOLO, Ultralytics, Detectron2, MMDetection, SAM, CLIP, DINOv2, timm, torchvision, MediaPipe, Albumentations, COCO, object detection, segmentation, pose, OCR, depth, point cloud, ONNX, TensorRT, OpenVINO, CoreML, TFLite, silhouette outline, or a camera model pipeline.

Robot control loops, GPIO, and motor safety stay in `packs/domains/robotics/ENGAGE.md`. Algorithm choice that is not a vision model stays in `packs/domains/algorithms/ENGAGE.md`. Hot-path language tuning stays in `packs/domains/coding/ENGAGE.md`.

## Load order

1. This file. Teammates with a repo already: `GETTING-STARTED.md`.
2. An existing model or pipeline: `cv-assess-existing`, then `cv-improve-loop`, then one skill from `improve/ENGAGE.md`. Use `cv-framework-map` so the change stays in their stack.
3. Building or continuing an in-house encoder: `cv-foundation-flywheel`, then one skill from `foundation/ENGAGE.md`. Do not load the whole sub-pack.
4. A new task on a public library: `cv-model-selection`, then one task skill.
5. `cv-training` and `cv-metrics` when weights will be fit or scored.
6. `cv-export-runtimes` then `cv-edge-deploy` or `cv-model-serving` when a task model leaves the notebook.
7. `cv-performance` after a measured baseline, not before.

## Skills

| Skill | Use when |
|---|---|
| `cv-model-selection` | Picking a library or open model for a vision task |
| `cv-system-architecture` | Scaffolding a train, infer, and serve project |
| `cv-io-preprocess` | Image or video I/O, color, resize, normalize, Kornia |
| `cv-realtime-camera` | Webcam, RTSP, or file streams with bounded latency |
| `cv-opencv` | Filters, features, contours, calibration, geometry |
| `cv-labeling` | CVAT, Label Studio, or Roboflow labeling |
| `cv-dataset-formats` | COCO, YOLO, VOC layouts and conversion |
| `cv-augmentation` | Albumentations pipelines, including boxes and masks |
| `cv-training` | Fine-tuning, transfer learning, hyperparameters, experiment logs |
| `cv-metrics` | IoU, mAP, mIoU, and classification metrics |
| `cv-classification` | timm or torchvision image classification |
| `cv-detection` | Boxes: Ultralytics YOLO, Detectron2, MMDetection, Grounding DINO |
| `cv-segmentation` | Semantic or instance masks, including SAM 2 |
| `cv-pose` | Keypoints and skeletons, YOLO pose or MediaPipe Tasks |
| `cv-ocr` | PaddleOCR, EasyOCR, or Tesseract |
| `cv-faces` | Face detection or recognition on data the operator may use |
| `cv-tracking` | Multi-object tracking with supervision and ByteTrack |
| `cv-depth-pointcloud` | Monocular depth and Open3D point clouds |
| `cv-vision-language` | CLIP, OpenCLIP, DINOv2, and vision-language models |
| `cv-export-runtimes` | ONNX, TensorRT, OpenVINO, CoreML, TFLite, quantization |
| `cv-edge-deploy` | Raspberry Pi or NVIDIA Jetson deployment |
| `cv-model-serving` | HTTP or Triton inference service |
| `cv-performance` | Latency, throughput, and profiling after a baseline |
| `cv-foundation-flywheel` | One full iteration of the in-house foundation loop |
| `cv-assess-existing` | Audit a model the team already has, and write a plan |
| `cv-improve-loop` | One measure, hypothesize, experiment, evaluate, ship, monitor cycle |

## Sub-packs

| Path | What it is |
|---|---|
| `improve/ENGAGE.md` | Error analysis, labels, calibration, robustness, ablations, reproducibility |
| `foundation/ENGAGE.md` | Data engine, pretraining, distributed train, eval gates, embeddings |
| `tasks/ENGAGE.md` | Small objects, video leakage, imbalance, shift, anomaly, counting |
| `geometry/ENGAGE.md` | Stereo and multi-view |
| `recipes/ENGAGE.md` | Inspection and document photos |
| `generative/ENGAGE.md` | Synthetic train images |
| `effects/ENGAGE.md` | Silhouette outline and similar video strokes |

## Foundation sub-pack

Train and improve your own vision encoder, not only consume YOLO or CLIP. Router: `packs/domains/computer-vision/foundation/ENGAGE.md`. Start an iteration at `cv-foundation-flywheel`.

| Skill | Use when |
|---|---|
| `cv-fm-router` | Choosing which foundation skill applies |
| `cv-fm-architecture` | Model family, repo layout, compute, and cost |
| `cv-fm-data-sourcing` | Licensing and allowed image or video ingestion |
| `cv-fm-data-curation` | Dedup, quality, NSFW and PII filters, captions, mixture |
| `cv-fm-data-shards` | WebDataset shards and data versions |
| `cv-fm-pretraining` | ViT, MAE, DINO-style, or CLIP-style pretraining |
| `cv-fm-distributed-train` | DDP, FSDP2, DeepSpeed, checkpoints, clusters |
| `cv-fm-adaptation` | Probes, heads, LoRA, distillation |
| `cv-fm-evaluation` | Benchmarks, regression gates, model cards |
| `cv-fm-continuous-training` | Failures, active learning, registry, shadow, drift |
| `cv-fm-embeddings-platform` | Embeddings API and batch feature jobs |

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
