---
name: solidworks-addin
description: Guide SOLIDWORKS add-in work in C# when the user explicitly asks for an ISwAddin, CommandManager button, or PDM add-in. Use for add-in registration, ConnectToSW, and in-process API calls. Part modeling stays in design jobs. When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# SolidWorks add-ins

Create or debug an add-in only when the user asks for one. Geometry for a part or assembly still goes through `jobs/*.json` and `swa.cmd`.

## CAD add-in

A desktop add-in is a COM-visible DLL that SOLIDWORKS loads.

- Implement `SolidWorks.Interop.swpublished.ISwAddin`.
- `ConnectToSW` receives the application and a cookie. `DisconnectFromSW` releases it.
- Register the DLL so it appears in Tools, Add-Ins.
- Add commands through `ICommandManager` and `ICommandGroup`, with callback methods SOLIDWORKS can call.
- Keep UI work on the SOLIDWORKS thread. Do not touch the COM objects from a background thread.
- Target the .NET Framework surface the installed SOLIDWORKS interop assemblies require. This repository's job runner is .NET 9 and is a separate process. Do not retarget the runner to be an add-in unless the user asks for that move.

## API calls inside an add-in

- Length arguments to the SOLIDWORKS API are meters.
- Plane and feature names follow the installed language. Read the name from the model. Do not hard-code a translated plane name.
- Check the object returned by each feature call. A null feature is a failed feature.
- Rebuild and read back a dimension or mass property before reporting success.

## PDM

A PDM Professional add-in implements `IEdmAddIn5`, adds vault commands, and hooks through `IEdmCmdMgr5`. It is not a CAD add-in and it does not run inside the part modeling session. Debug it from the PDM Administration tool. Do not mix the two registration paths.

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

The C# add-in is the SolidWorks add-in. A Fusion request does not add a new add-in. It uses the MCP server Fusion already exposes.

### Check

After the script, call `fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. Compare that image to the picture and to the arrangement in the job. An assembly then runs the `fusion-clearance` script with `readOnly` true. Seat gap is `measureMinimumDistance` in centimeters times 10. Interference is `Design.analyzeInterference` with `areCoincidentFacesIncluded` false. A floating part or a forbidden overlap is removed with `fusion_mcp_update` and `featureType` `undo`. The next component waits until the image matches and that script passes.
