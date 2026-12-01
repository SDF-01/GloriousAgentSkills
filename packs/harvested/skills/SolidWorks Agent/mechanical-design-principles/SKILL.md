---
name: mechanical-design-principles
description: Apply mechanical design rules for SolidWorks parts, brackets, mounts, housings, and assemblies. Use when choosing part count, fasteners, fits, wall thickness, snap-fits, or a 3D-printed process. Pairs with cad-construction for the job structure. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Mechanical design principles

Adapted from [Mechanical Design Principles](https://www.skillsdirectory.com/skills/ed3design-mechanical-design-principles). The citation index is [sources.md](sources.md). It names the work and the skill that receives the decision. It does not copy book text, tables, or diagrams. State the function of a feature before adding it. If removing it changes nothing functional, leave it out.

## Part count and interfaces

One part is better than two fastened parts when this runner can build that one part. This runner's one part is a rectangular or circular extrude, optionally with circular holes, or a single 360 degree revolved rectangle. An L profile, a slot, or a stepped shaft cannot be monolithic here. Split those into parts that the builder accepts, and say why.

Each mate or fastener is an interface. A fastener locates a part or carries load, not both, unless the user required that. Three contact points define a plane. More than three over-constrains unless the extra contacts are intentional and named.

Prefer one fastener size in an assembly. List mixed sizes only when the user specified them.

## Parameters

Every driving dimension is a parameter or an expression. Derived positions reference the purchased-part pattern, for example `mountX = patternSpacing / 2`, rather than a copied number.

Place known purchased parts first: their outline, hole pattern, and keep-out. The plate or housing references those parameters. Do not draw the housing and then hope the holes land on the part.

## Process numbers

Use these only when the user said the part is FDM 3D printed. Do not apply them to a machined SOLIDWORKS part. For a printed body, orientation, wall, clearance, or joint, load the matching `print-` skill. Those skills use the numbers in this file and do not keep a second table.

- Overhangs steeper than 45 degrees from vertical need support or a redesign.
- Sliding fit clearance is about 0.3 mm to 0.5 mm. Press fit is about 0.1 mm to 0.2 mm interference. Print a critical fit before treating it as final.
- Wall thickness follows `perimeters * nozzleDiameter` when a nozzle size is known. Do not invent a nozzle.
- Touched edges are about R0.5 mm to R1 mm. Insertion edges get a chamfer. This runner fillets a whole earlier feature, not one selected edge.

For machining, sheet metal, or molding, use `solidworks-dfm`. The FDM numbers above do not transfer.

Snap-fits, print-in-place gaps, and living hinges are not job features. Describe them only as intent, and do not fake them with a circle cut.

## Service

Name the part that must come off first. If a joint needs a tool, say which one. Orientation-sensitive parts need a geometric key the model can build, such as an offset hole, not a note the runner cannot emboss.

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

The FDM numbers in this file stay the source. In Fusion they are user parameters: overhang limit, sliding clearance, press interference, wall as perimeters times the stated nozzle, and edge radius. Print skills read those parameters. They do not copy a second table. The reference section is the solid. A rectangle is used only when the reference is a plate. A snap, a living hinge, and a print-in-place hinge are built by those print skills.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
