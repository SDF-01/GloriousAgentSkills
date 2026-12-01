---
name: fusion-coil
description: >-
  Builds a coil or helix in the live Fusion session from diameter, pitch,
  and turns the user stated. Use only after the harness has chosen Fusion.
disable-model-invocation: true
---

# Fusion coil

Track: Fusion 360. Open this file only after `fusion-design` names it. The STEP compression spring in `realistic-compression-spring` stays the import path.

## Ask

Ask coil diameter, wire diameter, pitch, and turns. A leadscrew uses lead instead of pitch when the user states lead. One missing value is one question.

## Build

Sketch the wire section as a circle whose center sits at the coil radius. The coil axis is the construction axis through the origin. `coilFeatures.createInput` takes that profile and the axis. `setToRevolutionAndPitch` uses the turn count, the pitch in centimeters, and a taper of `0 deg` unless the user gives a taper.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def run(_context: str):
    coil_diameter_mm = 20.0
    wire_diameter_mm = 2.0
    pitch_mm = 5.0
    turns = 8.0
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    design.userParameters.add("coilDiameter", adsk.core.ValueInput.createByReal(mm(coil_diameter_mm)), "cm", "")
    design.userParameters.add("wireDiameter", adsk.core.ValueInput.createByReal(mm(wire_diameter_mm)), "cm", "")
    design.userParameters.add("coilPitch", adsk.core.ValueInput.createByReal(mm(pitch_mm)), "cm", "")
    sketch = root.sketches.add(root.xZConstructionPlane)
    sketch.sketchCurves.sketchCircles.addByCenterRadius(
        adsk.core.Point3D.create(mm(coil_diameter_mm) / 2.0, 0, 0),
        mm(wire_diameter_mm) / 2.0,
    )
    profile = sketch.profiles.item(0)
    coils = root.features.coilFeatures
    coil_input = coils.createInput(profile, root.zConstructionAxis)
    coil_input.setToRevolutionAndPitch(
        adsk.core.ValueInput.createByReal(turns),
        adsk.core.ValueInput.createByReal(mm(pitch_mm)),
        adsk.core.ValueInput.createByString("0 deg"),
    )
    coil_input.isSolid = True
    feature = coils.add(coil_input)
    feature.name = "Coil"
    print("coil", turns, pitch_mm)
```

Replace the four numbers with the values the user stated.

## Check

Screenshot with `fusion_mcp_read`. The turns and the pitch read against those parameters.
