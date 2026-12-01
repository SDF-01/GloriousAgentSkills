---
name: verify-report
description: >-
  Write the table of claims and the four counts. Pass only when `Success` is true, every stated claim is `met`, and `verify-extra` is empty. Use after swa.cmd run, when checking the model against the prompt.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Verify report

Track: Check after swa.cmd run. Job file and build report only.

## Ask

Ask which job to check. If the prompt is not in the job description, ask for it. Do not fill a missing size.

## Build

Write the table of claims and the four counts. Pass only when `Success` is true, every stated claim is `met`, and `verify-extra` is empty.

Read the job file and `output/<job>/build-report.json`. Do not open SOLIDWORKS again and do not treat a screenshot as a match.

Part `Bounds` is six numbers, minimum and maximum X, Y, and Z, in `BoundsUnit`. Size on an axis is maximum minus minimum. Which axis is width depends on the sketch plane. Assemblies have no bounds. Part bounds do not locate assembly components. `Parameters` in the report is a copy of the job, not a measurement. Document status is `saved` or `failed`. `Success` can be true while warnings remain. A default mate name is a warning, not a failed part.

A created mate is not a solved pose. If `Errors` says a component left its placed pose, that claim is unmet and the assembly document is `failed` even though the file was saved. Look at the open assembly before calling the layout met. The report has no solved motion and no interference result. Do not claim color, a free spin, or a 90 degree cross from the report.

## Edit handle

Re-run this check after any job edit and after the next passing `swa.cmd run`.

When this skill changes a job, load `solidworks-design`. Run `swa.cmd validate`, then `swa.cmd run`. A passing build report is the finished model.

One part file holds one base extrude or one 360 degree revolve. A second lump is a new part. A hole belongs to the part it passes through. Do not cut one solid through its neighbor. Geometry samples stay in `solidworks-design/recipes.md`. Adapt the named section and replace every size with the parameters this skill names.

## Fusion

When the harness chose Fusion, this file still decides the solid, the sizes, and the contacts. The SolidWorks runner limits earlier in this file apply to a SolidWorks job. A Fusion request uses this section.

Do not run `swa.cmd`, `f360.cmd`, or `tools/fusion/prepare.py`. Model in the open Fusion document with `fusion_mcp_execute`, `featureType` `script`, and the Python in `object.script`. The script defines `run(_context: str)`, imports `adsk.core` and `adsk.fusion`, and does not catch exceptions. If `http://127.0.0.1:27182/mcp` is off, stop.

Open `fusion-section`, `fusion-joinery`, and `fusion-mechanism` before the first solid. Write the arrangement in `jobs/<name>.json` first: count, contacts, shared axis, left and right, role colors, notes, and which part moves. Lengths in that job stay millimeters.

### Units and parameters

Fusion stores centimeters. Divide a length by 10 before `ValueInput.createByReal`, and set the user-parameter unit to `cm`. An angle stays degrees. Add one user parameter for each driving size this file already names. Later edits change that parameter. They do not redraw the sketch.

```python
def mm(value):
    return float(value) / 10.0

def add_length(design, name, millimeters):
    design.userParameters.add(
        name,
        adsk.core.ValueInput.createByReal(mm(millimeters)),
        "cm",
        "",
    )
```

### Planes and one component

Front is `xYConstructionPlane`. A blind extrude uses `setDistanceExtent(False, distance)` and grows toward +Z. Top is `xZConstructionPlane` and grows toward +Y. Right is `yZConstructionPlane` and grows toward +X. Name the timeline feature with the feature name from the job.

```python
transform = adsk.core.Matrix3D.create()
occurrence = root.occurrences.addNewComponent(transform)
component = occurrence.component
component.name = "PartName"
sketch = component.sketches.add(component.xYConstructionPlane)
```

The closed profile is the named section. A rectangle, a circle, a polygon, a slot, or a U is used only when that is the section. `sketchLines.addTwoPointRectangle` makes a rectangle. `sketchCircles.addByCenterRadius` makes a circle. A polygon or a U is a closed chain of `sketchLines.addByTwoPoints`. Extrude with `extrudeFeatures.createInput` and `NewBodyFeatureOperation` for the base, `JoinFeatureOperation` for a hub on that body, and `CutFeatureOperation` for a hole. A through hole uses `setAllExtent`. A 360 degree revolve uses `revolveFeatures` and `setAngleExtent(False, ValueInput.createByString("360 deg"))` with the profile on one side of the axis. Fillet, chamfer, and shell run after the solid and its holes, on the edges or faces of the named feature.

Ground the skeleton with `occurrence.isGrounded = True`. Place the next component at its finished pose, add one joint, then stop for the check. A revolute uses `JointGeometry.createByNonPlanarFace` on the cylinder and `setAsRevoluteJointMotion` with `ZAxisJointDirection`, so the joint axis is the cylinder axis. A face that stays put uses `setAsRigidJointMotion`. A slider uses `setAsSliderJointMotion`.

### This file

Check the open Fusion document. A read-only script prints component names, each body bounding box in millimeters (`minPoint` and `maxPoint` times 10), user-parameter values, and joint types. The screenshot is part of the check. Script success is not a match. Claims stay stated, derived, assumed, or missing. A part that floats, intersects, or shows the wrong section is unmet.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
