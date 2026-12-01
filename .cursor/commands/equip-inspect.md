---
description: Inspect this project (or ask what you are building), then install a tailored thin Agent Dev Ops slice
---

# Equip inspect

Smart equip: inspect the **current workspace** (or a named path), ask clarifying questions if needed, then install only the matching profile + extras.

Open and follow:

```text
packs/canonical/skills/equip-inspect/SKILL.md
```

(or `.cursor/skills/harness/equip-inspect/SKILL.md` after sync)

## Outcome

1. Proposed `-Profile` + optional `-ExtraSkills`
2. User confirms
3. Run `scripts/install-into-repo.ps1` with those args
4. Report copied vs skipped; suggest Cursor reload

## Contrast

| Command | Behavior |
|---|---|
| `/equip` | Immediate thin install (`standard` or named profile) |
| `/equip-inspect` | Inspect / ask → propose → confirm → install |

Do not dump the full library. Cap extras (~8 skills). Full catalogs stay in Agent Dev Ops.
