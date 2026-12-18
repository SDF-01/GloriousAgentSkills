---
name: gas-cad-scifi-fasteners-hardware
description: Use for /gas-cad-scifi-fasteners-hardware. Use when adding bolts, socket heads, rivets, quarter-turn fasteners, clamp bands, pins, and retaining hardware to a sci-fi model with believable size, spacing, and placement that explains how parts are held together.
---

# Fasteners and hardware: show how it is held together

Fasteners are the cheapest strong cue of realism. The dagger's hinge plate and the Fusion arm's joints use small sockets at corners; the corridor's pipes use clamp bands.

## Placement rules

- At plate corners and along edges where a plate attaches to the frame, set in from the edge by 1.5 to 2 times the head diameter.
- Even spacing along an edge; pitch 5 to 10 times the head diameter.
- Pairs or groups of 3 to 4 at a bracket. Not scattered singles in a rest area.
- On removable panels only (`gas-cad-scifi-panel-splitting`); welded or bonded parts show no screws.
- Head size relates to plate thickness: head diameter about 1.5 to 2.5 times plate thickness.

## Types and reads

| Type | Read |
|---|---|
| Hex socket cap (counterbored) | Precision, military, the default |
| Button head | Lighter covers |
| Countersunk flat | Clean Sci-Fi, flush surfaces |
| Rivet rows | Atompunk, aircraft skins, Used Future |
| Quarter-turn (slotted dome) | Quick-release access panels |
| Clamp band with bolt lug | Pipes, hoses, cylinders |
| Hitch pin, safety wire | Used Future field-serviceable parts |

## Fusion 360

- Counterbore with the Hole feature (Counterbore type), then insert a socket head from a kit (`gas-cad-scifi-kitbash-library`) or McMaster-Carr via Insert McMaster-Carr Component for real parts.
- Pattern on Path along edges with a `pitch` parameter.

## Blender

- Kit asset, Snap to Face with Align Rotation, or Geometry Nodes instancing along edges (Curve to Points, Instance on Points).
- Slightly recess heads into a counterbore boolean; a head sitting on a flat face reads as stuck on.

## Checklist

- [ ] Fasteners only where parts are removable or attached
- [ ] Inset from edges and evenly pitched
- [ ] One fastener family per model plus at most one secondary
- [ ] Heads sized to plate thickness and seated in counterbores

## Sources

- Screw drive types: https://en.wikipedia.org/wiki/Screw_drive
- Counterbore: https://en.wikipedia.org/wiki/Counterbore
- Quarter-turn fasteners (Dzus): https://en.wikipedia.org/wiki/Dzus_fastener
- Blender snapping: https://docs.blender.org/manual/en/latest/editors/3dview/controls/snapping.html
