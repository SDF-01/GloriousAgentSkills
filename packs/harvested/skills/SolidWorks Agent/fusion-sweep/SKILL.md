---
name: fusion-sweep
description: >-
  Sweeps one closed profile along a path in the live Fusion session. Use
  only after the harness has chosen Fusion and the user dimensioned both.
disable-model-invocation: true
---

# Fusion sweep

Track: Fusion 360. Open this file only after `fusion-design` names it.

## Ask

Ask for the closed profile and the path. A pipe elbow, a handle, and a leadscrew path use this skill. One missing profile or path is one question. A photo is not a path.

## Build

Sketch the profile on the plane the user names. Sketch the path as one open or closed curve that starts on that profile. `sweepFeatures.createInput` takes the profile, a `createPath` of the path curve, and `NewBodyFeatureOperation`.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    profile_sketch = root.sketches.add(root.xYConstructionPlane)
    profile_sketch.sketchCurves.sketchCircles.addByCenterRadius(
        adsk.core.Point3D.create(0, 0, 0),
        mm(5.0),
    )
    path_sketch = root.sketches.add(root.xZConstructionPlane)
    path_sketch.sketchCurves.sketchLines.addByTwoPoints(
        adsk.core.Point3D.create(0, 0, 0),
        adsk.core.Point3D.create(0, mm(40.0), 0),
    )
    profile = profile_sketch.profiles.item(0)
    path_curve = path_sketch.sketchCurves.sketchLines.item(0)
    path = root.features.createPath(path_curve)
    sweeps = root.features.sweepFeatures
    sweep_input = sweeps.createInput(
        profile,
        path,
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation,
    )
    feature = sweeps.add(sweep_input)
    feature.name = "Sweep"
    print("sweep", feature.name)
```

Replace the circle and the line with the profile and the path the user dimensioned. Name the feature for the role.

## Check

Screenshot with `fusion_mcp_read`. The solid follows the path. An assembly then runs `fusion-clearance`.
