---
name: realistic-helical-gear
description: >-
  Builds a helical gear as a STEP solid with bd_warehouse HelicalGear. Use when the user asks for a helical gear.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Helical gear

Track: Imported STEP body. The native stand-in is a disk of the tip diameter after the user supplies module and tooth count.

## Ask

Ask module, tooth count, pressure angle, helix angle, face width, and whether the module is normal or transverse. Do not assume a helix angle.

## Build

Import `HelicalGear` from `bd_warehouse.gear`. Pass `module`, `tooth_count`, `pressure_angle`, `helix_angle`, `thickness`, and `module_system` as `normal` or `transverse`. A mating gear needs the opposite hand. Ask the user for that hand. The class does not take a hand argument on this signature, so a mirrored placement is a second part the user must accept.

## Edit handle

Those six inputs rebuild the STEP. Do not reuse the spur center-distance formula for a normal-module helical pair. Ask the user for the transverse center distance when the module is normal.

Write the script under `tools/cad/scripts/` and run `tools/cad/.venv/Scripts/python.exe` on that script. Export STEP under `output/<name>/`. Print a bounding box or volume. A missing STEP file is a failed build.

Script numbers are millimeters, except nominal pipe size and flange NPS, which are size designations. Pass `simple=True` on a thread or fastener unless the user asked to see the helix.

The STEP is an imported body. `swa.cmd` does not open it. Tell the user to open it in SOLIDWORKS with File, Open. Keep the parametric stand-in in the design job and put the STEP path in the job description.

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

Ask for the sizes this skill already requires. When the user accepts a STEP body, import that file into the open design and name the component. When the user wants the solid in Fusion, build it from those sizes: a thread cylinder uses `threadFeatures` with the modeled helix only if the user asked to see it, and the solid diameter stays the diameter this skill states. A spur gear uses module, tooth count, pressure angle, and thickness. Center distance for two spur gears is `module * (teethA + teethB) / 2`. Do not assume 20 degrees. A missing size stays a question.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
