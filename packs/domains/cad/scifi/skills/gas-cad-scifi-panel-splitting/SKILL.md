---
name: gas-cad-scifi-panel-splitting
description: Use for /gas-cad-scifi-panel-splitting. Use when breaking a sci-fi form into panels with real seams: where panel lines go, constant gaps, overlaps, seam direction, and splitting bodies in Fusion 360 or Blender so the panels are real parts, not painted lines.
---

# Panel splitting: real seams, real parts

Panel lines are the main medium-scale detail of the style. They should describe how the object is built and serviced.

## Where seams go

- Along the boundaries between secondary zones (from `gas-cad-scifi-shape-language`).
- Around anything removable: hatches, battery doors, access covers.
- At changes in material or color.
- Following force flow and the primary direction of the object.
- Not through the middle of a rest area unless it is a clear structural joint.

## Seam rules

- Constant gap along a seam: 0.3 to 1.0 percent of the panel length.
- Seams meet at T junctions or end at an edge. Avoid four-way crosses and avoid seams that stop in mid-panel (if one must, end it in a small circle or a fastener).
- Panels are closed shapes with clipped corners.
- Overlap or step one panel over its neighbor in places to show layering (0.5 to 2 times the gap).

## Fusion 360

- Sketch the seam on the surface (Project to Surface, or sketch on a plane and Extrude as a thin cutting body).
- Split Body with the surface or a thin extrude, then shift each panel with Press Pull or Offset Face by the gap, or cut a gap tool body of the gap width.
- Each panel is a separate body named `panel_side_upper`. Keep a parameter `gap`.

## Blender

- Boolean Slice with a thin cutter (Solidify on a plane) creates separate panel objects.
- Or select faces, Split (Y), Separate (P), then Solidify each panel and inset the edges by half the gap.
- Panel lines as geometry, not just normal or bump maps, for hero assets and prints. Normal-map decals are fine for distant or game assets.

## Pitfalls

- Seams that do not close.
- Random panel lines that ignore the form.
- Gaps that change width.

## Checklist

- [ ] Seams follow zones, function, and flow
- [ ] Constant gap from a parameter
- [ ] No dead-end or four-way seams
- [ ] Panels are separate bodies or objects
- [ ] Some overlap or step to show layers

## Sources

- Blender Solidify modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/solidify.html
- Blender Split and Separate: https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/split.html
- Panel gap (automotive): https://en.wikipedia.org/wiki/Panel_gap
- Autodesk Fusion help (Split Body, Offset Face): https://help.autodesk.com/view/fusion360/ENU/
