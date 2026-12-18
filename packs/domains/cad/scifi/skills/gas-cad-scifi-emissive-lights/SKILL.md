---
name: gas-cad-scifi-emissive-lights
description: Use for /gas-cad-scifi-emissive-lights. Use when adding emissive light strips, glowing power cores, indicator lamps, and illuminated windows to a sci-fi model, with housings, diffusers, color meaning, and the emission setup in Blender and appearance setup in Fusion 360.
---

# Emissive lights: light as information

Reference: the mech's cyan chest core and emitter towers, the rifle's cyan slits, the dagger's yellow indicator pill.

## Rules

- **Light means something.** Power core, status, targeting, sensor, warning. Write the meaning.
- **One emissive hue per model**, plus red or amber for warning only. Cyan is the default against olive, white, or grey.
- **Under 3 percent** of visible area, concentrated at the focal point.
- **Housing always.** Lights sit in a recess, behind a bezel, or under a diffuser. The light source itself is never on the outer surface.
- **Shapes:** pill or slot (indicator), strip in a channel (running light), ring plus disc (core), segmented bars (charge level, the mech's tower blocks).

## Blender

- Material: Emission shader or Principled BSDF Emission Color plus Strength 5 to 30 (Cycles; EEVEE with Bloom or the Glare compositor node).
- Diffuser: a slightly frosted glass layer above the emissive face, or a gradient in Emission Strength from center to edge.
- Light leaks onto nearby surfaces sell it in Cycles; in EEVEE add a small Point or Area light.
- Core: concentric rings in a recess, emission on the inner disc, dark metal fins between.

## Fusion 360

- Separate bodies for light lenses; Appearance "LED" or emissive appearance; render in Fusion's Render workspace with the Advanced Environment dark.
- For prints, model lens pockets for clear filament, resin, or an LED insert with wire channel.

## Checklist

- [ ] Each light has a written meaning
- [ ] One hue plus a warning color
- [ ] Under 3 percent area, clustered at focus
- [ ] Housed in a recess or bezel
- [ ] Physical lens and LED path if printed

## Sources

- Blender Emission shader: https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/emission.html
- Blender Glare node: https://docs.blender.org/manual/en/latest/compositing/types/filter/glare.html
- Blender Principled BSDF: https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html
- Autodesk Fusion help (Render, Appearance): https://help.autodesk.com/view/fusion360/ENU/
