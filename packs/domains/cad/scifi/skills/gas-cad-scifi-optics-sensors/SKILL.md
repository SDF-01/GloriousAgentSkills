---
name: gas-cad-scifi-optics-sensors
description: Use for /gas-cad-scifi-optics-sensors. Use when designing lenses, camera pods, sensor windows, scopes, visors, and antennas on a sci-fi model: protective housings, glass layers, lens stacks, hoods, and placement by field of view.
---

# Optics and sensors: eyes with housings

Reference: the rifle's angled scope with a cyan-tinted glass slot, the Fusion arm's round lens port.

## Design

- **Housing first.** A sensor sits inside a chamfered or round bezel with a hood or brow that shades it.
- **Glass layer.** Window set back from the bezel face by a small step; tinted (cyan, amber, smoked) with reflections.
- **Lens stack.** Round lenses show 2 to 3 concentric rings: bezel, dark gap, glass, inner element.
- **Angled windows.** Slotted windows on scopes and visors are trapezoids following the chamfer angle.
- **Field of view.** Point sensors where they need to see; pair them for depth (stereo) on heads.
- **Protection.** Guards, rails, or armor lips around sensors exposed to impact.
- **Antennas.** Thin masts with a base collar, tip cap, and a mounting bracket; count small.

## Blender

- Glass: Principled BSDF Transmission 1, Roughness 0.02 to 0.1, tinted Base Color; dark interior behind it so it reads.
- Lens rings: Spin or Screw modifier of a profile, Bevel.
- Thin film or coating sheen: Principled Thin Film (4.2 and later) or a Layer Weight Fresnel tint.

## Fusion 360

- Revolve a lens profile; separate lens body with Glass appearance.
- For prints, model a lens pocket for a clear insert or a dome.

## Checklist

- [ ] Every sensor has a bezel and hood
- [ ] Glass set back and tinted with a dark interior
- [ ] Lens rings or angled slot windows
- [ ] Placement matches a field of view
- [ ] Impact protection where exposed

## Sources

- Blender Principled BSDF: https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html
- Blender Screw modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/screw.html
- Lens hood: https://en.wikipedia.org/wiki/Lens_hood
- Autodesk Fusion help (Revolve, Appearance): https://help.autodesk.com/view/fusion360/ENU/
