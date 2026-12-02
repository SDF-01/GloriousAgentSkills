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
