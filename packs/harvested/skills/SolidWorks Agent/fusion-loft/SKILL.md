---
name: fusion-loft
description: >-
  Lofts a Fusion wing from closed sections the user supplied, then builds
  every counted flap, slot, endplate, gurney, vane, and pylon. Use when the
  user asks for a Fusion wing, spoiler, or blade.
disable-model-invocation: true
---

# Fusion loft

Track: Fusion 360. A wing opens `reverse-vehicle`, then this file. Open `fusion-aero-form` before the first flap. Open `style-house` for the finish. Do not run `swa.cmd` or `f360.cmd`.

The component is named `Loft` until the user names the airfoil. Timeline features are named `MainElement`, `Flap`, `Endplate`, `Gurney`, `Vane`, and `Pylon`.

## Ask

Ask for two or more closed sections. One missing section is one question. A photograph is not a section. Do not invent an airfoil table.

If `tipSweep` or `tipTwist` is nonzero, ask for the mid station. Do not invent its points. Ask for a leading-edge rail and a trailing-edge rail when the highlight has to stay smooth. A rail is built only from points the user supplies.

## Planform register

Write these user parameters in the job description before the loft. The car frame is ground, centerline, and front axle. Forward is +Z, right is +X, up is +Y.

- `span` moves the last plane toward +X.
- `rootChord` and `tipChord` scale that station only.
- `tipSweep` is a millimeter offset of the tip along +Z. `tipRise` is a millimeter offset along +Y. A sweep angle or a dihedral angle is one question until the user gives the offset.
- `tipTwist` and `incidence` are degrees the script applies to that station. `incidence` is the root twist.
- `mountingHeight` shifts the wing up.

Mirror the other side only when the user says the car is symmetric.

## Detail register

Write this after the planform and before the second solid. Build every row the user or the picture counted. Do not stop at the main element.

- Elements: count. Each flap is its own loft. A flap may scale the main section only when the user states that scale. Otherwise its sections are one question.
- Slot: `slotGap` and `overlap` between each pair. The solids meet across that gap. They do not occupy the same volume.
- Endplate: count, height, length, thickness, and which elements it touches. Its own component. The joint gap is `shutGap`.
- Gurney: height, thickness, and which element. A thin extrude on the trailing edge.
- Vanes or strakes: count, section, and height. Repeated vanes reuse one component definition.
- Pylons: count, section, and length. They locate the wing.
- Edge family: leading radius and trailing thickness, after the solids and the slots exist.

One missing size on a counted row is one question. A picture that shows more elements than the model fails.

## Build

Span is an offset from the Right plane (`yZConstructionPlane`). Chord lies along +Z. Thickness lies along +Y. Read the sketch axes and map points with `modelToSketchSpace`. Replace `stations` with the user's table before running. Leave it empty until they paste it.

```python
import math
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def rotated(u, v, degrees):
    rad = math.radians(degrees)
    c = math.cos(rad)
    s = math.sin(rad)
    return (u * c - v * s, u * s + v * c)

def section_point(sketch, along_chord, along_thick, z_mm, y_mm):
    origin = sketch.origin
    model = adsk.core.Point3D.create(
        origin.x,
        origin.y + mm(along_thick + y_mm),
        origin.z + mm(along_chord + z_mm),
    )
    return sketch.modelToSketchSpace(model)

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    stations = []
    mounting_height = 0.0
    if len(stations) < 2:
        raise RuntimeError("One missing section is one question. Paste two closed sections before this loft.")
    span = stations[-1]["x_mm"] - stations[0]["x_mm"]
    if span != 0 and (stations[-1]["z_mm"] != 0 or stations[-1]["twist_deg"] != 0):
        names = [station["name"] for station in stations]
        if len(names) < 3:
            raise RuntimeError("Sweep or twist needs a mid station. Paste its points.")
    for name, value in (("span", abs(span)), ("mountingHeight", mounting_height)):
        design.userParameters.add(name, adsk.core.ValueInput.createByReal(mm(value)), "cm", "")
    transform = adsk.core.Matrix3D.create()
    transform.translation = adsk.core.Vector3D.create(0, mm(mounting_height), 0)
    occurrence = root.occurrences.addNewComponent(transform)
    component = occurrence.component
    component.name = "Loft"
    profiles = []
    for station in stations:
        plane_input = component.constructionPlanes.createInput()
        plane_input.setByOffset(
            component.yZConstructionPlane,
            adsk.core.ValueInput.createByReal(mm(station["x_mm"])),
        )
        plane = component.constructionPlanes.add(plane_input)
        plane.name = station["name"]
        sketch = component.sketches.add(plane)
        sketch.name = station["name"] + "Section"
        points = adsk.core.ObjectCollection.create()
        for u, v in station["points"]:
            if station.get("normalized"):
                u = u * station["chord"]
                v = v * station["thick"]
            u, v = rotated(u, v, station["twist_deg"])
            points.add(section_point(sketch, u, v, station["z_mm"], station["y_mm"]))
        spline = sketch.sketchCurves.sketchFittedSplines.add(points)
        if hasattr(spline, "isClosed"):
            spline.isClosed = True
        else:
            raise RuntimeError("This Fusion API has no closed fitted spline. Ask for a closed polygon.")
        profiles.append(sketch.profiles.item(0))
    loft_input = component.features.loftFeatures.createInput(
        adsk.fusion.FeatureOperations.NewBodyFeatureOperation
    )
    for profile in profiles:
        loft_input.loftSections.add(profile)
    feature = component.features.loftFeatures.add(loft_input)
    feature.name = "MainElement"
    print("loft", feature.name)
```

