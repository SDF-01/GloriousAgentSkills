---
name: gas-cad-scifi-layered-plating
description: Use for /gas-cad-scifi-layered-plating. Use when building depth into a sci-fi model with layers (inner frame, functional core, skin, armor plates) and designing the transitions where parts meet: collars, gaskets, steps, shadow gaps, and frame peeking through.
---

# Layered plating: depth through layers

Hard-surface depth comes from stacking. In the reference Fusion arm, orange armor sits on a grey frame; in the mech, olive plates float over dark mechanics; in the corridor, frames stack three deep.

## The four layers

1. **Frame**: structural skeleton, darker and more mechanical (dark grey, gunmetal).
2. **Core**: functional systems: pistons, cables, motors, cores. Visible in gaps.
3. **Skin**: closed panels that seal the core (`gas-cad-scifi-panel-splitting`).
4. **Armor or trim**: outer plates, bumpers, guards. Lighter or accent color.

Show at least two layers everywhere and three at joints.

## Transitions (how parts meet)

| Transition | Use |
|---|---|
| Shadow gap | Small dark recess between two plates, reads as a deliberate seam |
| Step | One plate higher than the next by 1 to 3 times the gap |
| Collar or ring | Where a cylinder meets a block, at joints and barrels |
| Gasket or bellows | Flexible joints, dust seals |
| Bracket | A plate mounted to the frame on visible standoffs |
| Overlap | Armor shingled like scales, top plate over lower in the direction of flow |

## Fusion 360

- Offset Face or Shell to create a skin from the frame body; Thicken surfaces for plates.
- Offset plane sketches to make plates follow the form at a fixed stand-off.
- Separate components for frame and armor if they print or move separately.

## Blender

- Duplicate faces (Shift D, P) to form a plate, then Solidify (offset 1) and Bevel.
- Shrinkwrap with offset to keep plates conformed to curved forms.
- Use different materials per layer from the start to check layer contrast.

## Pitfalls

- One thick shell with drawn-on lines: no depth.
- Plates with no visible means of attachment.
- Layers with the same color and value; they merge.

## Checklist

- [ ] At least two layers visible everywhere, three at joints
- [ ] Transitions chosen from the table, not left as hard intersections
- [ ] Plates attach visibly (brackets, fasteners, hinges)
- [ ] Layers separated by color or value

## Sources

- Blender Shrinkwrap modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/deform/shrinkwrap.html
- Blender Solidify modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/solidify.html
- Autodesk Fusion help (Shell, Offset Face, Thicken): https://help.autodesk.com/view/fusion360/ENU/
