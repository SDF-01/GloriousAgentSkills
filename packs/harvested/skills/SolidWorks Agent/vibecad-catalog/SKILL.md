---
name: vibecad-catalog
description: >-
  Routes agentic vibe CAD requests to the SolidWorks design skill, part-family
  card, drawing brief, or schematic brief that matches the ask. Use when the
  user wants to design a part, build an assembly, make a print or blueprint,
  read a schematic, or turn a description or image into CAD.
  When the harness chose Fusion, follow the Fusion section.
---

# Vibe CAD catalog

This is the router for new design work in this repository. The editable model is a design job rebuilt by `swa.cmd`. A STEP file from build123d is an imported body. A drawing or schematic is a brief, because this runner does not save SLDDRW, PDF, or DXF.

## Route

A new design starts at `design-harness`. The harness reads one row from this catalog and then that one skill file.

1. Follow `design-harness` for which files to open. Do not load `design-intent` on every solid.
2. Load `prompt-to-parametric` when the input is a sentence, specification, photo, or drawing image.
3. Find the situation in [catalog.md](catalog.md). Use the track on that row.
4. Read that one skill file. Do not walk theory, school, art, style, and print before it. The harness classification is the order.
5. Native: load `part-families` and the named card, then `solidworks-design` to validate and run.
6. Imported: load `solidworks-realistic-cad` only after the catalog row says the runner cannot rebuild it and the user accepts a STEP body.
7. Brief: load `blueprint-types` for a print, or `mechanical-schematic` for a function diagram. Do not extrude the title block, the border, or the symbol art.
8. Fusion: follow the Fusion section of the skill that row names. The live session replaces `swa.cmd run`.

A row marked `planned` has no card yet. Ask the questions the nearest written card asks, say which card is missing, and follow the track. Do not invent a standard table for a planned row.

## Tracks

- `native`: `jobs/*.json`, then `.sldprt` and `.sldasm` after a passing build report.
- `imported`: script under `tools/cad/scripts/`, STEP under `output/<name>/`. SOLIDWORKS opens that file with File, Open. It is not a parametric job.
- `brief`: text in the reply and, when a job exists, in the job `description`. No claimed drawing file.

## Neighbors

Open `solidworks-sketch`, `solidworks-features`, `solidworks-holes`, `solidworks-drawings`, `solidworks-dfm`, or `cad-construction` only when the catalog row names that skill. An assembly still loads `solidworks-assemblies` from the harness.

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

The catalog row still picks the part skill. When the harness chose Fusion, that row's design intent is built from the skill's Fusion section. Native, imported, and brief rows keep their questions. The live session replaces `swa.cmd run`. A workspace row still opens the one `fusion-` skill it names.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
