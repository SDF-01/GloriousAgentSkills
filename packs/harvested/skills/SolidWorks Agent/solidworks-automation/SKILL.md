---
name: solidworks-automation
description: Validate and run SOLIDWORKS design jobs with swa.cmd on this computer. Use when automating SolidWorks, rebuilding a part, fixing a failed build, or editing the C# job runner. Covers millimeters in jobs and meters in the SOLIDWORKS API. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# SolidWorks automation

Use the local runner. SOLIDWORKS 2026 is on this PC. Do not use remote desktop, Python COM, or an MCP server to create geometry.

## Commands

From the repository root:

```bat
swa.cmd status
swa.cmd validate jobs/<file>.json
swa.cmd run jobs/<file>.json
```

`run` attaches to SOLIDWORKS 2026 or starts it, and leaves the documents open. Add `--close` only when the user asked to close them. Add `--timeout 180` when startup is slow. The first 3DEXPERIENCE launch can stop on a sign-in window. Ask the user to complete it on this computer, then run the job again.

Native files and `build-report.json` land in the job `outputDirectory`.

## After a failure

Read the command output and `output/<job>/build-report.json`. Change the job, validate, and run again. Do not report success from a compile or from `validate` alone. `validate` checks the job. `run` builds the model.

## Units in code

Job lengths stay in the job unit, usually millimeters. The runner converts length to meters at the SOLIDWORKS boundary. A dimension that is 1000 times too large or too small is a missed conversion. Do not "fix" a job by multiplying a millimeter parameter by `0.001`.

When editing `src/SolidWorksAgent.Automation`, API lengths are meters. When editing `src/SolidWorksAgent.Jobs`, quantities stay in job units until `LengthContext` converts them.

## Tests

Job schema tests do not start SOLIDWORKS:

```bat
dotnet test SolidWorksAgent.sln
```

Run those tests after a change to job parsing or validation. A geometry change still needs `swa.cmd run` on a sample job.

## What the builder will reject

A separate cut, a revolved cut, and a partial revolve are not sent to SolidWorks. Those calls access-violate in the installed interface. Through circular holes must be folded into the extrude. A revolve must be 360 degrees and one rectangle beside the axis.

Sweep, loft, sheet metal, weldments, drawings, polygon solids, slots, and Hole Wizard are not built. A round hub is a circle with `"boss": true` on the same extrude as the web. A pulley is a circle extrude with a second circle for the bore. Add another feature type only when the user asks for that capability in the runner.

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

`swa.cmd` stays the SolidWorks builder. Fusion uses `fusion_mcp_execute`, `fusion_mcp_read`, `fusion_mcp_update`, and `fusion_mcp_electronics_read` on `http://127.0.0.1:27182/mcp`. Save the Fusion document only when the user asks.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
