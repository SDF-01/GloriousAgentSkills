---
name: fusion-assembly
description: >-
  Builds a Fusion assembly joint by joint in the live session. Use only after
  the harness has chosen Fusion and the catalog names this skill.
disable-model-invocation: true
---

# Fusion assembly

Track: Fusion 360. Open this file only after `fusion-design` names it.

Place each component in its finished pose. Ground the base. Add one joint, then read a viewport screenshot. Add the next component only after that image matches the picture.

A joint is rigid, revolute, slider, cylindrical, pin-slot, planar, or ball when the picture shows that motion. The right pin in the linkage picture is the revolute the arrow shows. The base stays still.

A clevis and a bent link are parts of this assembly. Model them. Do not replace them with a box. `fusion-section`, `fusion-joinery`, and `fusion-mechanism` already named the section, the joint, and the motion. A collar or a round bar cannot satisfy that list.

The next component waits on `fusion-clearance`. A passing screenshot is not enough when the clearance script reports a gap or a forbidden overlap.

One missing length is one question. Do not invent it from the picture.
