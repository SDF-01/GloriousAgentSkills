---
name: vehicle-corner
description: >-
  Places one suspension corner from stated hard points and one link. Use when
  the user asks for a wishbone, pushrod, upright, or wheel center on a car.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# One corner

Track: Native design job for the points and one accepted link. The wishbone and the upright are not this solid.

## Ask

The layout from `vehicle-layout` already exists. Ask which corner: front or rear, left or right.

Ask the tire diameter and tire width before any link. Ask the hard points they want in this job, each as car X, Y, and Z. One missing point is one question.

Camber, toe, caster, and kingpin stay out until the user states the angle.

## Build

Store each hard point as three parameters, such as `lowerFrontX`, `lowerFrontY`, and `lowerFrontZ`, already converted into model axes. Car right is model X. Car forward is model Z. Car up is model Y. Write that mapping next to the first point.

The fixed component is the chassis reference already in the layout. Do not add a second fixed part.

One link is the first mechanism. It is a pin or the link card in `part-families/link.md` only after the user accepts that substitute. The part name is `Link`. The length is a parameter they state. Two point coordinates do not compute that length, because the job cannot store a square root.

Place that link on the axis between the two points, mate it, and stop. Look at the open model before a second link.

An upright, a rod end, a tapered wishbone, or a carbon leg is a STEP body after they accept it. Until then, name the gap. Do not build the upright from plates.

The other side is the same part with the lateral parameter negated only when they said the car is symmetric. A unique side is a different part.

## Edit handle

Moving `lowerFrontX` moves that point and the link placement that references it. `linkLength` changes the pin. It does not move the hard point.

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

One grounded chassis reference and one link. The tire envelope uses the stated diameter and width. The link uses the section the picture shows and the length the user stated. Two hard points do not produce that length.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
