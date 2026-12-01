# Worked job recipes

Sizes below are defaults when the user names the shape and no size. Replace them with stated dimensions. Units are millimeters.

The solid builder accepts a rectangle, a circle, or a rectangle plus circular holes. A through cut on the extrude plane is folded into that extrude. Do not use a polygon or a slot for a solid.

## Plate with holes

```json
{
  "type": "extrude",
  "name": "Body",
  "plane": "Front",
  "depth": "thickness",
  "profile": { "shape": "rectangle", "width": "width", "height": "height", "centered": true }
}
```

```json
{
  "type": "cut",
  "name": "BoltHoles",
  "plane": "Front",
  "end": "throughAll",
  "profiles": [
    { "shape": "circle", "diameter": "holeDiameter", "x": "width / 2 - insetX", "y": "height / 2 - insetY" },
    { "shape": "circle", "diameter": "holeDiameter", "x": "-(width / 2 - insetX)", "y": "height / 2 - insetY" },
    { "shape": "circle", "diameter": "holeDiameter", "x": "width / 2 - insetX", "y": "-(height / 2 - insetY)" },
    { "shape": "circle", "diameter": "holeDiameter", "x": "-(width / 2 - insetX)", "y": "-(height / 2 - insetY)" }
  ]
}
```

## Cylinder

```json
{
  "type": "extrude",
  "name": "Body",
  "plane": "Top",
  "depth": "length",
  "profile": { "shape": "circle", "diameter": "diameter" }
}
```

A Top-plane extrude grows in +Y.

## Collar or tube

Revolve one rectangle. For a vertical axis the rectangle's X is the radius. `x` is the inner radius and `width` is the wall. A solid cylinder sets `x` to 0.

```json
{
  "type": "revolve",
  "name": "Body",
  "plane": "Front",
  "axis": "vertical",
  "angle": 360,
  "profile": {
    "shape": "rectangle",
    "width": "wall",
    "height": "length",
    "x": "innerRadius",
    "y": 0,
    "centered": false
  }
}
```

A stepped shaft needs one revolve per diameter, saved as separate parts and mated, or the user must accept a single diameter. One revolve cannot carry a stepped profile.

## Joint link

A finger link is a narrow rectangle with a round hub at each end. `"boss": true` joins the hub. The hole is a circle at the same center without `boss`. Put the hub center on the rectangle end: `y` is `span / 2` and the rectangle height is `span`.

```json
{
  "type": "extrude",
  "name": "Body",
  "plane": "Front",
  "depth": "thickness",
  "profiles": [
    { "shape": "rectangle", "width": "web", "height": "span", "centered": true },
    { "shape": "circle", "diameter": "hub", "y": "-(span / 2)", "boss": true },
    { "shape": "circle", "diameter": "hub", "y": "span / 2", "boss": true },
    { "shape": "circle", "diameter": "hole", "y": "-(span / 2)" },
    { "shape": "circle", "diameter": "hole", "y": "span / 2" }
  ]
}
```

## Pulley

```json
{
  "type": "extrude",
  "name": "Body",
  "plane": "Front",
  "depth": "pulleyThickness",
  "profiles": [
    { "shape": "circle", "diameter": "pulleyDiameter" },
    { "shape": "circle", "diameter": "hole" }
  ]
}
```

## L-bracket

An L profile is a polygon, and this builder rejects polygon extrudes. Build two rectangular plates and mate them, or ask the user to accept a single flat plate. Do not emit a polygon extrude.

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

Plate with holes: one rectangle extrude and circle cuts. Cylinder: one circle extrude. Tube: a 360 degree revolve off the axis, or a circle with a concentric cut. Joint link: one sketch with the web and two hub circles, then two hole cuts. Pulley: circle extrude and a center bore. Open box: extrude, then shell. L and U: one closed profile of that outline. Replace every sample number with the user parameter.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
