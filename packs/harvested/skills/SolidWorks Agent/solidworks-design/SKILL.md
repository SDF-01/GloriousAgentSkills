---
name: solidworks-design
description: Plan, build, inspect, and validate SOLIDWORKS parts and assemblies as design jobs. Use when the user asks to design, model, change, mate, or reproduce a part, bracket, plate, shaft, enclosure, housing, or assembly in SolidWorks or SOLIDWORKS, including from a description, reference image, or 2D drawing. When the harness chose Fusion, follow the Fusion section.
---

# SolidWorks design

A new design starts at `design-harness`. This skill is the job writer the harness loads after the catalog names a specialist. Simple solids come from a design job and `swa.cmd`. When the request is a new design, a print, or a schematic, load `vibecad-catalog` and follow the card it names. When the input is a sentence, a specification, a photo, or a drawing, load `prompt-to-parametric` and finish its claim register before writing features. When the shape needs a polygon, slot, loft, sweep, thread, gear, or other geometry this runner rejects, use `solidworks-realistic-cad` and build123d, then export STEP for SOLIDWORKS. Do not drive the live session with Python COM or an MCP server.

Source workflow: [Solidworks Design](https://www.skillsdirectory.com/skills/thedixitjain-solidworks-design). The knowledge-base session scripts in that skill are not installed here. Standards that this project already tabulated, such as ISO 273 clearance holes, are used instead of remembered sizes.

## Start

1. Restate the goal, units, driving dimensions, material, fits, manufacturing process, and files to produce.
2. Ask one question when a missing dimension, datum, fit, material, or process would change the geometry. Do not invent those values. Do not write TBD, typical, or approximate sizes into the job.
3. If the user explicitly allows a non-geometry default, apply it and say which default was used.
4. Separate values that are stated, derived, assumed, or missing. A reference image or drawing does not fill in hidden sizes.
5. Put every driving size in `parameters`. Feature fields use numbers or expressions such as `plateWidth / 2 - holeInset`.
6. Default `units` to `mm`.

Load `cad-construction` when the concept is settled and the work is decomposition, a parameter table, or a feature sequence. Load `mechanical-design-principles` when the user is choosing part count, fasteners, fits, or a 3D-printed process. When the user asks about 3D printing, a design style, industrial design theory, a named design language, or composition, load `vibecad-catalog` and the matching `print-`, `style-`, `theory-`, `school-`, or `art-` skill before writing features.

## Plan before writing the job

Write the plan in the job `description` fields:

- Origin, datum, and sketch plane for the base solid.
- Feature order: base solid, same-plane through holes, shell, then fillets and chamfers.
- Named driving dimensions.
- Which component is fixed, then each mate and the degrees of freedom that remain.
- Acceptance measurements: envelope, hole count, hole diameters.

Read [recipes.md](recipes.md) when the request is a plate, cylinder, collar, shaft, or L-bracket.

## Build

Create each part in `parts` before any assembly that inserts it. The runner saves parts, then builds assemblies, in one `run`.

1. Add or edit `jobs/<name>.json`.
2. Run `swa.cmd validate jobs/<name>.json`.
3. Run `swa.cmd run jobs/<name>.json`.
4. Read the command output and `output/<job>/build-report.json`.
5. If the build fails, change the job and run it again.

`validate` is not a finished model. Do not report success when `run` or the build report has not passed. A screenshot is visual evidence only.

## Acceptance

After a successful run, report:

- Native `.sldprt` and `.sldasm` paths under the job output directory.
- Units, and the envelope from the build report when it is present.
- Which requested features were built and which this runner cannot build.

Do not replace an unsupported feature with different geometry unless the user accepts that substitute. This runner does not export STEP, STL, PDF, or DXF. Do not claim those files exist.

The solid builder accepts one rectangle, one circle, a rectangle with hub circles and holes, or a circle with a center hole. Set `"boss": true` on a circle to join a round hub onto a rectangle. A `cut` on that same plane with `end: "throughAll"` is folded into the extrude. A 360 degree `revolve` must be one rectangle that stays on one side of the axis. `fillet`, `chamfer`, `shell`, and `plane` are separate features.

Polygon profiles, slots, blind cuts, cuts on another plane, revolved cuts, partial revolves, sweep, loft, sheet metal, weldments, Hole Wizard threads, and drawings are outside this runner. A tendon run is a thin cylinder on the link. It is not a swept cable.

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

The job file is still the plan: parameters, feature names, and the description. Fusion builds that plan in the open document, one component at a time. Report the document name, the user parameters, the screenshot, and the clearance result. A missing size stays a question.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
