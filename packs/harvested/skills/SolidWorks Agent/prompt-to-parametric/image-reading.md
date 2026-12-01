# Reading an image into claims

Look at the attached photo, sketch, or drawing before writing a job. Record observations in the claim register. Then apply `prompt-to-parametric`.

## What an image can state

These are stated when they are visible as text or as an unambiguous count:

- Dimension text, including units printed on the sheet
- Hole callouts such as `4X Ø6.6` or `M6`
- A title-block unit when no dimension carries its own unit
- A count of holes, slots, or legs that are fully in frame
- A material note printed on the sheet
- Symmetry when a centerline is drawn, or when the user says the part is symmetric

A drawing scale does not change callout values. A 1:2 view with `100` on the width is `plateWidth` 100 in the sheet unit.

## Arrangement

Write this from the picture before any feature:

- Count of each repeated part that is fully in frame.
- Which part touches which, and which parts share one axis.
- Which side is left and which is right. A mirror is stated only when both sides are visible.
- Which colors distinguish roles. Color is not a material.
- Which marks are notes or arrows, not solids.
- Which motion the arrow shows, and which part is still.

A pixel span is not a millimeter. If the picture has no callouts, sizes stay missing unless the user tells you to use a test scale. A test scale does not excuse a different arrangement.

Do not build a substitute pile when the runner cannot make a fork, a cross, a U-housing, or engraved text. Name that gap and stop. A substitute the user accepts still has to keep the same count, the same contacts, and the same left-right layout.

After `run`, compare the open assembly to that list. A cluster on one edge, a part through the base, a missing repeated instance, or one gray color for parts the reference separates by color is unmet, even when the report says success.

## What an image cannot state

Leave these missing:

- A size inferred from pixels, screen percent, or "it looks about a third"
- Thickness inferred from shading, shadow, or perspective
- A hole diameter inferred because the hole looks small
- Thread, counterbore, or depth inferred from a dark circle
- Material inferred from color
- Hidden faces behind the camera
- Fillet radius inferred from a rounded-looking corner with no callout
- A second view's size when the first view already states it and they disagree

A photo with a ruler, scale bar, or known reference object becomes stated only when the user says to read that reference. Record the marks you used and the uncertainty. If a mark is blurry, that claim stays missing.

## Views

Write which views you have: front, top, side, iso photo, section, detail, exploded view, or a single perspective snapshot.

A section view is the profile of the solid. Model that closed profile. Do not extrude the cutting-plane arrows. A detail view is that local profile at the stated scale, not a second part. An exploded view is the part count and the assembly order. It is not a stack of separated plates unless the user asked for that pose. A title block, a border, and a parts list are not extruded.

One photo shows one side. Features on the back are missing unless another view or the user shows them. Do not add a symmetric hole on a hidden face because the front has one.

Orthographic drawings can supply depth from a second view. A perspective photo cannot. Ask for the missing envelope axis.

## Reconciliation

Build one register, not one register per view.

- The same hole called out twice is one claim.
- Two views that give different numbers for the same edge conflict. Mark that claim missing and ask.
- A note such as `4X` multiplies a hole only when four centers are drawn or the note is explicit. Do not invent the fourth hole off-frame.
- Centerlines justify expressions around the origin. Without a centerline, ask whether the origin is the center or a corner.

## Image claim template

Put this in the job `description` after the user has answered the gaps you must ask:

```
Source: image plus user text.
Visible: one rectangular plate, four corner holes, thickness callout 8.
Stated: plateWidth 100, plateHeight 60, plateThickness 8, holeDiameter 6.6, hole count 4.
Derived: hole centers from holeInsetX and holeInsetY.
Missing: none.
Unsupported: none.
Tree: Plate/Body, Plate/BoltHoles, Plate/EdgeBreak.
```

If the image has no dimensions, the description stops at Visible and Missing, and no feature values are written yet.

## Sketches on paper

Treat handwriting as stated only when the glyph is readable. An unclear digit is missing. A freehand outline still maps through [translation-map.md](translation-map.md): a hand-drawn L is two plates, a hand-drawn hex is unsupported.

Arrows and leaders attach a number to the nearest edge they touch. When the leader target is ambiguous, ask which edge owns the number.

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

The arrangement from the picture is the list the screenshot must match: count, contacts, shared axis, left and right, role colors, notes, and motion. A pixel span is not a millimeter. After each component, compare `fusion_mcp_read` to that list.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
