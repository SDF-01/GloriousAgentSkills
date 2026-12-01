---
name: style-house
description: >-
  Applies the house style: machined industrial finishes and one tech accent.
  Use on every new part unless the user named a different look.
disable-model-invocation: true
---

# House style

Track: Default look. Open this file when the user did not name a `school-` or `style-` look. A named look replaces this schema.

## Ask

Ask the chamfer distance, the one fastener size, the reveal width, and the accent width, depth, and face. Ask once for the three appearance names: primary, recess, and accent. If a name is missing, stop. Do not invent a color.

## Build

Solid: House style does not replace the reference section. A printed body keeps the reference edge.

Compose `style-edge`, `style-machined`, `style-industrial`, `school-precision`, and `school-electronics`. Do not copy their feature lists.

The primary faces stay machined metal. Secondary faces are the darker recess. One chamfer family breaks the named edges. One fastener size sits on the datum grid. `revealWidth` is the gap where two parts meet.

The accent is one closed-profile cut on one tertiary face. On a wing that face is one endplate or one pylon. Fusion cuts it in that component. A second channel is refused.

## Edit handle

`chamferDistance`, `fastenerSize`, `revealWidth`, `accentWidth`, `accentDepth`. Changing one of them rebuilds that finish and leaves the primary solid alone.

## Fusion

Open this after the function register and before the first solid. On a wing, `slotGap` stays the aero gap. `revealWidth` is `shutGap`. The accent does not add a flap, a vane, or a second focal feature.

After the solids exist, and only after the user names the three appearances, assign them. Primary goes on the component. Recess goes on the secondary faces. Accent goes on the one accent face. A missing name is one question.

```python
import adsk.core
import adsk.fusion

def copied(app, design, name):
    if not name:
        raise RuntimeError("Name the primary, recess, and accent appearances. Do not invent a color.")
    for index in range(app.materialLibraries.count):
        library = app.materialLibraries.item(index)
        appearance = library.appearances.itemByName(name)
        if appearance:
            return design.appearances.addByCopy(appearance, name)
    raise RuntimeError("Appearance " + name + " is not in the loaded libraries.")

def run(_context: str):
    app = adsk.core.Application.get()
    design = adsk.fusion.Design.cast(app.activeProduct)
    names = {"primary": "", "recess": "", "accent": ""}
    if not names["primary"] or not names["recess"] or not names["accent"]:
        raise RuntimeError("Name the primary, recess, and accent appearances before this finish.")
    root = design.rootComponent
    component = root.occurrences.item(root.occurrences.count - 1).component
    body = component.bRepBodies.item(0)
    component.appearance = copied(app, design, names["primary"])
    if body.faces.count < 2:
        raise RuntimeError("The accent needs one named face.")
    body.faces.item(0).appearance = copied(app, design, names["recess"])
    body.faces.item(1).appearance = copied(app, design, names["accent"])
    print("appearances", names["primary"], names["recess"], names["accent"])
```

Replace the face indexes with the recess faces and the one accent face the user named. Do not paint a second accent face.
