---
name: gas-cad-scifi-vents-grilles
description: Use for /gas-cad-scifi-vents-grilles. Use when adding cooling details to a sci-fi model: slot vents, louvers, perforated plates, hex and dot arrays, fin stacks, radiators and heat sinks, sized and placed by heat logic, in Fusion 360 or Blender.
---

# Vents and grilles: visible thermodynamics

## Types

| Type | Look | Where |
|---|---|---|
| Slot vent | 3 to 7 parallel slots with clipped ends in a pocket | Side faces near motors and electronics |
| Louver | Angled blades, shadowed | Exhaust, directional airflow |
| Perforated plate | Hole array (round or hex) in a frame | Floors, speaker or fan covers, the corridor floor plate |
| Dot grip | Small dimples or bumps in an array | Grips (the dagger handle), touch zones |
| Fin stack | Thin parallel fins | Heat sinks on barrels, power packs |
| Radiator panel | Large flat with fine ribs | Spacecraft, mech backs |

## Rules

- Place by heat source and airflow direction (`gas-cad-scifi-functional-logic`). Intake low and forward, exhaust high or rear.
- Always frame the vent: a pocket, a bezel, or a plate. Never cut slots into a bare rest area.
- Odd numbers of slots; slot width about equal to the rib between, or 2:1 for a lighter look.
- Arrays align to panel edges and use the module dimension.
- Behind the grille, show something dark (a cavity or a fan), not the empty void of the model.

## Fusion 360

- Sketch one slot with clipped ends, Rectangular Pattern with parameters `n_slots` and `pitch`, Extrude cut into a pocket.
- Perforation: Sketch Circle, Rectangular Pattern, Extrude cut; for hex offsets use Pattern with two directions and suppress alternate rows, or a hex sketch tiled.
- Fins: Extrude thin, Rectangular Pattern, then Fillet tips.

## Blender

- Array modifier (Relative Offset) on a slot cutter, then Boolean Difference.
- Perforation for render or game: Geometry Nodes grid with Instance on Points and Mesh Boolean, or an alpha and normal decal for distance.
- Louver blades: one blade, Array, rotate 20 to 35 degrees.

## Checklist

- [ ] Each vent tied to a heat source and flow direction
- [ ] Framed by pocket, bezel, or plate
- [ ] Odd counts and module-aligned arrays
- [ ] Dark cavity behind openings
- [ ] Parametric counts and pitch

## Sources

- Heat sink: https://en.wikipedia.org/wiki/Heat_sink
- Louver: https://en.wikipedia.org/wiki/Louver
- Blender Array modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/array.html
- Autodesk Fusion help (Pattern): https://help.autodesk.com/view/fusion360/ENU/
