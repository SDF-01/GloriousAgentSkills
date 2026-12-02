---
name: gas-cv-counting
description: Use for /gas-cv-counting. Use when the product metric is a count of objects, not detection mAP, including double-counting from tiles or tracks.
---

# Counting

Mean absolute error and root mean squared error of the count, on images or on video segments. mAP does not answer "how many".

## Detect then count

Count matched objects, not raw boxes.

- One ground-truth object must contribute at most one to the count. NMS and the match IoU from `gas-cv-error-analysis` come first.
- Tiles (`gas-cv-small-objects`) double-count the overlap unless the merge step ran.
- Tracks (`gas-cv-tracking`) count ids, not boxes per frame, when the question is "unique objects in the clip". A broken id that splits one person into three is a count error. Reset ids on a cut.

## Density

Use a density model only if objects overlap so hard that boxes are not the representation (crowds). The target is a sum of the density map. Check that the sum on a blank image is near zero.

## Leakage

Counting datasets from video leak the same way as detectors (`gas-cv-video-data`). A static camera with the same crowd in train and val memorizes the count.

## Done when

The iteration record has MAE on the held-out scenes and a note of how a box became a count (match rule, tile merge, or track id).
