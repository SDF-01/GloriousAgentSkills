---
name: gas-cad-scifi-shape-language
description: Use for /gas-cad-scifi-shape-language. Use when setting the form vocabulary of a sci-fi model: big-medium-small hierarchy, rest areas vs busy areas, proportion, rhythm and repetition, direction of flow, and the angular primitives that make hard surface read as engineered.
---

# Shape language: hierarchy, rhythm, rest

## Hierarchy (big, medium, small)

- **Primary**: two to four masses that define the object. Read at a glance.
- **Secondary**: chamfers, step-downs, plates, cuts that break each primary mass into two to five regions.
- **Tertiary**: fasteners, vents, labels, small lines. Only on top of a clear secondary structure.

Scale ratio between levels about 3:1 to 5:1. If medium shapes are almost as big as primary shapes, the read breaks.

## Rest vs busy

Contrast is the effect. Leave large calm panels next to tight clusters. In the reference mech, big olive plates sit next to dense dark joints; in the rifle, long white flats meet a busy receiver.

## Primitives and their meaning

| Primitive | Reads as |
|---|---|
| Clipped rectangle (octagon corners) | Structural, military, the default |
| Trapezoid and wedge | Speed, direction, aggression |
| Cylinder and ring | Rotation, pressure, joints, cores |
| Hexagon | Fasteners, honeycomb, armor grids |
| Long thin bar | Rails, handles, trims, lights |

Choose two dominant primitives per object plus cylinders for mechanics.

## Rhythm and proportion

- Repeat a key dimension (a panel width, a chamfer size) across the model so it feels designed.
- Use odd counts for repeated features; vary spacing as long, short, long rather than equal intervals when a sense of motion is wanted.
- Direction: let secondary lines flow toward the function (barrel, front of vehicle, head of mech).
- Tapered masses: mechs read heroic with heavy top, narrow waist; vehicles read fast with low front, high rear wedge.

## Workflow

1. List primary masses; check each against the silhouette (`gas-cad-scifi-silhouette`).
2. Split each primary into secondary zones with one or two lines that follow flow.
3. Mark rest areas in a flat color before any tertiary detail.
4. Choose the repeated module dimension and apply it.

## Checklist

- [ ] Two to four primary masses
- [ ] Secondary splits follow flow and function
- [ ] Rest areas marked and protected
- [ ] One repeated module dimension
- [ ] Two dominant primitives plus mechanics

## Sources

- Gestalt principles: https://en.wikipedia.org/wiki/Principles_of_grouping
- Visual hierarchy: https://en.wikipedia.org/wiki/Visual_hierarchy
- Syd Mead, industrial futurist designer: https://en.wikipedia.org/wiki/Syd_Mead
- Ron Cobb, production designer: https://en.wikipedia.org/wiki/Ron_Cobb
