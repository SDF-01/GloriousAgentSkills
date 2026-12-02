# Eval cards

`gas-cv-metrics` defines the measures. These cards are the dataset protocols. Score the split they name. Do not tune on the test set.

| Skill | Use when |
|---|---|
| `gas-cv-eval-imagenet` | ImageNet-1k top-1, with the crop stated |
| `gas-cv-eval-coco` | COCO detection or instance masks via pycocotools |
| `gas-cv-eval-lvis` | LVIS AP, including rare, common, and frequent |
| `gas-cv-eval-ade20k` | ADE20K semantic mIoU |
| `gas-cv-eval-cityscapes` | Cityscapes 19-class score |
| `gas-cv-eval-mot` | MOT17 or MOT20 files for TrackEval |
| `gas-cv-eval-openimages` | Open Images detection, hierarchy and group-of |
| `gas-cv-eval-kitti` | KITTI easy, moderate, and hard |
| `gas-cv-eval-nuscenes` | nuScenes mAP and NDS |
| `gas-cv-eval-davis` | DAVIS J and F for video masks |
| `gas-cv-eval-dashboard` | Per-class and per-slice view of an eval JSON |
| `gas-cv-significance` | Whether a metric change is larger than noise |
