---
name: solidworks-sketch
description: Define SolidWorks sketch planes, closed profiles, and driving dimensions in design jobs. Use when creating or editing sketches, profiles, rectangles, circles, slots, polygons, or sketch planes for a SOLIDWORKS part. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# SolidWorks sketches

A job sketch is a closed profile on a named plane. The runner fully defines it from the profile fields. Do not leave a size as a raw number inside a feature when that size drives the design. Put it in `parameters`.

## Planes

| Plane | Sketch axes | Blind extrude |
| --- | --- | --- |
| Front | Model X and Y | +Z |
| Top | SOLIDWORKS Top-plane sketch orientation | +Y |
| Right | SOLIDWORKS Right-plane sketch orientation | +X |

`plane` may also be the `name` of an earlier `plane` feature in that part. Create the reference plane before any sketch that uses it.

## Profiles

Use `profile` for one region. Use `profiles` for several regions in the same sketch, such as a hole pattern.

| shape | Required fields | Solid builder |
| --- | --- | --- |
| rectangle | `width`, `height`. `centered` defaults to true. `x` and `y` move the rectangle. | Allowed as the base extrude or as the only revolve profile. |
| circle | `diameter`. `x` and `y` are the center. Omit them to place the circle on the sketch origin. | Allowed as a base extrude or as a hole folded into a rectangular extrude. |
| slot | `length`, `width`. Optional `x`, `y`, and `angle`. | Parses, then the solid builder rejects it. |
| polygon | `points` as an ordered closed loop. The first point is not repeated at the end. | Parses, then the solid builder rejects it. |

A centered rectangle uses the sketch origin as its center. Set `centered` to false when the corner must sit on the origin, and set `x` and `y` to that corner.

## Closed and defined

- Every extrude, cut, and revolve profile must be closed.
- Polygon points must meet. Do not rely on a duplicate closing point.
- A revolve profile stays entirely on one side of the axis. For `axis: "vertical"`, keep X greater than zero. For `axis: "horizontal"`, keep Y greater than zero.
- One sketch produces one feature. Do not stack several sketches before the first solid.

## Expressions

Quantities are numbers or strings. Strings may use `+`, `-`, `*`, `/`, parentheses, and parameter names:

`plateWidth / 2 - holeInset`

Negative coordinates are valid. Write `"-(plateWidth / 2 - holeInset)"` when the whole expression is negative.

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

Front, Top, and Right map to `xYConstructionPlane`, `xZConstructionPlane`, and `yZConstructionPlane`. A rectangle, circle, slot, or polygon that this skill can describe is a closed sketch profile. Driving sizes are user parameters. An offset plane is `constructionPlanes` `setByOffset` before the sketch that uses it.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
