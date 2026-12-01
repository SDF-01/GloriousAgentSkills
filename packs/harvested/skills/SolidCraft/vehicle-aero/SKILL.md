---
name: vehicle-aero
description: >-
  Builds a Formula 1 style wing, floor, diffuser, or body volume as a STEP
  loft from sections the user dimensions. Use only after the user accepts an
  imported body.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Aero volume

Track: Native loft when the sections are closed. Imported STEP only when `wing-loft` rejects the shape and the user accepts it.

## Ask

Ask which volume: wing, floor, diffuser, or body. Ask the stations along span or length, and the closed profile at each station. A missing profile stays missing. A photo outline is not a profile.

Ask chord, span, and the mounting height only when that volume needs them. A regulation limit is used only when the user states the year and the number.

## Build

Closed rectangles or closed polygons go to `wing-loft` and `swa.cmd run`. That opens SolidWorks and leaves the file open.

Load `realistic-loft-transition` only for a guide curve, a thin surface, or an open profile, and only after the user accepts a STEP body. Do not invent airfoil coordinates. Do not add an endplate, a gurney, or a strake they did not count.

Export that STEP under `output/<name>/`. Put that path in the job description. `swa.cmd` does not open it.

## Edit handle

A station size or the distance between stations rebuilds the STEP. `span` and `chord` change the planform plate. They do not reshape the loft unless that station uses the same parameter.

## Fusion

A skin the solid loft cannot build opens `fusion-surface` after the user accepts that path. A wing opens `fusion-loft`. The photo silhouette is not extruded.
