---
name: prompt-to-parametric
description: >-
  Converts plain-text engineering descriptions and images into parametric
  SOLIDWORKS feature trees as design jobs. Use when the user describes a part
  or assembly in words, pastes a specification, or attaches a photo, sketch,
  or drawing and wants an editable model. Prompt-to-Parametric Translation:
  Converting plain-text engineering descriptions or images into parametric
  feature trees rather than dead, uneditable meshes.
  When the harness chose Fusion, follow the Fusion section.
---

# Prompt-to-Parametric Translation

Prompt-to-Parametric Translation: Converting plain-text engineering descriptions or images into parametric feature trees rather than dead, uneditable meshes.

The feature tree in this repository is `jobs/<name>.json`. `parameters` holds the driving numbers. Each part's `features` array is the rebuild order. `swa.cmd run` rebuilds native `.sldprt` and `.sldasm` files from that tree. A later edit changes a parameter or an expression and runs the job again.

## Load with

Load this skill before the first feature is written. Then load `solidworks-design` to validate and run, `solidworks-sketch` and `solidworks-features` for the geometry, `cad-construction` for the parameter tiers, `solidworks-holes` when a fastener is named, and `solidworks-assemblies` when the tree is more than one part.

`solidworks-realistic-cad` is the last resort for a shape this runner rejects. A STEP or STL file from that path is an imported body. Say that in the reply. Do not call it the feature tree.

## Dead geometry

Do not start from a mesh, and do not finish on one, when the request can be a job.

Leave these out of the deliverable unless the user asks for a preview file:

- STL, OBJ, GLB, 3MF, or any triangle mesh
- A build123d script whose only saved result is a mesh
- A STEP file standing in for a plate, shaft, hole pattern, fillet, or chamfer the job runner can rebuild

This repository has no mesh-to-feature importer. Do not promise to recover a feature tree from an STL.

## Translation loop

Copy this list and keep it until the build report passes:

```
- [ ] Source captured (text quotes, or image observations)
- [ ] Claim register written
- [ ] Function register written
- [ ] One question asked for gaps that change geometry
- [ ] Tree shape chosen (one part, split parts, or unsupported)
- [ ] Parameters named, values numeric
- [ ] Features mapped in rebuild order
- [ ] Parameter audit passed
- [ ] swa.cmd validate, then swa.cmd run
- [ ] Edit handle reported
```

## 1. Capture the source

For text, keep the user's geometric sentences. Copy numbers, units, and counts as written.

For an image, look at it and write observations before any job file. Use [image-reading.md](image-reading.md). A pixel span is not a millimeter. A shaded face is not a thickness. A dark hole is not a thread.

If both a sentence and an image exist, the sentence's numbers win. The image supplies counts, symmetry, and feature presence. A conflict between them is a missing claim, not an average.

## 2. Claim register

Give every geometric claim one class. Put the register in the job `description` so the tree remembers its source.

| Class | Meaning | Where it goes |
| --- | --- | --- |
| stated | A number, count, unit, material, or standard the user or a drawing callout gave | `parameters`, or the part `description` for material and thread callouts |
| derived | Computed from stated names | A feature field expression |
| assumed | A default the user explicitly allowed | A parameter, named as assumed in the description |
| missing | Needed to build, and absent | Ask once. Leave it out of the job until answered |
| unsupported | The runner cannot rebuild it | Description only. No substitute feature until the user accepts one |

`parameters` values are numbers. Expressions such as `plateWidth / 2 - holeInsetX` belong on feature fields (`depth`, `width`, `x`, `y`, `diameter`, `radius`, `distance`, `thickness`). The expression language is `+`, `-`, `*`, `/`, parentheses, and parameter names.

## Function register

Write this in the job `description` after the claim register and before the feature tree. `design-harness` and `fusion-harness` use the same fields.

- Action: what moves, what stays, and what must not pass through another solid.
- Load: magnitude, direction, and the faces that carry it. A missing load is the one question when the user said the part must hold, lift, clamp, hinge under load, or seal. A shape-only request keeps the thickness they gave and leaves the load unnamed.
- Interface: each contact locates a part or carries load. Both only when the user required both.
- Motion: grounded part, moving part, and axis.
- Material: named or missing. Do not supply a modulus, a yield strength, or a safety factor from memory.
- Acceptance: motion returns to the start pose, clearance-fit pins do not overlap hole material, and every thick region names its load. Stress, deflection, and a safety factor stay unmet until a study the user asked to solve has been solved.

A formula stays in the description beside the stated load, section, and modulus. It does not go in a feature expression. The job language remains `+`, `-`, `*`, `/`, and parentheses.

## 3. Words that are not sizes

