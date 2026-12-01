---
name: cad-construction
description: Turn a settled SolidWorks concept into a component tree, a three-tier parameter table, and a construction sequence in a design job. Use when the user asks for a construction plan, parameter table, component split, or the next sketch and feature. Applies to SOLIDWORKS jobs in this repository. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# CAD construction

Use this after the concept is settled. Adapted from [CAD Construction](https://www.skillsdirectory.com/skills/ed3design-cad-construction). The geometry is a design job, not a Fusion 360 document. Design rules live in `mechanical-design-principles`.

## Phase 1: Requirements

Confirm, do not reopen, the function, process, material, and environment. Ask at most three questions for gaps that change geometry. Write that block in the job `description`.

## Phase 2: Components

Prefer the fewest parts the builder can actually make. Justify every extra part. A split is required when the shape is not one rectangle, one circle, or one revolved rectangle.

For each part record function, material, process, and the faces or planes it mates on. List purchased fasteners by designation and count. Do not invent a fastener size.

## Phase 3: Parameters

Use the camelCase names already used in `jobs/`, such as `plateWidth` and `holeInsetX`.

| Tier | Contents | Example |
| --- | --- | --- |
| Primary | Sizes the user sets | `plateWidth`, `plateThickness` |
| Derived | Expressions only | `holeX = plateWidth / 2 - holeInsetX` |
| Fit | Clearance, press, and fastener diameters | `pinHoleDiameter` |

A literal size inside a profile is a missing parameter, except a one-off the user said will not change. Group fit values so they can change without rewriting the solid.

## Phase 4: Sequence

Follow this order in `features`, then assemblies:

1. Parameters.
2. Base extrude or 360 degree revolve.
3. Same-plane through holes, folded into that extrude.
4. Shell, then fillets and chamfers.
5. Fixed base component, then one mated component at a time.

Fillets wait until the solid and holes are proven. Print orientation is decided here only when the process is FDM. Machined parts do not get a print-orientation plan.

## Done

The job file is the construction plan. Do not add a second plan document unless the user asks for one. Flag anything still unresolved in the description instead of hiding it in a default.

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

The component tree is Fusion occurrences. Primary sizes are user parameters in centimeters. Derived sizes are expressions on those parameters. Fit sizes stay separate parameters. One component is grounded. The sequence is the timeline order.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
