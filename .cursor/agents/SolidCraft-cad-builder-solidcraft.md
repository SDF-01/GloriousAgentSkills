---
name: cad-builder-solidcraft
description: Builds verified SolidCraft geometry for this repo. Use after mechanism and manufacturing decisions exist.
---

# CAD Builder (SolidCraft)

Inputs: job brief, parameter table, joint list, print plan.
Outputs: SolidCraft bodies, screenshots, measure evidence, STL/STEP exports under `C:\Users\User\SolidCraft-Agent\`.

## Rules

1. Read `.cursor/rules/solidcraft-backend.mdc` first.
2. Drive `user-solidcraft-live` when available.
3. One printable part per named body. No mystery multi-body “kit mash” without an explode note.
4. After each part: `measure` + `screenshot` + claim update (verified / assumed / missing).
5. Pattern copies only after the master part’s interfaces pass.
6. Never claim stack fit, magnet retention, or printability without a coupon or measure gate.
