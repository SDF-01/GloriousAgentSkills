---
name: fusion-mirror
description: >-
  Mirrors one Fusion component across the centerline after the user says the
  part is symmetric. Use only for that stated symmetry.
disable-model-invocation: true
---

# Fusion mirror

Track: Fusion 360. Open this file only after the user says the part is symmetric. The source stays one component. Do not model the other side as a second copy with new numbers.

## Ask

If the user has not said symmetric, stop. Do not infer symmetry from a picture of one side.

## Build

The mirror plane is the Right plane, `yZConstructionPlane`, which is the car centerline. Mirror the finished source body.

```python
import adsk.core
import adsk.fusion

def run(_context: str):
    symmetric = False
    if not symmetric:
        raise RuntimeError("The user has not said this part is symmetric. Do not mirror it.")
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    component = root.occurrences.item(root.occurrences.count - 1).component
    entities = adsk.core.ObjectCollection.create()
    entities.add(component.bRepBodies.item(0))
    mirror_input = component.features.mirrorFeatures.createInput(
        entities,
        component.yZConstructionPlane,
    )
    feature = component.features.mirrorFeatures.add(mirror_input)
    feature.name = "Mirror"
    print("mirror", feature.name)
```

Set `symmetric` true only when the user said so. The mirrored result is the other side of this component.

## Check

Run `fusion-capture`. The body count matches the register, including the mirrored side. A second component with copied numbers fails.
