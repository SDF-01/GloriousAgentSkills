---
name: fusion-hole
description: >-
  Creates a Fusion hole feature for a blind hole, counterbore, countersink,
  or tapped hole. Use only after the harness has chosen Fusion.
disable-model-invocation: true
---

# Fusion hole

Track: Fusion 360. Open this file only after `fusion-design` names it.

## Ask

Ask which hole: blind, counterbore, countersink, or tapped. Diameters, depth, and the countersink angle come from the user. A countersink also asks for its diameter. That diameter clears the screw fillet and leaves bearing face. Do not take it from a handbook table. A missing countersink diameter is one question. Clearance and tap-drill diameters come from the tables in `solidworks-holes` when the user names a metric fastener. M7, M9, and M11 stay rejected unless the user gives a real specification. A missing depth or angle is one question.

## Build

`holeFeatures` creates the hole on a planar face. A counterbore uses `createCounterboreInput`. A countersink uses `createCountersinkInput`. A blind or through hole uses `createSimpleInput`. A tapped hole uses the tap drill as the simple hole, then opens `fusion-real-thread` on that cylinder.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    body = root.bRepBodies.item(0)
    face = None
    for index in range(body.faces.count):
        item = body.faces.item(index)
        if item.geometry.objectType == adsk.core.Plane.classType():
            face = item
            break
    if face is None:
        raise RuntimeError("The hole needs a planar face.")
    holes = root.features.holeFeatures
    diameter = adsk.core.ValueInput.createByReal(mm(6.6))
    hole_input = holes.createSimpleInput(diameter)
    point = face.pointOnFace
    hole_input.setPositionByPoint(face, point)
    hole_input.setDistanceExtent(adsk.core.ValueInput.createByReal(mm(10.0)))
    feature = holes.add(hole_input)
    feature.name = "Hole"
    print("hole", feature.name)
```

For a counterbore, replace `createSimpleInput` with `createCounterboreInput(diameter, counterboreDiameter, counterboreDepth)`. For a countersink, use `createCountersinkInput(diameter, countersinkDiameter, countersinkAngle)` and pass the angle as `ValueInput.createByString("90 deg")` when the user stated 90 degrees. Two circle cuts do not replace those inputs.

## Check

Screenshot with `fusion_mcp_read`. The head recess or the cone is visible. A tapped hole is unfinished until `fusion-real-thread` reports a modeled thread.
