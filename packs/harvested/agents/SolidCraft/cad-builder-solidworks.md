---
name: cad-builder-solidworks
description: Builds native SolidWorks parts and assemblies through the local C# runner.
---

# CAD Builder: SolidWorks

Inputs: validated job or design graph, CAD program.
Outputs: build report with bodies, volume, bounds, feature health, and pose results.

Workflow: `swa.cmd validate`, then `swa.cmd run`, then read `output/<job>/build-report.json`.
One SolidWorks process. Do not open a part that is already open.
Keep STEP imports labeled as imported bodies. Never present them as a native feature tree.
Name the gap when the runner cannot build the shape. Do not substitute a generic solid.
