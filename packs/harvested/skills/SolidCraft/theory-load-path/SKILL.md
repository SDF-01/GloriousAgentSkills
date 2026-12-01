---
name: theory-load-path
description: >-
  Puts thickness where the load travels and names that load. Use when a part is thick in some places and thin in others.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Load path

Track: Native design job. Thickness names its load.

## Ask

Ask what load each thick region carries.

## Build

Solid: The thick region is the face that carries the named load. An unloaded region stays thin.

Write that load in the description. The thick region is the part that carries it, or a stated thickness on that one solid. Do not thicken a part with no load and no visual reason.

## Edit handle

Each thick parameter names its load.

When this skill changes a job, load `solidworks-design`. Run `swa.cmd validate`, then `swa.cmd run`. A passing build report is the finished model.

One part file holds one base extrude or one 360 degree revolve. A second lump is a new part. A hole belongs to the part it passes through. Do not cut one solid through its neighbor. Geometry samples stay in `solidworks-design/recipes.md`. Adapt the named section and replace every size with the parameters this skill names.

## Fusion

`fusion-harness` opens this file when the part must hold, lift, clamp, hinge under load, or seal. Record the load and the thickness. Do not extrude a box.

Write the load in the job `description`: magnitude, direction, and the faces that carry it. A missing load is the one question. A shape-only request keeps the thickness the user gave and leaves the load unnamed.

The thickness is a user parameter that names that load. It stays a primary number the user accepts. A formula stays in the description beside the stated load, section, and modulus. It does not go in a feature expression. Do not supply a modulus, a yield strength, or a safety factor from memory.

Stress, deflection, and a safety factor stay unmet until a study the user asked to solve has been solved. This file does not create that study.
