---
name: part-families
description: >-
  Selects a native SolidWorks part family and the questions, features, and
  edit handle for it. Use when the user asks for a plate, cover, pin, spacer,
  collar, shoulder stack, link, pulley, open box, L-bracket, or U-channel.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Part families

These families are native feature trees. Geometry samples live in `solidworks-design/recipes.md`. Read the card, then copy the matching sample and replace every size with the user's parameters. Do not paste a sample's placeholder names into a job if the card names a more specific parameter.

The runner rebuilds one rectangle, one circle, a rectangle with hub circles and holes, a circle with a center hole, or one 360 degree revolved rectangle, plus a same-plane through cut, shell, fillet, and chamfer. A second extrude in the same part stays a separate body. Split that shape into parts and mate them. Each card keeps its own profile. A barrel, a lip, a rib, or a snap in the reference is not this card.

## Cards

- [clearance-plate.md](clearance-plate.md)
- [cover.md](cover.md)
- [pin.md](pin.md)
- [spacer.md](spacer.md)
- [collar.md](collar.md)
- [shoulder-stack.md](shoulder-stack.md)
- [link.md](link.md)
- [pulley.md](pulley.md)
- [open-box.md](open-box.md)
- [l-bracket.md](l-bracket.md)
- [u-channel.md](u-channel.md)

## Nearby shapes

A disk, shim, standoff, dowel, axle, orifice plate, or motor mount uses the closest card above. Say which card you used. Catalog rows for those names are still `planned` in `vibecad-catalog/catalog.md`.

A slot, hex profile, blind hole, counterbore, countersink, side-face hole, groove, or swept handle is not one of these cards. Record it and wait for the user to accept a through circle, a split plate, or an imported STEP body from `solidworks-realistic-cad`.

Threads, gears, pipes, flanges, and bearings are imported bodies. They are not part families in this skill.

## After the card

Load `design-intent` so the parameters and the feature order match the edit handle. Load `solidworks-holes` when a fastener is named. Load `solidworks-assemblies` for the L, the U, the shoulder stack, and any cover that mounts on another part. Then `solidworks-design` validates and runs the job.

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

Read the card, then build that card's Fusion section. A U, an L, a link with hubs, and a stepped shaft are one component with one closed profile. The SolidWorks card's plate split stays the SolidWorks path.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
