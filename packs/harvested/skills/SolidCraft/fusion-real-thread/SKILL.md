---
name: fusion-real-thread
description: >-
  Models an ISO thread on a cylindrical face in the live Fusion session.
  Use only after the harness has chosen Fusion and the user asked for a
  real or modeled thread.
disable-model-invocation: true
---

# Fusion real thread

Track: Fusion 360. Open this file only after `fusion-design` names it. Open `fusion-section` first when the thread belongs to a larger part.

## Ask

Ask external or internal. Ask the designation, such as `M6x1` or `M6-1`. Ask the class when the user has one. A missing designation is one question. Pitch comes from the designation that `ThreadDataQuery` returns. M7, M9, and M11 stay rejected unless the user gives a real specification.

A thread that runs to a shoulder asks for the relief diameter and the 45 degree end chamfer. Do not assume 0.015 inch. A missing relief diameter is one question. Leave the thread unfinished until those sizes are named.

Cosmetic mode is used only when the user accepts a callout. Otherwise `isModeled` is true.

## Build

Run this in the open document with `fusion_mcp_execute`, `featureType` `script`, and the Python in `object.script`. Lengths in the job stay millimeters. The script converts them to centimeters. Replace `M6x1`, `False`, and the target radius with the designation, the internal flag, and the cylinder radius.

The target radius is the major radius for an external thread and the tap-drill radius from `solidworks-holes` for an internal thread. The cylindrical face must already exist.

```python
import adsk.core
import adsk.fusion

def mm(value):
    return float(value) / 10.0

def compact(text):
    return text.replace(" ", "").replace("-", "x").upper()

def closest_cylinder(body, radius_cm):
    best = None
    best_delta = None
    for index in range(body.faces.count):
        face = body.faces.item(index)
        geometry = face.geometry
        if geometry.objectType != adsk.core.Cylinder.classType():
            continue
        delta = abs(geometry.radius - radius_cm)
        if best is None or delta < best_delta:
            best = face
            best_delta = delta
    if best is None or best_delta > 0.05:
        raise RuntimeError("No cylindrical face matches the thread diameter.")
    return best

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    root = design.rootComponent
    body = root.bRepBodies.item(root.bRepBodies.count - 1)
    query = adsk.fusion.ThreadDataQuery.create()
    thread_type = None
    for name in query.allThreadTypes:
        if "ISO Metric" in name:
            thread_type = name
            break
    if thread_type is None:
        raise RuntimeError("ISO Metric is not in this Fusion thread library.")
    wanted = compact("M6x1")
    designation = None
    for item in query.allDesignations(thread_type):
        if compact(item) == wanted:
            designation = item
            break
    if designation is None:
        raise RuntimeError("That designation is not in the thread library.")
    is_internal = False
    classes = query.allClasses(is_internal, thread_type, designation)
    thread_class = "6H" if is_internal else "6g"
    if thread_class not in classes:
        raise RuntimeError("The thread class is not in the library for this designation.")
    threads = root.features.threadFeatures
    info = threads.createThreadInfo(is_internal, thread_type, designation, thread_class)
    radius_cm = mm(6.0) / 2.0
    face = closest_cylinder(body, radius_cm)
    thread_input = threads.createInput(face, info)
    thread_input.isModeled = True
    thread_input.isFullLength = True
    thread_input.isRightHanded = True
    feature = threads.add(thread_input)
    feature.name = "Thread"
    print("thread", designation, thread_class, "modeled")
```

Set `isFullLength` false and `threadLength` to `ValueInput.createByReal(mm(length))` when the user gives a thread length. Set `isRightHanded` false when the user asks for a left-hand thread. Set `isModeled` false only for an accepted callout.

A class the user names is used only when `allClasses` returns it.

## Check

`fusion_mcp_read` with `queryType` `screenshot` and `direction` `iso-top-right`. The helix is visible when `isModeled` is true. An assembly then runs `fusion-clearance`.
