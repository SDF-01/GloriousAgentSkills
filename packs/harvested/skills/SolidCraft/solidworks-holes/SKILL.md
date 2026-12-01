---
name: solidworks-holes
description: Size SolidWorks clearance holes, tap drills, counterbores, and countersinks in design jobs. Use when the user asks for bolt holes, tapped holes, threads, Hole Wizard holes, or fastener clearance. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# SolidWorks holes

This runner models a hole as a `circle` cut. It does not create a Hole Wizard thread, a cosmetic thread, or a helical sweep. Record the fastener in the part `description`. Model the cylindrical diameter that the shop must drill.

Ask which hole is required when the user says only "M6 hole":

- Clearance hole: the bolt passes through. Use the ISO 273 normal diameter.
- Tapped hole: model the tap drill, and write the thread callout in the description.
- Counterbore or countersink: two coaxial circles are not enough. Use a blind cut for the head and a through cut for the shank, on the correct planes, and name both features.

## ISO 273 normal clearance

Use this normal series unless the user asks for close or loose.

| Fastener | Normal hole |
| --- | --- |
| M3 | 3.4 |
| M4 | 4.5 |
| M5 | 5.5 |
| M6 | 6.6 |
| M8 | 9 |
| M10 | 11 |
| M12 | 13.5 |
| M16 | 17.5 |
| M20 | 22 |

Reject fastener names that are not manufactured, including M7, M9, and M11, unless the user supplies a real specification.

## Metric coarse tap drills

| Thread | Tap drill |
| --- | --- |
| M3 x 0.5 | 2.5 |
| M4 x 0.7 | 3.3 |
| M5 x 0.8 | 4.2 |
| M6 x 1 | 5 |
| M8 x 1.25 | 6.8 |
| M10 x 1.5 | 8.5 |
| M12 x 1.75 | 10.2 |

## Placement

For a centered plate, hole centers are `width / 2 - inset` from the origin. Keep the hole wall inside the plate: the center must be at least `diameter / 2` from every edge. Put every hole of one pattern in one `cut` using `profiles`.

A through hole on the same plane as the plate extrude uses `end: "throughAll"`, circle profiles, and `reverse` left false. The runner folds that cut into the extrude. A blind hole, a countersink cone, or a hole on another face is not built. Say so, and do not add a second cut feature that the runner will reject.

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

The solid is still the drill diameter. Clearance uses the ISO 273 normal series in this skill. Tap uses the metric coarse tap drill. Both are user parameters. A countersink or counterbore is a second cut at the angle and diameter the user gave: a blind circle cut for a counterbore, a revolved cone cut for a countersink. Two circles do not fake the cone. M7, M9, and M11 stay rejected unless the user gives a real specification. A cosmetic thread uses `threadFeatures` only when the user asked to see the callout, with the helix modeled only when they asked for the helix.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
