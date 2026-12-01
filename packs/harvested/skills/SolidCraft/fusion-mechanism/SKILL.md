---
name: fusion-mechanism
description: >-
  Names the grounded part, the moving part, and its axis before Fusion
  geometry. Use on every Fusion part and assembly, after fusion-joinery.
  A pin that spins while the link stays put is a failed mechanism.
disable-model-invocation: true
---

# Fusion mechanism

Track: Fusion 360. Open this file after `fusion-joinery` and before any component script. Do not open it for a SolidWorks job.

Name the motion before the solids.

- Which part is grounded. Which part the arrow or the user said moves. The axis of that motion.
- Two grounded axes and one rigid bar between them do not turn. A kink with its own block is an intermediate joint. Say so before modeling one bent solid.
- After the joints exist, drive the stated motion a small angle. Build the revolute with `JointGeometry.createByNonPlanarFace` on the cylinder, then `setAsRevoluteJointMotion` with `ZAxisJointDirection`, so the joint axis is the cylinder axis. The driven part's center stays on that axis. Every part the picture shows swinging must change position.
- Return the model to the start pose.

A pin that spins inside a stack while the link stays put is a failed mechanism. The right pin turning 20 degrees while the pink link did not move is that failure. Undo the pose and stop.
