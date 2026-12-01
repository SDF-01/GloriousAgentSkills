---
name: solidworks-drawings
description: Prepare SolidWorks drawing, GD&T, and BOM requirements from a design job. Use when the user asks for a drawing, dimensioned print, ASME Y14.5, ISO 1101, feature control frame, datum reference frame, true position, first-angle or third-angle views, or a title block. Does not create SLDDRW files. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# SolidWorks drawings

This runner saves `.sldprt` and `.sldasm` only. Do not claim a drawing, PDF, DXF, or STEP file was created.

Finish the solid model first, then write a drawing brief. Adapted from the drawing section of [Solidworks Design](https://www.skillsdirectory.com/skills/thedixitjain-solidworks-design) and from mechanical drafting practice for ASME Y14.5.

## Brief

- Sheet units, matching the job units.
- Projection: ask first angle or third angle when it is not stated.
- Views: front, top, right, isometric, section, or detail.
- One datum scheme. Name primary, secondary, and tertiary datums only when the user identified the mating faces or axes. Do not invent datum letters.
- Dimension chains start at that datum. Chain totals must match the driving parameters.
- Hole table: feature name, diameter, count, and position expression.
- Thread callouts from the part description. The model has no thread feature.
- Material, general tolerance class, and title-block fields the user supplied.
- BOM rows for parts that exist in the job, plus purchased fasteners the user named. Do not add rows for hardware that was not specified.

A section is required before stating an internal diameter or blind depth as shown. Hidden-line inference is not a measurement.

## GD&T

Read a feature control frame in this order: geometric characteristic, tolerance value, material condition when present, then datum references. A diameter symbol means the tolerance zone is a cylinder.

Do not add a feature control frame the user did not ask for. When they give a true position and measured hole center:

- Radial error is the distance from the true position to the actual center.
- The zone diameter that contains that center is twice the radial error.
- For a hole at MMC, bonus tolerance is actual diameter minus the MMC diameter, and it is zero at MMC.
- Virtual condition of a hole is MMC diameter minus the stated position tolerance, without bonus.
- The hole passes when twice the radial error is less than or equal to the stated tolerance plus bonus.

If the actual size or the true position is missing, mark the check unverified. Do not fill in a tolerance.

If a drawing file is still required, say the job runner cannot produce it and list the model files that are ready to detail.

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

Open `fusion-drawing` when the user asks for a drawing. One sheet, one base view, the standard and the sheet size the user named. Views, a hole table, and a parts list wait until the model exists. Do not invent a title block.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
