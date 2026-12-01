---
name: solidworks-dfm
description: Review SolidWorks design jobs for manufacturing constraints before building. Use when the user asks for DFM, machinability, wall thickness, draft, sheet-metal bends, molding, or whether a part can be made. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# SolidWorks DFM review

Review the job before `swa.cmd run` when the user names a process. This is a design check, not a certification. Mark each check pass, fail, or unverified. Unverified means the job does not contain the measurement.

## Always

- Driving dimensions are parameters, not one-off numbers buried in a profile.
- Hole centers fall inside the stock, with wall left around the hole.
- Fillet radius is below half the thinnest wall.
- Outer rounds and inner fillets are separate features when a shop may change them independently.
- Holes, cuts, and shell come before fillets and chamfers.
- Material is a real name the user supplied. Do not invent an alloy.

## Machined parts

- Flag a wall under 1.0 mm on machined aluminum as advisory unless the user required it.
- An internal corner needs a fillet at least as large as the cutter radius. If the user did not name a cutter, leave the corner sharp and mark the cutter check unverified.
- A deep pocket or a hole behind another feature is unverified from the job alone. Say which feature blocks access.

## Sheet metal and molding

This runner cannot build a sheet-metal flat pattern, bend relief, K-factor, draft, or a mold parting surface. Report those checks as unverified and do not extrude a lookalike unless the user accepts a machined solid instead.

## Weldments

Do not apply a fine general tolerance to a welded frame. ISO 2768 medium or coarser is the default when the user asked for a weldment and did not specify a class.

## Output

List feature name, measurement, limit, and result. Do not fill missing measurements with sample numbers. A review with no failed checks is not approval of checks that were not measured.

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

Run the same audits with a read-only script: hole centers against the plate bounds, fillet radius against half the wall, and wall thickness against the stated process. Print the measurements in millimeters. A failing measurement is unmet.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
