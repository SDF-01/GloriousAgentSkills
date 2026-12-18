---
name: gas-cad-scifi-armor-plates
description: Use for /gas-cad-scifi-armor-plates. Use when designing armor plating for mechs, robots, exosuits, and vehicles in the Real Robot tradition: plate shapes, overlap order, edge trims, angled faces, mass-production logic, and leaving frame and mechanics visible at the gaps.
---

# Armor plates: protection with readable structure

Reference: the olive mech's thigh and shoulder plates, the orange armor on the Fusion arm.

## Plate design

- Plates are clipped polygons (5 to 8 sides) with one long edge aligned to the limb axis.
- Face angles: armor slopes away from the threat direction; avoid plates exactly perpendicular to the front.
- Thickness visible: show an edge band, a trim, or a chamfer that reveals plate thickness (10 to 20 percent of plate width on mechs).
- One raised center rib, a chevron emboss, or an inset panel per large plate. Not all three.
- Edge trims in a contrasting color (the mech's orange edge bars) on edges that would take impact.

## Overlap and layout

- Shingle in the direction of motion and flow: upper plates over lower, front over rear.
- At joints, plates split so the joint can bend; show the inner frame and pistons there (`gas-cad-scifi-hydraulics-joints`).
- Mirrored plates reuse one design (mass production). Unique plates only for the focal area.
- Mounting: hinges or brackets to the frame, fasteners at corners (`gas-cad-scifi-fasteners-hardware`).

## Fusion 360

- Offset plane or offset face from the frame, sketch the plate outline, Extrude or Thicken from a patch surface.
- Mirror components; drive plate thickness with `t_armor`.

## Blender

- Duplicate faces from the body, Solidify, Bevel; Shrinkwrap for curved limbs.
- Bevel the outer edge with 2 segments plus a chamfer to show thickness.

## Checklist

- [ ] Plates are clipped polygons with visible thickness
- [ ] Shingled in motion and flow direction
- [ ] Joints split and expose frame and mechanics
- [ ] Mirrored and reused plates; unique ones only at focus
- [ ] Mounting is visible

## Sources

- Real robot genre: https://en.wikipedia.org/wiki/Real_robot
- Kunio Okawara, mechanical designer: https://en.wikipedia.org/wiki/Kunio_Okawara
- Sloped armour: https://en.wikipedia.org/wiki/Sloped_armour
- Blender Solidify modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/solidify.html
