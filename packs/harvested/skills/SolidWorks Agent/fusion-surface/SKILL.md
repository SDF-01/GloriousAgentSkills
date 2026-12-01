---
name: fusion-surface
description: >-
  Models a Fusion surface from sections the user dimensioned, then thickens
  it at a thickness they name. Use only after the solid loft cannot build
  the shape and the user accepts a skin.
disable-model-invocation: true
---

# Fusion surface

Track: Fusion 360. Open this file only after the user accepts a skin the solid loft cannot build. A floor, a diffuser, or a nose is that later part. A wing element stays in `fusion-loft`.

## Ask

Ask for the sections and the skin thickness. One missing section or thickness is one question. A photograph is not a section.

## Build

Loft the sections as a surface, then thicken. Lengths in the job stay millimeters.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    sections = []
    thickness_mm = 0.0
    if len(sections) < 2 or thickness_mm <= 0.0:
        raise RuntimeError("Paste the sections and name the thickness before this skin.")
    profiles = []
    for section in sections:
        plane_input = root.constructionPlanes.createInput()
        plane_input.setByOffset(
            root.yZConstructionPlane,
            adsk.core.ValueInput.createByReal(mm(section["x_mm"])),
        )
        plane = root.constructionPlanes.add(plane_input)
        sketch = root.sketches.add(plane)
        points = adsk.core.ObjectCollection.create()
        for u, v in section["points"]:
            origin = sketch.origin
            model = adsk.core.Point3D.create(origin.x, origin.y + mm(v), origin.z + mm(u))
            points.add(sketch.modelToSketchSpace(model))
        spline = sketch.sketchCurves.sketchFittedSplines.add(points)
        if hasattr(spline, "isClosed"):
            spline.isClosed = True
        profiles.append(sketch.profiles.item(0))
    loft_input = root.features.loftFeatures.createInput(
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation
    )
    for profile in profiles:
        loft_input.loftSections.add(profile)
    if not hasattr(loft_input, "isSolid"):
        raise RuntimeError("This Fusion loft cannot make a surface. Stop and name that gap.")
    loft_input.isSolid = False
    feature = root.features.loftFeatures.add(loft_input)
    feature.name = "Skin"
    body = feature.bodies.item(0)
    faces = adsk.core.ObjectCollection.create()
    for index in range(body.faces.count):
        faces.add(body.faces.item(index))
    thicken_input = root.features.thickenFeatures.createInput(
        faces,
        adsk.core.ValueInput.createByReal(mm(thickness_mm)),
        False,
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation,
    )
    thick = root.features.thickenFeatures.add(thicken_input)
    thick.name = "SkinThickness"
    print("surface", feature.name, thick.name)
```

Replace `sections` and `thickness_mm` with the user's values. An endplate foot uses this thicken only when the user gave that thickness.

## Check

Screenshot before the next feature. The skin thickness is the named parameter. A solid loft is not substituted for this skin.
