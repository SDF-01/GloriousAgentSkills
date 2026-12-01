---
name: wing-loft
description: >-
  Builds a wing, spoiler, or blade as a native loft of closed sections. Use when
  the user asks for a wing loft in SolidWorks.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Wing loft

Track: Native design job. `swa.cmd run` opens SolidWorks, shows each feature, and leaves the file open.

## Ask

Ask for the span and the closed section at each station. One missing section is one question. A photo is not a section. Do not invent an airfoil table.

## Build

The part is named `Loft` until the user supplies airfoil sections. A plane feature marks each station after the first. The distance is the span, or a fraction of it. The `loft` lists those planes in order. Each section is one closed rectangle or one closed polygon.

Guide curves, a thin surface, and an open curve are not this feature. Those stay a STEP body after the user accepts it.

## Edit handle

`span` moves the last plane. The chord and thickness of a station change that section. They do not invent points the user did not write.

## Fusion

A Fusion wing opens `fusion-loft`. The sections, the planform, and every counted detail are built there. This file stays the SolidWorks loft. Do not extrude a rectangle in place of the wing.
