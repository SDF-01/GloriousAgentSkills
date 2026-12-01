---
name: design-intent
description: >-
  Captures SolidWorks design intent as parameters, expressions, feature order,
  and one fixed skeleton in a design job. Use when planning how a part or
  assembly should behave after a dimension, hole pattern, or mate changes.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Design intent

Design intent is the plan for how the model behaves after a change. [SOLIDWORKS SolidPractices: Efficient Modeling](https://forum.solidworks.com/wiki/aGgKRBg_T16hrkzsbwUBsQ/efficient-solidworks-modeling) builds that plan into sketch relations, driving dimensions, feature end conditions, patterns, equations, mates, and a skeleton. [Engineers Rule](https://www.engineersrule.com/managing-complex-parametric-relationships-in-solidworks/) keeps the parent and child chain visible by naming the geometry.

In this repository the plan is the design job. `parameters` holds numbers. Feature fields hold names or expressions. Feature order is the parent chain. One assembly component is fixed and is the skeleton.

## One number, one parameter

A size the user will edit gets one camelCase parameter: `plateWidth`, `holeInsetX`, `pinHoleDiameter`.

`parameters` values are numbers. An expression such as `plateWidth / 2 - holeInsetX` goes on the feature field that moves. The expression language is `+`, `-`, `*`, `/`, parentheses, and parameter names.

A second copy of the same millimeter value fails the intent. Four hole centers share `holeInsetX` and `holeInsetY`. Two plates that share a thickness share `thickness`.

Fit diameters stay separate from the solid they pass through. `pinDiameter` and `pinHoleDiameter` are both parameters when both exist.

## Fully defined, with little redundancy

This runner defines a profile by its fields. A rectangle needs `width` and `height`. A circle needs `diameter`. A center that is not the origin needs `x` and `y`. That field set is the fully defined sketch.

Do not add a parameter that repeats a relation the expression already enforces. Equal hole spacing is one inset, not a dimension on every gap. A centered rectangle uses `centered: true` and the origin. It does not also store a corner coordinate that restates the center.

Symmetry about the origin is a pair of expressions, one of them negated: `"plateWidth / 2 - holeInsetX"` and `"-(plateWidth / 2 - holeInsetX)"`. That pair is this runner's mirror relation.

Allowed literals on a feature are `0` at the origin, `360` on a full revolve, and `centered`. Every other driving size is a name or an expression.

## Feature order is the parent chain

Inside each part, write features in the order a later edit must rebuild:

1. Base `extrude` or `revolve`, usually named `Body`.
2. Same-plane `cut` features with `end: "throughAll"` and circle profiles. The runner folds those cuts into the extrude. They are still named features in the job so the user can point at `BoltHoles`.
3. `shell`.
4. `fillet`, then `chamfer`.
5. `plane` features that later mates use, after the size they offset from.

Name every feature for the role: `Body`, `BoltHoles`, `PinHole`, `OuterRounds`, `EdgeBreak`. A later request can name that feature. `Boss-Extrude1` is not a name.

Fillets and chamfers list the earlier feature they depend on. Put them after the solid and the holes so a hole edit does not leave the round referring to a missing parent.

A second extrude in the same part does not union with the first. When the change the user wants is "one piece," split the shape into parts and mate them. Each part keeps its own parent chain.

## End conditions

An extrude `depth` is the parameter for thickness or length. `end` is `blind` for that depth. A through hole uses `end: "throughAll"` on the same plane as the extrude, so the hole stays through after the thickness changes.

`midPlane` is legal on an extrude when the user wants the solid centered on the plane. Say so in the description. Do not also offset the sketch by half the depth.

A revolve is a full turn: `angle` 360, one rectangle on one side of the axis. A vertical axis keeps the rectangle at X greater than or equal to zero. Touching the axis is a solid. A gap is a wall. A stepped shaft is a new part per diameter, not a second rectangle on the same revolve.

## Skeleton

The skeleton is the one component with `fixed: true`. It is the base, housing, or largest part that should not move when other sizes change.

Later components get placement near the pose, then mates. Mates are the constraint of record. `lock` freezes a pose that coincident, concentric, distance, or angle mates already solved. It does not replace a missing mate.

Shared hole positions use the same parameter names on every part that must stay aligned. Changing `holeInsetX` then moves every plate that references it.

## What this job cannot store

Configurations and design tables are unsupported. A second size is a parameter the user asked to change, then another `swa.cmd run`. Do not write a silent configuration.

There is no equation manager beyond the field expressions above, no derived sketch, and no sketch-relation object. The profile fields and expressions are the relations.

When you report the model, name the edit handle: which parameter changes which feature, and which feature is the parent. That report is the parent and child chain a FeatureManager would show.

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

Each driving size is a Fusion user parameter. The feature that uses it is named. A later change edits the parameter. Configurations and a design table stay out unless the user asked for them.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