| Wording | Action |
| --- | --- |
| about, roughly, around, approximately, -ish | missing |
| typical, standard, normal, with no named standard | missing |
| a bit, slight, generous, small radius | missing |
| make it stronger, lighter, stiffer | Ask for the load and the allowable deflection. The thickness that follows is a primary parameter the user accepts. A formula stays in the description beside the stated load, section, and modulus. It does not go in a feature expression. |
| scale it, twice as big | missing until one driving size or a numeric factor is named |
| like the last one, same as before | stated only when this chat already has those numbers |
| M6 hole, 1/4-20 hole | load `solidworks-holes`. Ask clearance, tap, or counterbore when the sentence does not say |
| sharp corners | fillet and chamfer omitted |
| break the edges, deburr | missing chamfer distance |
| aluminum, steel, printed | material or process stated. FDM numbers apply only when the user said 3D printed |

Ask one question that covers the missing claims that change the solid. Do not fill them with a remembered shop default.

## 4. Choose the tree

Read [translation-map.md](translation-map.md) before inventing a feature.

Use one part when the solid is one rectangle, one circle, a rectangle with circular hubs and holes, a circle with a center hole, or one 360 degree revolved rectangle, plus shell, fillet, and chamfer.

Split into parts, then mate them, when the sentence describes an L, a U, or a second body that must sit on another face. Each part keeps its own feature list. A second extrude in the same part does not union with the first, so a rib, boss stack, or bent plate is several parts. State that split in the job description and build it. An L made of two plates is the feature tree this runner can rebuild.

A stepped shaft is one revolve part per diameter. Ask before collapsing it to a single diameter. A counterbore, countersink, or blind hole stays unbuilt until the user accepts a through circle as the model.

Mark unsupported, and stop that feature, for a slot, polygon profile, blind hole, countersink, hole on another face, revolved cut, partial revolve, sweep, loft, sheet-metal flat, weldment, or Hole Wizard thread. A thread the user named still gets its drill diameter as a circle and the callout in the part description.

Any other substitute waits for a yes. Write the accepted substitute as assumed.

## 5. Name the parameters

camelCase, role then measure: `plateWidth`, `holeInsetX`, `pinHoleDiameter`.

One driving number gets one parameter. A four-hole pattern stores `holeInsetX` and `holeInsetY` once. The four centers are expressions, so one edit moves the pattern.

Fit sizes stay independent of the solid they pass through. `pinDiameter` and `pinHoleDiameter` are both parameters when both exist.

Allowed literals inside features: `0` on the origin, `360` on a full revolve, and `centered`. Every other driving size is a name or an expression.

## 6. Map claims onto features

Rebuild order inside each part:

1. Base `extrude` or `revolve`, named `Body` unless the user named it.
2. Same-plane `cut` features with `end: "throughAll"` and circle profiles. The runner folds these into the extrude.
3. `shell`, then `fillet`, then `chamfer`.
4. `plane` features used as mate datums, after the size they offset from.

Feature names stay stable and specific: `Body`, `BoltHoles`, `PinHole`, `OuterRounds`, `EdgeBreak`. Fillet and chamfer `features` lists name earlier features in that part.

Sketch plane follows the sentence's base:

- A plate whose thickness is the short direction: `Front`, depth is thickness, sketch X and Y are the face.
- A pin or shaft along its length: `Top` circle extrude, depth is length, growth is +Y.
- A collar, tube, or bushing: `Front` revolve, `axis: "vertical"`, `angle: 360`, one rectangle on the positive-X side of the axis.

Hole centers on a centered plate use `width / 2 - inset`. Keep the center at least `diameter / 2` inside the rectangle. Negative centers use `"-(plateWidth / 2 - holeInsetX)"`.

## 7. Write the job

Follow `solidworks-design` for the file, `swa.cmd validate`, and `swa.cmd run`.

The job `description` is the translation record. Include source, class summaries, the feature order, and anything left unbuilt. Part descriptions carry material, fastener callouts, and local assumptions.

Worked translations are in [examples.md](examples.md).

## 8. Prove the tree is parametric

Parameter audit, before `run`:

- Every stated driving size appears once in `parameters`.
- Feature fields that move when that size changes reference the name or an expression.
- A second copy of the same millimeter value is a failed audit.
- `parameters` contains numbers, never expression strings.
- Unsupported claims have no `slot`, `polygon`, blind cut, or partial revolve hiding in `features`.

Then validate and run. Read `output/<job>/build-report.json`. A saved file with a failed report is an unfinished translation. After a passing run, load `verify-report` before saying the model matches the prompt.

After a passing run, tell the user the edit handle: the parameter name, what it controls, and that the next step is to change that number and run the job again. Do that second run when the user asks to prove the tree. Change one primary parameter, run, compare the envelope, then restore the requested value and run again so the delivered model matches the request.

## 9. Reply

Report:

- The tree: part, then feature names in order.
- Parameters: name, value, class.
- Claims still missing or unsupported.
- Native paths after a passing build report.
- The edit handle.

Worked phrase mappings: [translation-map.md](translation-map.md). Image procedure: [image-reading.md](image-reading.md). Full translations: [examples.md](examples.md).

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

The claim register, the function register, and the arrangement are written before any script and before the feature tree. A Fusion request then opens `fusion-harness`. Parameters become Fusion user parameters. Features become timeline features in the same order. A mesh is not the deliverable.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
