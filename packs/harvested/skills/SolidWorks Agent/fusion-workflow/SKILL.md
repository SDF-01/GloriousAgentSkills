---
name: fusion-workflow
description: >-
  Builds one Fusion part as an active component, a fully constrained sketch,
  named parameters, and an as-built joint when the part is already placed.
  Open before the first solid.
disable-model-invocation: true
---

# Fusion workflow

Track: Fusion 360. Open this file before the first solid. The design stays in parametric mode. A direct edit is not this workflow.

## Order

1. Create the component and activate it. Sketch only in that component.
2. Add each user parameter with a comment that names the feature it drives.
3. Fully constrain the sketch. Use geometric constraints, dimensions whose expressions are those parameters, and a coincident lock to the sketch origin. A blue sketch is unfinished. A sketch without that origin lock is unfinished.
4. Name the timeline feature for its role.
5. If the component is already at its finished pose, add an as-built joint. A joint that has to move the part stays a revolute, a rigid joint, or a slider.
6. Apply appearance/finish from the approved industrial-design brief when it exists. Cosmetic choices do not block mechanical capability tests. Do not insert a mandatory accent or ask for appearance-library names when the task is engineering infrastructure.

## Build

Replace the parameter name, the comment, and `already_placed` before running. The profile comes from the catalog skill. This script does not invent a rectangle.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    if design.designType != adsk.fusion.DesignTypes.ParametricDesignType:
        raise RuntimeError("Switch the design to parametric mode before the first solid.")
    root = design.rootComponent
    transform = adsk.core.Matrix3D.create()
    occurrence = root.occurrences.addNewComponent(transform)
    occurrence.activate()
    component = occurrence.component
    component.name = "Part"
    design.userParameters.add(
        "plateWidth",
        adsk.core.ValueInput.createByReal(mm(100.0)),
        "cm",
        "drives the named timeline feature",
    )
    sketch = component.sketches.add(component.xYConstructionPlane)
    sketch.name = "Profile"
    curve_count = (
        sketch.sketchCurves.sketchLines.count
        + sketch.sketchCurves.sketchCircles.count
        + sketch.sketchCurves.sketchFittedSplines.count
    )
    if curve_count == 0:
        raise RuntimeError("Sketch the profile in this component before the feature.")
    if sketch.sketchPoints.count > 0:
        sketch.geometricConstraints.addCoincident(
            sketch.sketchPoints.item(0),
            sketch.originPoint,
        )
    if not sketch.isFullyConstrained:
        raise RuntimeError("The sketch is blue. Lock it to the origin and dimension every curve.")
    already_placed = False
    if already_placed:
        joints = root.asBuiltJoints
        joint_input = joints.createInput(occurrence, None, None)
        joint_input.setAsRigidJointMotion()
        joint = joints.add(joint_input)
        joint.name = "AsBuilt"
    print("workflow", component.name, sketch.name)
```

If `asBuiltJoints` or `isFullyConstrained` is missing, stop and name that gap. Do not replace the as-built joint with a joint that moves the part.

## Check

The browser component is active. The sketch is fully constrained. The timeline feature has a role name. A part that was already in place has an as-built joint. The primary appearance is on the component.
