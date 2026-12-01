---
name: fusion-real-nut
description: >-
  Models a hex nut as a hex prism and a modeled internal thread in the live
  Fusion session. Use only after the harness has chosen Fusion and the user
  asked for a hex nut.
disable-model-invocation: true
---

# Fusion real nut

Track: Fusion 360. Open this file only after `fusion-design` names it. The thread on the bore follows `fusion-real-thread`.

## Ask

Ask the designation, such as `M6-1`. Use `iso4032` when the user said hex nut. Use `iso4033` or `iso4035` only when they name those. A missing designation is one question.

## Sizes

Read one row from the installed file `bd_warehouse/data/hex_nut_parameters.csv` before the Fusion script. The package path is under `tools/cad/.venv`. For `iso4032`, thickness is the `iso4032:m` column and across-flats is `iso4032:s`. Do not construct `HexNut()` inside the Fusion script. That constructor builds a solid in build123d. If the size key is missing, ask for across-flats and thickness.

The bore diameter is the tap drill for that designation in `solidworks-holes`. M7, M9, and M11 stay rejected unless the user gives a real specification.

## Build

The nut is one component. The sketch is a hexagon of across-flats `s`, extruded through thickness `m`. A circle cut of the tap drill is the bore. Then `threadFeatures` with `isModeled` true and `isInternal` true is applied to that bore. A round extrude does not finish this skill.

Run this with `fusion_mcp_execute`. Replace `10.0`, `5.0`, and `5.0` with across-flats, thickness, and the tap drill in millimeters. Replace the designation in the thread lookup.

```python
import math
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def compact(text):
    return text.replace(" ", "").replace("-", "x").upper()

def run(_context: str):
    across_flats_mm = 10.0
    thickness_mm = 5.0
    bore_mm = 5.0
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    design.userParameters.add("acrossFlats", adsk.core.ValueInput.createByReal(mm(across_flats_mm)), "cm", "")
    design.userParameters.add("nutThickness", adsk.core.ValueInput.createByReal(mm(thickness_mm)), "cm", "")
    design.userParameters.add("boreDiameter", adsk.core.ValueInput.createByReal(mm(bore_mm)), "cm", "")
    transform = adsk.core.Matrix3D.create()
    occurrence = root.occurrences.addNewComponent(transform)
    component = occurrence.component
    component.name = "HexNut"
    sketch = component.sketches.add(component.xYConstructionPlane)
    radius = mm(across_flats_mm) / math.sqrt(3.0)
    points = []
    for index in range(6):
        angle = math.radians(60 * index + 30)
        points.append(adsk.core.Point3D.create(radius * math.cos(angle), radius * math.sin(angle), 0))
    lines = sketch.sketchCurves.sketchLines
    for index in range(6):
        lines.addByTwoPoints(points[index], points[(index + 1) % 6])
    profile = sketch.profiles.item(0)
    extrudes = component.features.extrudeFeatures
    ext_input = extrudes.createInput(profile, adsk.fusion.FeatureOperations.NewBodyFeatureOperation)
    ext_input.setDistanceExtent(False, adsk.core.ValueInput.createByReal(mm(thickness_mm)))
    body_feature = extrudes.add(ext_input)
    body_feature.name = "Hex"
    hole_sketch = component.sketches.add(component.xYConstructionPlane)
    hole_sketch.sketchCurves.sketchCircles.addByCenterRadius(
        adsk.core.Point3D.create(0, 0, 0),
        mm(bore_mm) / 2.0,
    )
    hole_profile = hole_sketch.profiles.item(0)
    cut_input = extrudes.createInput(hole_profile, adsk.fusion.FeatureOperations.CutFeatureOperation)
    cut_input.setAllExtent(adsk.fusion.ExtentDirections.PositiveExtentDirection)
    bore = extrudes.add(cut_input)
    bore.name = "Bore"
    query = adsk.fusion.ThreadDataQuery.create()
    thread_type = None
    for name in query.allThreadTypes:
        if "ISO Metric" in name:
            thread_type = name
            break
    if thread_type is None:
        raise RuntimeError("ISO Metric is not in this Fusion thread library.")
    wanted = compact("M6-1")
    designation = None
    for item in query.allDesignations(thread_type):
        if compact(item) == wanted:
            designation = item
            break
    if designation is None:
        raise RuntimeError("That designation is not in the thread library.")
    classes = query.allClasses(True, thread_type, designation)
    thread_class = "6H"
    if thread_class not in classes:
        raise RuntimeError("Class 6H is not in the library for this designation.")
    face = None
    best_delta = None
    target = mm(bore_mm) / 2.0
    nut_body = component.bRepBodies.item(0)
    for index in range(nut_body.faces.count):
        item = nut_body.faces.item(index)
        geometry = item.geometry
        if geometry.objectType != adsk.core.Cylinder.classType():
            continue
        delta = abs(geometry.radius - target)
        if face is None or delta < best_delta:
            face = item
            best_delta = delta
    if face is None:
        raise RuntimeError("The bore face is missing.")
    threads = component.features.threadFeatures
    info = threads.createThreadInfo(True, thread_type, designation, thread_class)
    thread_input = threads.createInput(face, info)
    thread_input.isModeled = True
    thread_input.isFullLength = True
    thread_input.isRightHanded = True
    thread = threads.add(thread_input)
    thread.name = "Thread"
    print("nut", designation, across_flats_mm, thickness_mm)
```

The mating screw uses the same designation and opens `fusion-real-thread` as an external thread.

## Check

Screenshot with `fusion_mcp_read`, `queryType` `screenshot`, `direction` `iso-top-right`. The outline is a hexagon and the bore shows a helix. Then run `fusion-clearance` when the nut is in an assembly.
