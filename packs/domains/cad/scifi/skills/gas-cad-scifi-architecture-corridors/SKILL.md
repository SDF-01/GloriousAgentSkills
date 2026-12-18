---
name: gas-cad-scifi-architecture-corridors
description: Use for /gas-cad-scifi-architecture-corridors. Use when designing sci-fi interiors and environments (corridors, airlocks, bays, decks) as modular kits: structural frame rhythm, clipped portals, layered walls, floor and ceiling systems, overhead pipe runs, grid snapping, and lighting zones.
---

# Architecture and corridors: modular, structural, inhabited

Reference: the Yurev corridors. Octagonal clipped portals stacked in depth, pillars with layered plates, overhead insulated pipe bundles with clamps, grab handles on frames, perforated floor plates, a framed window to a brighter space beyond.

## Structure

- **Frame rhythm.** Structural ribs every 2 to 4 m; every frame identical for kit reuse, with variants every third or fifth bay.
- **Clipped portals.** Doorways and frames are octagons or trapezoids. Top corners clipped 15 to 25 percent.
- **Layered walls.** Structural frame, wall panel with inset, service panels, trim. Three depth layers (`gas-cad-scifi-layered-plating`).
- **Ceiling.** Services overhead: pipes, cable trays, light strips in channels, supported by hangers to the frame (`gas-cad-scifi-pipes-cables`).
- **Floor.** Plate panels with perforated or grated inserts over a service trench; raised edge trim and step markings.
- **Human scale.** 2.1 to 2.5 m clear height for crew corridors, handles at 1.0 to 1.2 m, labels at eye height 1.5 to 1.7 m.

## Composition

- Frame a brighter space at the end (window, bay, lit room) to pull the eye; keep the near frames darker.
- Overlap foreground frames to create depth; one strong diagonal (ramp, beam) breaks the box.

## Modular kit

- Grid: 0.5 m or 1 m snap module. Pieces: wall straight, wall service, corner in and out, portal, floor plain, floor grate, ceiling service, pillar, ramp.
- Pivots at grid corners. Pieces tile without gaps.
- Trim sheets and shared materials for game use.

## Fusion 360

- Each kit piece a component on the grid; use Joints to assemble a layout or Pattern on Path for repeat bays.

## Blender

- Snap Increment with Absolute Grid Snap at the module. Collection Instances per kit piece.
- Array modifier for repeat bays; Geometry Nodes for pipe hangers along curves.

## Checklist

- [ ] Frame rhythm with variants
- [ ] Clipped portals and three wall layers
- [ ] Services overhead and supported
- [ ] Human scale cues present
- [ ] Kit pieces on a grid with clean pivots
- [ ] Lit focal space beyond darker foreground

## Sources

- Level design: https://en.wikipedia.org/wiki/Level_design
- Blender snapping: https://docs.blender.org/manual/en/latest/editors/3dview/controls/snapping.html
- Blender Collection Instances: https://docs.blender.org/manual/en/latest/scene_layout/object/properties/instancing/collection.html
- NASA-STD-3001 (habitat dimensions): https://www.nasa.gov/reference/nasa-std-3001/
