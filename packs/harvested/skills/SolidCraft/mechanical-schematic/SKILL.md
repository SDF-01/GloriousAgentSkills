---
name: mechanical-schematic
description: >-
  Reads a mechanical, hydraulic, or pneumatic schematic into components, ports,
  and connections. Use when the user pastes or attaches a function diagram,
  flow schematic, or circuit of machines. Does not turn symbol art into a
  SolidWorks solid.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Mechanical schematic

A schematic shows function and connectivity. It does not show machined shape, scale, or hole position. [ASME Y14.24](https://www.asme.org/codes-standards/find-codes-standards/y14-24-types-applications-engineering-drawings) treats a mechanical schematic as its own drawing type. This skill writes that brief. It does not create a drawing file.

Symbol art is not a profile. Do not extrude a valve icon, a pump circle, or a line on the page. A part the schematic names becomes a design job only after `prompt-to-parametric` has stated sizes from the user, not from the symbol.

## What to extract

From the sentence or the image, list only what is visible or written:

- Each component: name, type, and the ports you can see.
- Each connection: from component and port, to component and port, and what moves (the fluid, air, or motion the user named).
- Direction when an arrow is drawn.
- Labels, pressures, and flows that are printed. A printed number is stated. A guess from line length is missing.
- Power sources and vents that are drawn.

An unclear symbol stays "unidentified" with a short description of the shape. Do not rename it to a standard valve.

## Brief

```
Schematic type: mechanical, hydraulic, or pneumatic
Medium:
Components:
- name | type | ports
Connections:
- from | to | medium | stated value or none
Missing:
Not modeled: symbols are not solids
```

Hydraulic and pneumatic diagrams use this same brief. Set the medium to the fluid or to air only when the sheet or the user says so.

A process flow or P&ID can use the same lists. Ask for line numbers and instrument tags when the user called it a P&ID and those tags are not on the sheet.

## Electrical diagrams

An electrical schematic, single-line diagram, wiring diagram, interconnection diagram, logic diagram, or harness drawing is documentation. Record components and connections the user showed. Do not create a wire as a swept solid, and do not send the diagram through `swa.cmd`.

## When the user also wants a part

Ask for the envelope, ports as circles only when they are through holes on one face, and the fastener pattern. Then leave this skill and load `part-families`. Port sizes that are not printed on the schematic are missing.

A pipe, flange, or thread shown only as a schematic symbol is an imported body under `solidworks-realistic-cad` after the user accepts STEP. The native runner cannot sweep a pipe centerline or cut a thread.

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

The schematic stays a function diagram in the reply and in the job description. It is not extruded. A Fusion electronics board is read with `fusion_mcp_electronics_read` only when the user asked for that board and the electronics document is open.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
