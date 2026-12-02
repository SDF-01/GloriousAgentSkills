---
name: gas-cv-video-data
description: Use for /gas-cv-video-data. Use when an existing video or multi-frame dataset may leak across train and val, or when sampling frames for a vision model.
---

# Video and frame data

Random frames from the same clip in both splits is leakage. The model memorizes the scene. Val mAP looks finished. Production does not.

## Check

Build a table of `source_id` (video file, capture session, or camera-day) to split. The check fails if any id appears in more than one split.

```python
from collections import defaultdict
splits = defaultdict(set)
for row in manifest:  # each row has source_id and split
    splits[row["source_id"]].add(row["split"])
leaks = [k for k, v in splits.items() if len(v) > 1]
```

If they have no source id, the parent folder or the filename prefix is the first guess. Write it down as assumed, then confirm with them. Do not invent ids that merge different scenes.

## Sampling

- Pick a documented stride (every Nth frame, or 1 fps). Adjacent frames are not independent samples.
- Keep the id on every frame so the check still runs after you tile or crop.
- Val and test are scenes the train set never saw. A new day from the same camera can still leak if the background is fixed. Say so, and prefer a held-out camera when they have one (`gas-cv-domain-shift`).

## After you delete the leak

Rerun the metric. Expect it to drop. That drop is the real baseline (`gas-cv-improve-loop`). Do not "fix" it by moving the easy videos back.

## Done when

The leak list is empty or explicitly accepted as a known bias, and the quoted metric is from the cleaned split.
