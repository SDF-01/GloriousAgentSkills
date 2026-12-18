---
name: gas-cad-scifi-hydraulics-joints
description: Use for /gas-cad-scifi-hydraulics-joints. Use when designing moving sci-fi mechanics: hydraulic and electric actuators, piston rods with collars, pivot caps, ball and hinge joints, joint housings, and range-of-motion checks so mechs, arms, and doors look like they can actually move.
---

# Hydraulics and joints: it has to move

## Joint types

| Joint | Look | Use |
|---|---|---|
| Hinge (clevis and pin) | Fork plus pin with a cap | Elbows, knees, doors |
| Pivot drum | Large cylinder housing a motor | Shoulders, hips |
| Ball or gimbal | Sphere in a socket or two crossed axes | Wrists, ankles, sensor heads |
| Slider | Rail plus carriage | Telescoping parts, the rifle's bolt |

## Actuators

- Piston: cylinder barrel, polished rod (smaller diameter, about 0.4 to 0.6 of the barrel), end eyes on both ends, collar at the barrel exit, hose port.
- Mount both ends on separate bodies across the joint; the piston spans the joint, offset from the pivot so it creates torque.
- Pairs of pistons on large joints, one on each side.

## Range of motion

- Decide angle limits (elbow 0 to 135 degrees, knee 0 to 120 degrees) and check that armor does not collide (`gas-cad-scifi-armor-plates`).
- Leave clearance gaps and cut armor where it would hit.

## Fusion 360

- Components per moving part; Revolute and Slider joints with limits. Motion Link or Drive Joints to check.
- Pistons as two components (barrel, rod) with a Cylindrical joint, constrained to the end mounts.
- Interference check (Inspect > Interference) at the extreme poses.

## Blender

- Armature with bones per part; parent with Bone parenting (rigid).
- Pistons: barrel and rod each with a Damped Track or Track To constraint pointing at the other end, so they extend as the joint turns.
- Limit Rotation constraints for range of motion; pose at extremes and check intersections.

## Checklist

- [ ] Every moving part has a pivot axis and joint type
- [ ] Pistons span the joint, offset from the pivot, with end eyes
- [ ] Angle limits set and checked at extremes
- [ ] No armor collision; clearance cuts where needed

## Sources

- Hydraulic cylinder: https://en.wikipedia.org/wiki/Hydraulic_cylinder
- Clevis fastener: https://en.wikipedia.org/wiki/Clevis_fastener
- Blender Damped Track constraint: https://docs.blender.org/manual/en/latest/animation/constraints/tracking/damped_track.html
- Autodesk Fusion help (Joints, Interference): https://help.autodesk.com/view/fusion360/ENU/
