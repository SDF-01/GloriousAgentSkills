---
name: school-automotive
description: >-
  Shares one gap parameter across shut lines and lines panel edges up. Use when the user asks for automotive panel gaps or shut lines.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Automotive shut lines

Track: Native design job. One gap for the shut lines.

## Ask

Ask the shut gap.

## Build

Every panel edge that meets another uses that gap. Load `style-alignment` and `art-shadow-gap`.

## Edit handle

`shutGap`. One value for the set.

When this skill changes a job, load `solidworks-design`. Run `swa.cmd validate`, then `swa.cmd run`. A passing build report is the finished model.

One part file holds one base extrude or one 360 degree revolve. A second lump is a new part. A hole belongs to the part it passes through. Do not cut one solid through its neighbor. Geometry samples stay in `solidworks-design/recipes.md`. Adapt the named section and replace every size with the parameters this skill names.

## Fusion

`shutGap` is one user parameter where two parts meet. On a wing it is the endplate joint, not the aero `slotGap`. This file does not extrude a box.
