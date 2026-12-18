---
name: gas-cad-scifi-recess-inset
description: Use for /gas-cad-scifi-recess-inset. Use when adding step-downs, recessed panels, pockets, inset frames, and raised pads to sci-fi surfaces so flat areas gain depth without clutter, in Fusion 360 or Blender.
---

# Recesses and insets: depth on flat faces

The corridor walls and the rifle receiver show the move: a flat face becomes a frame with a recessed panel, sometimes a raised pad inside that.

## Patterns

| Pattern | Look | Use |
|---|---|---|
| Inset frame | Border band around a recessed field | Large wall panels, side faces |
| Pocket | Clipped-corner hole with floor | Houses a label, vent, connector, or light |
| Raised pad | Small plate standing proud | Grip zones, mounting points, armor doublers |
| Step-down | Face drops a level along a line | Direction change, material change |
| Channel | Long narrow recess | Cable run, light strip, rail |

Depth: 1 to 3 times the panel gap; deeper pockets only when something sits inside. Inner corners get a small radius or chamfer equal to the micro edge.

## Nesting

At most three levels: face, frame, recess. Recess inside recess inside recess reads as noise.

## Fusion 360

- Sketch on the face, Offset the profile inward, Extrude cut to depth (parameter `d_recess`).
- Pocket floors: add Draft 2 to 5 degrees on walls for mold-like realism and printability.
- Emboss for labels in pockets (`gas-cad-scifi-markings-decals`).

## Blender

- Inset Faces (I), then Extrude (E) negative for a recess. Use Individual for multiple panels.
- Non-destructive: Boolean cutters with clipped-corner profiles.
- For game assets, consider a floating geometry or normal-map decal for very shallow recesses.

## Checklist

- [ ] Each recess has a role (house, grip, channel, direction)
- [ ] Depth from a parameter, consistent across the model
- [ ] Maximum three nesting levels
- [ ] Inner corners softened

## Sources

- Blender Inset Faces: https://docs.blender.org/manual/en/latest/modeling/meshes/editing/face/inset_faces.html
- Draft angle: https://en.wikipedia.org/wiki/Draft_(engineering)
- Autodesk Fusion help (Offset, Extrude, Draft, Emboss): https://help.autodesk.com/view/fusion360/ENU/
