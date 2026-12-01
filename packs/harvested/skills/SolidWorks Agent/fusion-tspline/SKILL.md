---
name: fusion-tspline
description: >-
  Creates or edits a Fusion Form T-spline cage in the live session. Use only
  after the harness has chosen Fusion. A photo is not a cage.
disable-model-invocation: true
---

# Fusion T-spline

Track: Fusion 360. Open this file only after `fusion-design` names it. A TSM file the user already supplied also matches `fusion-form`.

## Ask

Ask for a TSM file path, or for a primitive name and the face counts. One missing face count is one question. A photo is not a cage. Ask which edit to run: crease, symmetry, subdivide, or thicken. Convert to a solid only when the user asks.

## Build

`formFeatures.add` creates the Form feature. `startEdit` opens the cage. `tSplineBodies.addByTSMFile` reads the file the user supplied. A primitive is created only when `dir` on `tSplineBodies` shows a method for that primitive. If it does not, finish the edit, undo with `fusion_mcp_update` and `featureType` `undo`, and ask for a TSM file.

Named edits run only when that method is on the live body. `finishEdit` closes the cage.

```python
import adsk.core
import adsk.fusion

def run(_context: str):
    tsm_path = ""
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    forms = root.features.formFeatures
    form = forms.add()
    form.startEdit()
    bodies = form.tSplineBodies
    if tsm_path:
        body = bodies.addByTSMFile(tsm_path)
        print("tsm", tsm_path)
    else:
        add_methods = [name for name in dir(bodies) if "add" in name.lower()]
        print("form_add_methods", add_methods)
        form.finishEdit()
        raise RuntimeError("This Fusion API has no primitive cage call. Ask for a TSM file.")
    edit_methods = [name for name in dir(body) if name.lower() in ("crease", "subdivide", "symmetry", "thicken", "convert")]
    print("edit_methods", edit_methods)
    form.finishEdit()
    print("form_finished")
```

Replace `tsm_path` with the file the user supplied. Call `convert` only after the user asks for a solid, and only when `convert` is in `edit_methods`. An edit that is not in that list stays unbuilt.

## Check

Screenshot with `fusion_mcp_read` before calling the form finished. The cage matches the TSM file or the primitive the user named.
