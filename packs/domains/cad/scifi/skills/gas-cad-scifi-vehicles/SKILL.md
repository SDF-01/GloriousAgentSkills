---
name: gas-cad-scifi-vehicles
description: Use for /gas-cad-scifi-vehicles. Use when designing sci-fi cars, rovers, trucks, and ground vehicles: wedge and faceted bodies, wheel and arch logic, greenhouse proportions, cassette-era lamp clusters, panel breaks, and the perspective-box sketch method.
---

# Vehicles: wedges, arches, and lamp clusters

Reference: the car sketch sheet. Faceted wedge bodies, flat glass, cut wheel arches, disc wheels, rectangular lamp clusters, bumper blocks, and quick perspective boxes with wheel ellipses underneath.

## Proportion

- Start from the wheelbase and wheel size. Body length 2.5 to 3 wheelbases for cars; rovers shorter and taller.
- Greenhouse (glass area) one third of body height for sporty, one half for utility.
- Dash-to-axle and overhangs define character: long nose, short rear for speed; short overhangs for off-road.

## Body language

- **Wedge.** A single sloping beltline from low front to high rear; 2 to 4 facets on each side, not curves.
- **Arches.** Trapezoidal or clipped wheel arches with an arch trim; wheels fill 70 to 85 percent of the arch.
- **Lamp clusters.** Rectangular modules in a dark band: two round or square lamps per side, a grille block between (the cassette-era look).
- **Bumpers.** Separate blocks with fasteners and a contrasting material.
- **Panel breaks.** Doors, hood, fuel and charge ports, service panels along the rocker.
- **Wheels.** Disc or aero covers with two to four spoke slots; tire sidewall visible.

## Method

1. Sketch a perspective box of the wheelbase and body height; place wheel ellipses.
2. Cut the wedge and greenhouse from the box.
3. Add arches, then the beltline and the lamp band.
4. Model in CAD: side profile sketch, extrude, then cut the plan view, then chamfer facets.

## Fusion 360

- Side and top profile sketches, extrude both and Intersect for the body; Split Body for doors and panels.

## Blender

- Box modelled wedge with Mirror; Boolean arches; Bevel for facets; separate objects for lamps and bumpers.

## Checklist

- [ ] Wheelbase and wheel size set first
- [ ] Wedge beltline with flat facets
- [ ] Arches clipped and filled by the wheels
- [ ] Lamp cluster in a dark band
- [ ] Panel breaks for doors, hood, ports

## Sources

- Wedge (geometry): https://en.wikipedia.org/wiki/Wedge_(geometry)
- Automotive design: https://en.wikipedia.org/wiki/Automotive_design
- Syd Mead, vehicle concept artist: https://en.wikipedia.org/wiki/Syd_Mead
- Autodesk Fusion help (Intersect, Split Body): https://help.autodesk.com/view/fusion360/ENU/
