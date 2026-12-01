---
name: fusion-sketch
description: >-
  Adds Fusion sketch dimensions and constraints tied to user parameters. Use
  when a profile must rebuild from a named size such as rootChord or tipChord.
disable-model-invocation: true
---

# Fusion sketch

Track: Fusion 360. Open this file when a profile is created. `fusion-loft` uses it on every station.

## Ask

Ask which user parameter drives the dimension. One missing parameter name is one question. Do not leave a sketch as free points.

## Build

Add coincident, tangent, equal, horizontal, and vertical constraints for the curves that share them. Add a distance dimension for each driving size. Set `parameter.expression` to the user parameter name.

A wing root chord dimension uses `rootChord`. A tip chord dimension uses `tipChord`. A station thickness dimension uses that station's thickness parameter, such as `rootThick` or `tipThick`.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    sketch = root.sketches.item(root.sketches.count - 1)
    start = sketch.sketchPoints.item(0)
    end = sketch.sketchPoints.item(1)
    dimension = sketch.sketchDimensions.addDistanceDimension(
        start.geometry,
        end.geometry,
        adsk.fusion.DimensionOrientations.AlignedDimensionOrientation,
        adsk.core.Point3D.create(0, mm(5), 0),
    )
    dimension.parameter.expression = "rootChord"
    print("dimension", dimension.parameter.expression)
```

Replace the point pair and the expression with the station being dimensioned. Use `tipChord` on the tip station. Use the station thickness parameter on the thickness dimension. Add `geometricConstraints` for coincident, tangent, equal, horizontal, and vertical only where those curves exist.

## Check

A parameter edit of `rootChord` or `tipChord` must move that dimension. A sketch with no dimension on the driving size is unfinished.
