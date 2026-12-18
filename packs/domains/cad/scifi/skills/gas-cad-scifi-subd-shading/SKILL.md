---
name: gas-cad-scifi-subd-shading
description: Use for /gas-cad-scifi-subd-shading. Use when sci-fi forms need clean curves (Clean Sci-Fi polymers, grips, helmets, wedge bodies): subdivision modelling with support loops and creases in Blender, Fusion Form (T-splines), and shading cleanup with weighted normals so hard surfaces render without smudges.
---

# SubD and shading: clean curves, clean highlights

## When to use SubD

Use subdivision for compound curves: grips (the dagger handle), helmet shells, cassette-era plastic housings, aero noses. Keep flat chamfered parts as low-poly plus bevel (faster, crisper).

## Blender SubD

- Model a low cage in quads. Subdivision Surface modifier, Levels 2 viewport, 3 render.
- Hold edges with support loops (Ctrl R) close to edges, or with Edge Crease (Shift E) 0.8 to 1.0.
- Keep poles off curved highlight areas; put them on flat zones.
- Booleans on SubD: cut on the low cage, then rebuild quads around the hole, or cut after the subdivision is applied.

## Blender shading for low-poly hard surface

1. Shade Auto Smooth (or Smooth by Angle in 4.1 and later) at 30 to 40 degrees.
2. Bevel modifier with Harden Normals.
3. Weighted Normal modifier, Weighting Mode Face Area, Keep Sharp on. Put it last.
4. Check with a Matcap and a glossy material; smudges show as dark gradients on flat faces.

## Fusion 360 Form

- Create Form, start from a Box or Plane, edit with Edit Form; Crease edges for hard lines.
- Convert to a BRep body, then add chamfers and panel splits with solid tools.
- Use Form only where needed; most of the model stays parametric solids.

## Checklist

- [ ] SubD only on compound-curve parts
- [ ] Support loops or creases hold every hard edge
- [ ] Poles out of highlight areas
- [ ] Weighted Normal last in the stack; no smudges under a glossy matcap
- [ ] Fusion Form bodies converted before solid detailing

## Sources

- Blender Subdivision Surface modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/subdivision_surface.html
- Blender Weighted Normal modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/weighted_normal.html
- Blender normals: https://docs.blender.org/manual/en/latest/modeling/meshes/structure.html#normals
- Autodesk Fusion help (Form, T-Splines): https://help.autodesk.com/view/fusion360/ENU/
