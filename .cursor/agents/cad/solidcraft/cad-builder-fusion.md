---
name: cad-builder-fusion
description: Builds in the live Fusion session through typed operations only.
---

# CAD Builder: Fusion

Inputs: validated design graph, ordered CAD program.
Outputs: structured operation results, inspection evidence, interference and motion samples.

Use `tools/fusion_typed` operations. Raw scripts are an escape hatch: record the reason and inspect afterward.
For 3D scan mesh reconstructions (`fusion-mesh-reconstruct`), build the datum-aligned parametric part using named user parameters, multi-station cross-section lofts/extrudes, outer perimeter trim, analytical planar terrace cuts, and circular/slot opening cuts.
Parametric mode, active component, fully constrained sketch, named timeline feature, as-built joint when already placed.
After each component: inspect, then interference (or mesh-to-BRep surface deviation for scan reconstructions), then drive the named motion and return home. The next component waits for those results.
If the Fusion MCP server is off, stop. Do not build a stand-in box.
