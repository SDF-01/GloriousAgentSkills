---
name: solidworks-features
description: Order and author SOLIDWORKS extrude, cut, revolve, fillet, chamfer, shell, and reference-plane features in design jobs. Use when adding or changing part features, holes, rounds, or shells. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# SolidWorks features

Feature order in the part `features` array is the rebuild order. Use this order:

1. Base extrude or revolve.
2. Later bosses and cuts.
3. Holes and shell.
4. Fillets and chamfers.

Patterns and mirrors are not feature types. Repeat a hole with `profiles` on one cut, or repeat a solid by placing component instances in an assembly.

## Extrude and cut

An extrude is one rectangle, one circle, a rectangle plus circles, or a circle plus smaller circles. `end` is `blind`, `midPlane`, or `throughAll`. Do not set `offset` on an extrude. Use a `plane` feature when the sketch must leave the origin plane. Solid creation still starts on Front, Top, or Right. An offset plane is for mates, not for a new extrude.

A circle with `"boss": true` is joined onto the rectangle, so a narrow web can carry a round joint hub. A circle without `boss` is a hole. A circle extrude can include more circles as a center hole, which is how a pulley is built. These hubs and holes are boolean solids. A separate `cut` feature is not sent to SolidWorks. A blind cut, a reversed cut, a cut on another plane, or a non-circle cut fails the build.

`color` on a feature is three numbers from 0 to 1, red then green then blue. Use it when a pulley, pin, or tendon must read as a different part of the mechanism.

`merge` defaults to true. Each extrude is still its own solid body. A second extrude does not automatically union with the first.

## Revolve

`axis` is `vertical` or `horizontal`. `angle` must be 360. The profile must be one rectangle that does not cross the axis. For a vertical axis, keep the rectangle at X greater than or equal to zero. A rectangle that touches the axis is a solid cylinder. A rectangle offset from the axis is a tube.

Do not set `cut` to true. A revolved cut is not sent to SolidWorks. A stepped profile is not a single revolve. Use one revolve part per diameter.

## Fillet and chamfer

```json
{ "type": "fillet", "name": "OuterRounds", "radius": "outerRadius", "features": ["Body"] }
```

```json
{ "type": "chamfer", "name": "EdgeBreak", "distance": "chamfer", "features": ["Body"] }
```

`features` names earlier features in the same part. Put fillets after holes. Keep an outer round and an inner fillet as two features when their radii differ. Keep the radius below half the thinnest wall.

## Shell

```json
{ "type": "shell", "name": "Walls", "thickness": "wall", "removeFace": "plusZ" }
```

`removeFace` is `plusX`, `minusX`, `plusY`, `minusY`, `plusZ`, or `minusZ`. `outward` grows the shell outside the solid. Shell after the solid and its openings, and before cosmetic fillets.

## Reference plane

```json
{ "type": "plane", "name": "Back", "from": "Front", "distance": "thickness" }
```

`from` is `Front`, `Top`, `Right`, or an earlier plane name. Later sketches and mates can use this plane by name. Set `reverse` when the offset must go opposite the source plane normal.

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

Base extrude or revolve, then joined hubs, then circle cuts, then shell, then fillet and chamfer. A polygon, a slot, a U, and a second feature on the same body are legal in Fusion. Name each timeline feature. A cut on another plane is a new sketch on that construction plane. A blind cut uses `setDistanceExtent`. A through cut uses `setAllExtent`.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
