---
name: fusion-mesh
description: >-
  Models or imports a Fusion mesh in the live session. Use only after the
  harness has chosen Fusion and the catalog names this skill.
disable-model-invocation: true
---

# Fusion mesh

Track: Fusion 360. Open this file only after `fusion-design` names it.

Import a PLY, STL, OBJ, or 3MF file the user named, or build the mesh from bodies already in the document. Repair, reduce, and remesh wait for a target count or tolerance the user stated.

When the user asks to inspect, measure, understand, or recreate a mesh/scan as a parametric BRep part, open `fusion-mesh-read` and `fusion-mesh-reconstruct` instead of leaving a raw triangle mesh in the document.

A triangle box is not a stand-in for another part. Read a viewport screenshot and compare it to the requested shape.
