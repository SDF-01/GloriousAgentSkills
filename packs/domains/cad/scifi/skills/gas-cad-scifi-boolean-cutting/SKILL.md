---
name: gas-cad-scifi-boolean-cutting
description: Use for /gas-cad-scifi-boolean-cutting. Use when carving secondary shapes into a sci-fi model with booleans: cutter design, non-destructive stacks in Blender, Combine Cut and tool bodies in Fusion 360, topology cleanup for bevels, and avoiding boolean artifacts.
---

# Boolean cutting: carve with cutters, keep it editable

The hard-surface workflow in the reference tutorials is mostly: blockout, then cut. Cutters remove wedges, slots, notches, and channels; union adds pads and blocks.

## Cutter design rules

- Cutters follow the chamfer grammar: clipped corners, consistent angles (`gas-cad-scifi-chamfer-grammar`).
- Cut through to a clean depth (step-downs) or fully through (slots). Avoid cuts that leave slivers thinner than a gap.
- Align cutters to the flow lines of the shape language.
- Mirror cutters with the object; do not cut each side by hand.

## Blender

- Boolean modifier, Solver Exact. Cutters in a collection `cutters`, display As Wire, hidden in renders.
- Order in the stack: Mirror, Booleans, Bevel (Angle limit), Weighted Normal. Apply nothing until export.
- Bool Tool (bundled extension) speeds up Difference, Union, Slice. Slice is the fast way to make a separate panel from a cut.
- Bevel over booleans: if the bevel pinches, add a Remesh or apply and clean with a few edge loops, or use the Bevel modifier Limit Method Weight on chosen edges only.
- Run Mesh > Clean Up > Merge by Distance and Delete Loose after applying.

## Fusion 360

- Tool bodies: model cutters as separate bodies, then Combine > Cut with Keep Tools on while iterating.
- Use Split Body with a sketch-extruded surface for panel cuts that keep both pieces.
- Group each cut sequence in the timeline. Name tool bodies `cut_slot_upper`.
- For patterns of cuts, pattern the tool body first, then one Combine.

## Pitfalls

- Coplanar faces between cutter and target: offset the cutter by 0.01 to 0.1 mm or extend it.
- Applying booleans early, then needing to change a cut.
- Too many tiny cuts in rest areas.

## Checklist

- [ ] Cutters follow the chamfer grammar
- [ ] Non-destructive stack or kept tool bodies
- [ ] No coplanar artifacts, no slivers
- [ ] Mirror and patterns applied to cutters, not by hand
- [ ] Bevels clean over cuts

## Sources

- Blender Boolean modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/booleans.html
- Blender Bool Tool extension: https://extensions.blender.org/add-ons/bool-tool/
- Constructive solid geometry: https://en.wikipedia.org/wiki/Constructive_solid_geometry
- Autodesk Fusion help (Combine, Split Body): https://help.autodesk.com/view/fusion360/ENU/
