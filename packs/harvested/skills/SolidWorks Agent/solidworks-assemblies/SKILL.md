---
name: solidworks-assemblies
description: Build SOLIDWORKS assemblies and mates in design jobs. Use when inserting components, fixing a base part, or adding coincident, concentric, distance, parallel, perpendicular, tangent, angle, or lock mates. When the harness chose Fusion, follow the Fusion section.
---

# SolidWorks assemblies

Load the matching `asm-` skill for insertion order, a subassembly face, a fastener stack, a pin, a hinge, or the closing check. The mate fields in this file stay the source. List every part before the assemblies that use it. A later assembly may insert an earlier assembly. One component is the skeleton and is `fixed`. That skeleton is the base, housing, or largest static part. Do not leave the first inserted part floating and do not fix every part.

## Placement

`x`, `y`, and `z` are translations in job units. `rotX`, `rotY`, and `rotZ` are degrees about the assembly axes, applied in that order. Use placement to get the component near its mate pose. Mates are the constraint of record.

```json
{ "part": "Plate", "instance": "Plate", "fixed": true }
```

```json
{ "assembly": "BracketStack", "instance": "Stack", "fixed": true }
```

`instance` is the name mates use. It must be unique in that assembly.

## Mates

Types: `coincident`, `concentric`, `distance`, `parallel`, `perpendicular`, `tangent`, `angle`, `lock`.

`align` is `aligned`, `antiAligned`, or `closest`. `distance` and `angle` mates set `distance` or `angle`. `flip` reverses the solution when the aligned direction is wrong.

Mate the component before inserting the next one in the job. Each component after the skeleton needs enough mates to remove the degrees of freedom the design requires. `lock` freezes whatever pose the earlier mates produced. Do not use `lock` as a substitute for a missing concentric or coincident mate.

## Entities

```json
{
  "type": "concentric",
  "name": "PinInHole",
  "a": { "component": "Pin", "feature": "Body", "face": "cylinder" },
  "b": { "component": "Stack", "part": "Plate", "feature": "PinHole", "face": "cylinder", "cylinder": "inner" }
}
```

- `component` is the instance name.
- `plane` is `Front`, `Top`, `Right`, or a plane feature name.
- `feature` plus `face` selects a face of that feature. `face` is `plane` or `cylinder`.
- `cylinder` is `outer` or `inner` when the feature has more than one cylindrical face.
- Set `part` when the face belongs to a part inside a subassembly instance.

A mate count of one less than the component count is not proof. Check that the pin is concentric with the hole and seated on the intended face, and say which motion is still free.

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

Each part is an occurrence. One is grounded. Placement is the finished pose. Then one joint: coincident faces become a rigid joint, concentric cylinders become a revolute or cylindrical joint, distance and angle become the joint offset, and lock is a rigid joint after the real joint exists. Use aligned geometry. The side is chosen in the occurrence transform. Mate the current occurrence before the next one. A face on a child occurrence uses that occurrence.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
