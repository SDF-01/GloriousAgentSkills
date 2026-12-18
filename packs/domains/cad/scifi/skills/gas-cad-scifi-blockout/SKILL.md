---
name: gas-cad-scifi-blockout
description: Use for /gas-cad-scifi-blockout. Use when starting a sci-fi model by massing primary forms from simple solids at real scale, with a human or hand reference, before any chamfers or detail, in Fusion 360 or Blender.
---

# Blockout: mass first, detail never (yet)

## Workflow

1. **Scale reference.** Place a 1.8 m human, a hand (190 mm long), or the real mating part. Sci-fi only reads as real at real scale.
2. **Orthographic plan.** Front and side sketches or reference images on planes. Mark the center line; most machines are mirrored.
3. **Primitives only.** Boxes, cylinders, wedges, extruded profiles. Two to four primary masses.
4. **Silhouette check** at the end of the pass (`gas-cad-scifi-silhouette`).
5. **Proportion pass.** Adjust sizes, not detail. Try three variants of the key ratio (head to body, length to height) and pick one.
6. **Freeze.** Get approval, or state the choice, before pass 3.

## Fusion 360

- Start a component per major assembly (body, arm, head). Sketch on the origin planes, Extrude as New Body.
- User Parameters for overall dimensions (`L_total`, `H_total`) so proportions iterate fast.
- Canvas (Insert > Canvas) for reference images, calibrated to a known dimension.
- Keep profiles simple: rectangles with clipped corners at most.

## Blender

- Unit Scale metric, Length millimeters for print parts, meters for environments.
- Add mesh primitives, Mirror modifier with Clipping on the center line.
- Empties with images for references; set opacity 0.3, Depth Back.
- Keep each mass a separate object named by function (`torso`, `shoulder_L`).

## Pitfalls

- Adding bolts in the blockout.
- Modelling without scale, then discovering handles are the size of doors.
- Fusing masses into one body too early; keep them separate for layering later.

## Checklist

- [ ] Real-world scale reference present
- [ ] Two to four primary masses
- [ ] Mirror or symmetry set up
- [ ] Silhouette checked from four views
- [ ] Proportion variant chosen and recorded

## Sources

- Blender Mirror modifier: https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/mirror.html
- Blender scene units: https://docs.blender.org/manual/en/latest/scene_layout/scene/properties.html
- Autodesk Fusion help (Canvas, Parameters, Components): https://help.autodesk.com/view/fusion360/ENU/
