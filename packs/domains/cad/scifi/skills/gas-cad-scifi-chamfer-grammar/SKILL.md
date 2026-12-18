---
name: gas-cad-scifi-chamfer-grammar
description: Use for /gas-cad-scifi-chamfer-grammar. Use when edging a sci-fi model: chamfer over fillet, clipped octagonal corners, edge hierarchy (primary chamfer, secondary chamfer, micro fillet), consistent angles, and how to set it up in Fusion 360 and Blender.
---

# Chamfer grammar: the edge language of engineered sci-fi

The single strongest style cue in the reference set is the chamfered edge and the clipped corner: the corridor's octagonal portals, the rifle's angled blocks, the mech's cut armor plates.

## The edge hierarchy

| Level | Size | Where |
|---|---|---|
| Primary chamfer | 8 to 15 percent of block thickness | Outer corners of primary masses, plate outlines |
| Secondary chamfer | About half the primary | Step-downs, insets, plate edges |
| Micro fillet | 0.2 to 0.5 mm at print scale, 1 to 2 percent in renders | On every sharp edge, including chamfer edges, so highlights catch |
| Fillet (round) | Use sparingly | Grips, cylinders, organic contact surfaces, Cassette plastics |

Rules:
- One dominant angle per model, usually 45 degrees. Use asymmetric chamfers (distance and angle, e.g. 2:1) for directional pieces such as wedge noses.
- Clipped corners on rectangles: corner cut 15 to 25 percent of the shorter side gives the octagon read.
- Never leave a perfectly sharp edge. No edge is infinitely sharp in the real world and the micro fillet carries the light.
- Fillet the chamfer edges, not the original edge, so the facet survives.

## Fusion 360

- User Parameters: `ch_primary`, `ch_secondary`, `r_micro`. Reference them in every Chamfer and Fillet.
- Clip corners in the sketch (line plus Sketch Chamfer) when it defines the profile; use the Chamfer feature for 3D edges.
- Chamfer type "Distance and angle" for directional cuts.
- Apply chamfers before fillets in the timeline. Micro fillets last, grouped as "Pass 6 edge break".

## Blender

- Bevel modifier, Limit Method Angle (30 degrees) or Weight for control. Segments 1 for a chamfer; add a second Bevel modifier with 2 to 3 segments and small width for the micro fillet.
- Harden Normals on, Shading Auto Smooth (or Smooth by Angle in 4.1+), then a Weighted Normal modifier with Keep Sharp.
- For octagonal profiles, model the clip in the base mesh, not with the bevel, so it stays crisp under subdivision.
- Bevel weight and edge crease per edge for exceptions.

## Pitfalls

- Mixing 30, 45, and 60 degree cuts randomly.
- Large fillets everywhere: reads as soft consumer plastic, not engineered.
- Bevel modifier artifacts on booleans: clean topology first (`gas-cad-scifi-boolean-cutting`).

## Checklist

- [ ] Primary, secondary, micro sizes defined as parameters
- [ ] One dominant angle
- [ ] No perfectly sharp edges
- [ ] Clipped corners on rectangular panels and frames
- [ ] Fillets limited to grips, cylinders, and contact surfaces

## Sources

- Chamfer: https://en.wikipedia.org/wiki/Chamfer
- Fillet (mechanics): https://en.wikipedia.org/wiki/Fillet_(mechanics)
- Blender Bevel modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/bevel.html
- Blender Weighted Normal modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/weighted_normal.html
- Autodesk Fusion help (Chamfer, Fillet, Parameters): https://help.autodesk.com/view/fusion360/ENU/