Each station dict has `name`, `x_mm`, `z_mm`, `y_mm`, `chord`, `thick`, `twist_deg`, `points`, and optional `normalized`. Root `twist_deg` is `incidence`. Tip `z_mm` is `tipSweep`. Tip `y_mm` is `tipRise`. Set the mounting translation to `mountingHeight`.

A guide rail uses `loft_input.centerLineOrRails.addRail` with a path the user supplied. If that collection is missing, stop and name the gap. Do not invent the curve.

Open `fusion-sketch` on every station. The root chord dimension expression is `rootChord`. The tip chord dimension expression is `tipChord`. The thickness dimension expression is that station's thickness parameter, such as `rootThick` or `tipThick`. A parameter edit of `rootChord` or `tipChord` rebuilds that section.

Each flap repeats this loft in its own component, then is placed at `overlap` and `slotGap`. An endplate is a new component extruded to the stated height, length, and thickness, `shutGap` off the elements. A gurney is a rectangle of the stated height and thickness extruded along the trailing edge. A vane is one component, copied for the count. A pylon is the stated section extruded for the stated length.

## Check

This legacy loft example is not a live-accepted typed operation. Validate the API calls in the target Fusion version; failure or an unavailable section API leaves the section claim unverified.


After the main element, intersect the body with each station plane. Chord is the Z extent in millimeters. Thickness is the Y extent. A miss beyond the specified station tolerance fails. After each added feature, `measureMinimumDistance` times 10 must match `slotGap` or `shutGap` within the separately specified gap tolerance. A flap through the main element fails. Then screenshot the side, front, and top views and compare them to the detail register.

```python
import adsk.core
import adsk.fusion

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    component = None
    for index in range(design.rootComponent.occurrences.count):
        occurrence = design.rootComponent.occurrences.item(index)
        if occurrence.component.name == "Loft":
            component = occurrence.component
    if component is None:
        raise RuntimeError("The Loft component is missing.")
    body = component.bRepBodies.item(0)
    expected = {}
    station_tolerance_mm = None  # Set from the station requirement, not a universal default.
    if station_tolerance_mm is None or station_tolerance_mm <= 0:
        raise RuntimeError("Specify a positive station tolerance before this check.")
    if not expected:
        raise RuntimeError("Paste each station name with its chord and thickness before this check.")
    manager = adsk.fusion.TemporaryBRepManager.get()
    if not hasattr(manager, "planeIntersection"):
        print([name for name in dir(manager) if "plane" in name.lower() or "section" in name.lower()])
        raise RuntimeError("This Fusion API has no plane intersection. The section check cannot run.")
    for index in range(component.constructionPlanes.count):
        plane = component.constructionPlanes.item(index)
        if plane.name not in expected:
            continue
        wire = manager.planeIntersection(body, plane)
        box = wire.boundingBox
        chord = (box.maxPoint.z - box.minPoint.z) * 10.0
        thick = (box.maxPoint.y - box.minPoint.y) * 10.0
        chord_mm, thick_mm = expected[plane.name]
        print(plane.name, round(chord, 3), round(thick, 3))
        if abs(chord - chord_mm) > station_tolerance_mm or abs(thick - thick_mm) > station_tolerance_mm:
            raise RuntimeError(plane.name + " missed the specified station tolerance.")
```

Compare each printed chord and thickness with that station's table. Stress, downforce, and a lift coefficient stay unmet until a study the user asked to solve has been solved.
