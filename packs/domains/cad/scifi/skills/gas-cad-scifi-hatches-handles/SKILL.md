---
name: gas-cad-scifi-hatches-handles
description: Use for /gas-cad-scifi-hatches-handles. Use when adding maintenance hatches, access panels, grab handles, recessed pulls, latches, and hinges to a sci-fi model, sized to the human hand so they act as scale cues and service logic.
---

# Hatches and handles: human scale, service logic

The corridor art is full of them: wall-mounted grab handles, latches on frames, access doors with clipped corners. They tell the viewer how big the space is and that people work here.

## Sizes (human hand)

- Grab handle: grip length 100 to 130 mm, bar diameter 20 to 35 mm, clearance behind 40 to 50 mm.
- Recessed pull: 80 to 120 mm wide, 30 to 40 mm deep for fingers.
- Hatch: small service hatch 150 to 300 mm; crew hatch 600 x 900 mm or larger.
- Latch lever: 40 to 80 mm long.

Keep these fixed even on big machines; that is what makes a mech feel 6 m tall.

## Design rules

- Hatch outlines are clipped-corner rectangles with a constant gap and visible hinge line or latch.
- A hatch shows its operation: hinge side plus latch side, or four quarter-turn fasteners.
- Handles mount with two standoffs or a U bracket, never welded at one point.
- Place handles where someone would climb, carry, or brace: near hatches, along walkways, on shoulders and backs of mechs.
- Label hatches with a small ID or warning (`gas-cad-scifi-markings-decals`).

## Fusion 360

- Hatch: Split Body by sketch, Offset the gap, add Hinge with a Revolve Joint if animated.
- Handle: Sweep a circle along a sketched U path; fillet ends into standoffs.

## Blender

- Handle: Curve with bevel depth (or a Screw modifier for round bars), convert to mesh, Bevel.
- Hatch: Inset plus Boolean seam, or a separate object with a parented hinge empty for posing.

## Checklist

- [ ] Handles and hatches at real human scale
- [ ] Each hatch shows hinge and latch, or fasteners
- [ ] Handles placed where they would be used
- [ ] Handles mounted on two points

## Sources

- NASA-STD-3001 (handholds, maintainability): https://www.nasa.gov/reference/nasa-std-3001/
- Human factors and ergonomics: https://en.wikipedia.org/wiki/Human_factors_and_ergonomics
- Blender curve geometry (bevel depth): https://docs.blender.org/manual/en/latest/modeling/curves/properties/geometry.html
