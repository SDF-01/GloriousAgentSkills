---
name: blueprint-types
description: >-
  Chooses an engineering drawing type and writes a drawing brief from a
  SolidWorks design job. Use when the user asks for a blueprint, detail
  drawing, assembly drawing, installation drawing, arrangement drawing, or
  print. Does not create SLDDRW, PDF, or DXF files.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Blueprint types

A blueprint has a type. [ASME Y14.24](https://www.asme.org/codes-standards/find-codes-standards/y14-24-types-applications-engineering-drawings) separates those types. This skill picks one type and writes the brief. `swa.cmd` saves `.sldprt` and `.sldasm` only. Do not claim a drawing file, PDF, or DXF was created.

Load `solidworks-drawings` for views, datum rules, hole tables, BOM rows, and true-position math. This skill does not repeat that math.

Finish the solid, or say which solid is still missing, before writing dimensions into the brief.

## Pick one type

Ask when the sentence could be more than one type. Use these tests:

- One part, fully defined: monodetail drawing.
- Several parts, each fully defined on one sheet: multidetail drawing.
- How named parts go together, with items and assembly requirements: assembly drawing.
- Parts joined so they ship as one item, and the pieces are defined by the assembly requirements: inseparable assembly drawing.
- How an item sits in a larger product, with interfaces and the space it needs: installation drawing.
- Where major items sit relative to each other, without every part dimension: arrangement drawing.

Control drawings (altered item, selected item, modification, procurement, vendor item, source control) need the specification the user already has. Record that specification. Do not invent a vendor, a cage code, or an altered feature.

A mechanical schematic is not a drawing of shape. Load `mechanical-schematic`.

An electrical schematic, wiring diagram, interconnection diagram, or harness drawing is documentation. List the connections the user stated. Do not build a cable as a swept solid from the diagram.

## Brief

Write this in the reply. When a job exists, copy the same text into the job `description`.

```
Drawing type:
Units:
Projection: first angle or third angle, asked when unstated
Views:
Datums: only faces or axes the user identified
Driving dimensions: parameter names and values
Hole table: feature, diameter, count, position expression
Thread callouts: from the part description
Material and general tolerance: only if the user supplied them
Title block: only fields the user supplied
BOM: parts that exist, plus fasteners the user named
Not on this runner: no SLDDRW
```

Dimension chains start at the stated datum. Chain totals must match the parameters. A reference dimension does not become a second driving parameter.

A section is required in the brief before an internal diameter or a blind depth is described as shown. Hidden-line inference is not a measurement.

## Type notes

Monodetail: one part name, its feature order, and every driving parameter.

Multidetail: one block per part. Shared parameters are listed once and named on each part that uses them.

Assembly: item numbers match the job components. Include the fixed skeleton and each mate by name. Piece dimensions stay on the detail briefs.

Inseparable assembly: say the pieces are defined by the assembly requirements. Still list each part the job actually contains. Do not drop a part from the model because the drawing type allows it.

Installation: interfaces, mating faces, and the envelope. Ask for the surrounding product dimensions that are missing. Do not invent the machine the part mounts to.

Arrangement: positions of major items. Omit part-level fillets and hole insets unless the user asks for them on this sheet.

## Scale and units

Callout numbers are the model sizes. A sheet scale does not multiply them. Job units stay the brief units. Do not convert inches to millimeters inside the brief.

Tolerances, feature control frames, weld symbols, and surface texture stay empty until the user supplies them. Load `solidworks-drawings` when they do.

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

A drawing brief stays text until the user asks for a Fusion drawing. Then open `fusion-drawing`: one sheet, one base view, the standard and sheet size the user named. The title block and the border are not extruded.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
