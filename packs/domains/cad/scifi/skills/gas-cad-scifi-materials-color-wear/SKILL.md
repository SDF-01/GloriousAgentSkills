---
name: gas-cad-scifi-materials-color-wear
description: Use for /gas-cad-scifi-materials-color-wear. Use when coloring and surfacing a sci-fi model: 60-30-10 color blocking, material breaks by part role, PBR values for paint, polymer, and metal, and Used Future wear (edge chips, grime in recesses, streaks, scratches) with procedural setups in Blender and appearances in Fusion 360.
---

# Materials, color, and wear

## Color blocking

- Base 60 percent, secondary 30 percent, accent 10 percent or less, plus emissive under 3 percent.
- Assign by role, not at random: armor or skin = base, frame and mechanics = secondary (dark grey or gunmetal), impact trims, handles, safety = accent.
- Proven palettes from the references:
  - Olive drab base, dark gunmetal frame, orange trims, cyan emissive (mech).
  - Off-white polymer, black rubber and rails, cyan slits (rifle).
  - Satin black, safety orange block, yellow indicator (dagger).
  - Light grey, mid grey, black lines (corridor, NASA-punk).
- Value contrast between layers before hue. Check in greyscale.

## Material breaks

At least three materials: painted metal, bare or darker metal (frame, pistons, fasteners), polymer or rubber (grips, seals, bumpers). Emissive and glass as extras.

## PBR starting values (Principled BSDF)

| Material | Metallic | Roughness |
|---|---|---|
| Painted metal | 0 | 0.4 to 0.6 |
| Bare steel, worn edges | 1 | 0.25 to 0.4 |
| Polished piston rod | 1 | 0.05 to 0.15 |
| Matte polymer | 0 | 0.6 to 0.8 |
| Rubber grip | 0 | 0.8 to 0.9 |

## Wear (Used Future dial)

- Edge chips: paint removed to bare metal on convex edges. Blender: Geometry node Pointiness (Cycles) or a Bevel shader node difference mask, multiplied by noise, mixing paint to metal.
- Grime: dark in recesses and seams. Ambient Occlusion node (inverted) times noise.
- Streaks: vertical gradients below vents and fasteners, Wave or stretched Noise texture in object Z.
- Scratches and decal wear on contact zones only (handles, feet, grips).
- Pristine dial: skip chips and streaks, keep a faint roughness variation.

## Fusion 360

- Appearances per body: Paint (Metallic or Glossy), Plastic Matte, Rubber, Steel Satin. Use Appearance "In this design" and color-tune once, then apply everywhere.

## Checklist

- [ ] 60-30-10 blocking by role
- [ ] Greyscale value check passes
- [ ] At least three material breaks
- [ ] PBR values in the given ranges
- [ ] Wear only where physics puts it, matching the wear dial

## Sources

- Blender Principled BSDF: https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html
- Blender Ambient Occlusion node: https://docs.blender.org/manual/en/latest/render/shader_nodes/input/ao.html
- Blender Bevel shader node: https://docs.blender.org/manual/en/latest/render/shader_nodes/input/bevel.html
- Physically based rendering: https://en.wikipedia.org/wiki/Physically_based_rendering
- Used Future: https://en.wikipedia.org/wiki/Used_future
