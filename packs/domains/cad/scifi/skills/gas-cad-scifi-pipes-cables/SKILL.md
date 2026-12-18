---
name: gas-cad-scifi-pipes-cables
description: Use for /gas-cad-scifi-pipes-cables. Use when routing pipes, hose bundles, conduits, ribbed flexible tubes, and cable looms on a sci-fi model or environment, with clamps, brackets, bend radii, and connectors so the routing reads as plumbed and wired.
---

# Pipes and cables: plumbed, not draped

The corridor references run fat insulated pipe bundles overhead with clamp bands and brackets; the mechs show hoses at the joints.

## Rules

- **Source to sink.** Every run starts and ends at a connector, valve, junction box, or wall penetration.
- **Bundles.** Run in parallel groups of 2 to 5, sizes in steps (for example 1, 0.7, 0.5). Keep spacing constant.
- **Bends.** Rigid pipe bend radius 1.5 to 3 times the diameter; flexible hose larger and with slack at moving joints.
- **Support.** Clamp bands or brackets every 4 to 8 diameters on long runs; always at bends and at ends.
- **Routing.** Follow structure: along frames, under plates, across joints at the pivot axis so travel is minimal.
- **Types:** rigid pipe (smooth, painted), insulated wrap (segmented bands, the corridor look), ribbed flex hose, braided cable, cable loom tied with straps.

## Fusion 360

- Pipe feature on a 3D Sketch or edge path; set section size and hollow.
- Sweep for custom profiles, Coil for springs, Pattern on Path for clamp bands along the run.

## Blender

- Bezier or NURBS curve, Geometry Bevel Depth for the pipe; Resolution for smoothness.
- Segmented or ribbed hose: Array modifier of a ring segment, Fit Type Fit Curve, plus Curve modifier deform.
- Geometry Nodes: Curve to Mesh with a profile curve; instance clamps on points along the curve at a fixed spacing.
- Bundles: duplicate the curve with small offsets, or build multiple profiles in one Curve to Mesh.

## Pitfalls

- Pipes passing through other solids.
- Spaghetti draping with no supports.
- Hoses across joints that would snap when the joint moves.

## Checklist

- [ ] Every run has two ends at real terminations
- [ ] Bundled in stepped sizes with constant spacing
- [ ] Bend radii and supports at the given ratios
- [ ] Moving joints have slack and pivot-aligned routing

## Sources

- Blender curve geometry: https://docs.blender.org/manual/en/latest/modeling/curves/properties/geometry.html
- Blender Curve to Mesh node: https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/curve/operations/curve_to_mesh.html
- Blender Curve modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/deform/curve.html
- Bend radius: https://en.wikipedia.org/wiki/Bend_radius
- Autodesk Fusion help (Pipe, Sweep): https://help.autodesk.com/view/fusion360/ENU/
