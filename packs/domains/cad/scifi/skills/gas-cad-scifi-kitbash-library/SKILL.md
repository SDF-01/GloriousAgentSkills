---
name: gas-cad-scifi-kitbash-library
description: Use for /gas-cad-scifi-kitbash-library. Use when building or using a reusable sci-fi detail kit (bolts, vents, handles, connectors, pistons, lights, clamps) as a Blender asset library or Fusion 360 parametric parts, with scale, naming, and placement rules so kitbash parts look designed in.
---

# Kitbash library: designed parts, reused well

Kitbashing is assembling detail from a library. Done badly it is greeble soup. Done well it is a consistent parts catalog, like a real manufacturer's standard hardware.

## The core kit (about 30 parts)

- Fasteners: hex socket bolt, flat bolt, rivet, quarter-turn fastener, 3 sizes each.
- Vents: slot vent 3 and 5 slots, louver, perforated plate, fin block.
- Access: latch, flush hinge, grab handle 2 sizes, recessed pull.
- Mechanics: piston with collar, pivot cap, hose clamp band, cable connector.
- Lights: strip, pill indicator, round core with ring.
- Labels: warning plate blank, chevron plate, ID plate.

All parts share the model's chamfer angle and micro edge.

## Rules

- **Standard sizes.** Three sizes per part on a scale ratio (1, 1.6, 2.5). Never free-scale a part non-uniformly.
- **Consistent family.** Same edge language, same proportions, same screw-head style everywhere.
- **Place with intent.** Kit parts sit on a pad, in a recess, or at a seam; never floating in a rest area (`gas-cad-scifi-greeble-density`).
- **Seat them.** Each part touches or recesses into its surface; no visible gaps unless intended.

## Blender

- One `.blend` per kit; mark each object as Asset; set catalog folders (fasteners, vents, access, mechanics, lights, labels).
- Origins at the mounting face, Z up from the surface, so they snap with Snap to Face and Align Rotation to Target.
- Use Collection Instances or linked duplicates so a kit change updates everywhere.
- Geometry Nodes: scatter or array bolts along curves and edges with Instance on Points.

## Fusion 360

- Each kit part as a parametric design in a Library project; Insert into Current Design and keep linked.
- Drive sizes with a single parameter `k` (scale class).
- Use Joints or As-Built Joints to mount; Rectangular or Pattern on Path for rows.

## Checklist

- [ ] Kit parts share edge language and screw style
- [ ] Three standard sizes, uniform scaling only
- [ ] Origins at mounting faces for snapping
- [ ] Linked or instanced, not duplicated copies
- [ ] Every placement sits on a pad, recess, or seam with a function

## Sources

- Kitbashing: https://en.wikipedia.org/wiki/Kitbashing
- Blender Asset Libraries: https://docs.blender.org/manual/en/latest/files/asset_libraries/index.html
- Blender Instance on Points node: https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/instances/instance_on_points.html
- Preferred numbers (Renard series): https://en.wikipedia.org/wiki/Preferred_number
