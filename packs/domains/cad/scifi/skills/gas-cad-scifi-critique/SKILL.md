---
name: gas-cad-scifi-critique
description: Use for /gas-cad-scifi-critique. Use when reviewing a finished or in-progress sci-fi CAD or Blender model against the pack: a scored rubric for silhouette, hierarchy, function, edges, layers, detail density, color, markings, and originality, with a prioritized fix list.
---

# Critique: score it, then fix the top three

Run from screenshots of the hero view, the black silhouette, and the greyscale render. Score each line 0 to 2.

## Rubric

| # | Criterion | 2 means |
|---|---|---|
| 1 | Silhouette | Readable outline, one dominant mass, negative space |
| 2 | Hierarchy | Clear big, medium, small; ratios about 3:1 to 5:1 |
| 3 | Rest areas | 30 to 50 percent calm surface remains |
| 4 | Function | Every tertiary detail has a stated job |
| 5 | Edges | Consistent chamfer angle and sizes; no sharp edges |
| 6 | Layers | Two layers everywhere, three at joints |
| 7 | Seams | Constant gaps, closed panels, no dead ends |
| 8 | Density | One focal cluster, gradients outward |
| 9 | Scale cues | Handles, bolts, labels at human scale |
| 10 | Motion | Joints and pistons can move without collision |
| 11 | Color | 60-30-10 by role; greyscale value separation |
| 12 | Markings | Original codes, correct safety colors, aligned to panels |
| 13 | Emissive | Meaningful, housed, under 3 percent |
| 14 | Wear | Matches the wear dial and physics |
| 15 | Originality | No copied franchise geometry, names, or logos |

Score of 24 or more out of 30: ship. 18 to 23: fix the top three. Under 18: return to the weakest pass (blockout, secondary, or detail) instead of adding more detail.

## Output format

1. Score table.
2. Top three fixes, each with the skill to open, for example "Rest areas: thigh plate overloaded, remove 6 greebles (`gas-cad-scifi-greeble-density`)".
3. What to keep.

## Common failures and fixes

- Noisy everywhere: remove 30 percent of tertiary detail, starting from rest areas.
- Looks like a toy: shrink tertiary detail and add human-scale handles.
- Looks flat: add layers and step-downs, not more lines.
- Feels generic: strengthen silhouette protrusions and color accent placement.

## Checklist

- [ ] Hero, silhouette, and greyscale captures reviewed
- [ ] All 15 criteria scored
- [ ] Top three fixes with skill links
- [ ] Decision: ship, fix, or return to a pass

## Sources

- Design review: https://en.wikipedia.org/wiki/Design_review
- Greeble: https://en.wikipedia.org/wiki/Greeble
- Dieter Rams, good design principles: https://en.wikipedia.org/wiki/Dieter_Rams
