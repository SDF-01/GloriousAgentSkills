---
name: solidworks-realistic-cad
description: Build realistic CAD that the SolidWorks job runner cannot model, using build123d and the VibeCAD skills, then export STEP for SOLIDWORKS. Use for polygons, slots, lofts, sweeps, helices, threads, fasteners, gears, pipes, flanges, bearings, or any shape the job builder rejects. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Realistic CAD for SolidWorks

The job runner builds rectangles, circles, circular holes, and one 360 degree revolved rectangle. Everything else is built with [build123d](https://github.com/gumyr/build123d) using the [VibeCAD](https://github.com/rawwerks/VibeCAD) skills installed in this project.

## When

Load `prompt-to-parametric` first when the input is prose or an image. Use a design job when the part fits `solidworks-features`. Use this skill when that builder would reject the shape, or when the user asks for threads, fasteners, gears, a swept handle, a loft, or a true polygon profile and accepts an imported body.

## Run

From the repository root:

```bat
tools\cad\.venv\Scripts\python.exe script.py
```

Treat every number as millimeters, the same unit as design jobs. `build123d` and `bd_warehouse` are installed in that virtual environment. Do not use `uvx` while this environment imports.

Write scripts under `tools/cad/scripts/` and exports under `output/<name>/`.

```python
from build123d import Box, export_step, export_stl

export_step(part, "output/bracket/bracket.step")
export_stl(part, "output/bracket/bracket.stl")
```

Read the `build123d` skill references for algebra mode, builder mode, `bd_warehouse` threads and fasteners, and the worked examples. Spur and helical gears come from `bd_warehouse.gear` (`SpurGear`, `HelicalGear`). `gggears` is not installed, so bevel, planetary, cycloid, ring, and rack gears are unavailable until that package is added.

## SolidWorks

A STEP file is an imported body. It does not become a parametric job, and `swa.cmd` does not open it. After export, tell the user the STEP path and that SOLIDWORKS on this PC can open it with File, Open. Do not claim a native feature tree was built from the STEP.

Check the script printed a bounding box or volume before reporting the part done. A missing output file is a failed build.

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

The STEP path stays behind an acceptance. After acceptance, import the file into the open Fusion design and name it as that imported body. Until then, build the Fusion section of the realistic skill, or stop on the missing size.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
