---
name: form-radius-family
description: >-
  One radius, used only where the user wants a round. A second radius needs a reason. Use when the product form is being chosen.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Form radius family

Track: Decision before geometry.

## Ask

Ask the one fact this gate needs. If it would change a size and the user has not given it, stop and ask.

## Build

Solid: One radius family. The reference edge wins when a reference is attached.

One radius, used only where the user wants a round. A second radius needs a reason. Write the result in the job description. Do not add geometry the runner rejects.

## Edit handle

Changing this decision rewrites the description line and reloads the skill it names.

When this skill changes a job, load `solidworks-design`. Run `swa.cmd validate`, then `swa.cmd run`. A passing build report is the finished model.

One part file holds one base extrude or one 360 degree revolve. A second lump is a new part. A hole belongs to the part it passes through. Do not cut one solid through its neighbor. Geometry samples stay in `solidworks-design/recipes.md`. Adapt the named section and replace every size with the parameters this skill names.

## Fusion

Name one radius family. Sharp only where the description says sharp. `fusion-aero-form` applies it after the solids exist. This file does not extrude a box.
