---
name: fusion-pattern
description: >-
  Patterns one existing Fusion feature in a row or a circle. Use only after
  the harness has chosen Fusion and the user stated the count and spacing.
disable-model-invocation: true
---

# Fusion pattern

Track: Fusion 360. Open this file only after `fusion-design` names it.

## Ask

Ask rectangular or circular. Ask the count and the spacing or the total angle. The feature to pattern must already exist. A missing count is one question.

## Build

A rectangular pattern uses `rectangularPatternFeatures` with `SpacingPatternDistanceType`. A circular pattern uses `circularPatternFeatures` about the axis the user names. The pattern features are occurrences of that one feature. Separate components are used only when the user asked for instances.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def run(_context: str):
    count = 4
    spacing_mm = 20.0
    circular = False
    feature_name = "Hole"
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    feature = None
    for index in range(root.features.count):
        item = root.features.item(index)
        if item.name == feature_name:
            feature = item
            break
    if feature is None:
        raise RuntimeError("The named feature is missing.")
    entities = adsk.core.ObjectCollection.create()
    entities.add(feature)
    if circular:
        patterns = root.features.circularPatternFeatures
        pattern_input = patterns.createInput(entities, root.zConstructionAxis)
        pattern_input.quantity = adsk.core.ValueInput.createByReal(count)
        pattern_input.totalAngle = adsk.core.ValueInput.createByString("360 deg")
    else:
        patterns = root.features.rectangularPatternFeatures
        pattern_input = patterns.createInput(
            entities,
            root.xConstructionAxis,
            adsk.core.ValueInput.createByReal(count),
            adsk.core.ValueInput.createByReal(mm(spacing_mm)),
            adsk.fusion.PatternDistanceType.SpacingPatternDistanceType,
        )
    patterned = patterns.add(pattern_input)
    patterned.name = "Pattern"
    print("pattern", count, spacing_mm, circular)
```

Replace `count`, `spacing_mm`, `circular`, `feature_name`, and the axis with the values the user stated.

## Check

Screenshot with `fusion_mcp_read`. The count matches the parameter. An assembly then runs `fusion-clearance`.
