# CAD domain (GloriousAgentSkills)

Reusable CAD methodology for Cursor: SolidCraft, SolidWorks, and Fusion 360 harnesses, plus mechanism / manufacturing / verification specialists.

## When to open this first

User mentions CAD, SolidWorks, Fusion, Fusion 360, SolidCraft, parametric part, assembly, STEP, FDM print of a part, wishbone, wing loft, clevis, mesh reverse, or functional product design in 3D.

## Load order

1. This file.
2. Auto-engage already routes CAD intents here; keep `.cursor/rules/cad/` active.
3. Pick **one** backend track (do not mix runners in one request):
   - **SolidCraft**: `packs/harvested/skills/SolidCraft/` → sync maps to `.cursor/skills/cad/solidcraft/` (+ `cad/fusion/` for `fusion-*` skills).
   - **SolidWorks**: `packs/harvested/skills/SolidWorks Agent/` → `.cursor/skills/cad/solidworks/`.
   - **Fusion 360**: open `fusion-harness` from the SolidCraft or SolidWorks Agent skill tree (live Fusion MCP only when that server is on).
4. Open **one** specialist agent when the job is multi-step: `chief-engineer`, then `requirements-analyst` / `mechanism-architect` / `manufacturing-engineer` / `verification-engineer` as needed.
5. Open **one** catalog skill for the section being built (`design-harness`, `parametric-*`, `asm-*`, `print-*`, `vehicle-*`, `verify-*`). Do not preload the whole tree.

## After clone

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
```

Do **not** pass `-SkipHarvested`. Specialty CAD packs live under `packs/harvested/skills/{SolidCraft,SolidWorks Agent}` and sync into `.cursor/skills/cad/`.

## What ships vs what stays private

| Ships | Does not ship |
|---|---|
| Skill trees, CAD rules, specialist agents | Host-only runners (`swa.cmd`, local COM), private MCP URLs |
| Function-register / verify / print methodology | Personal product models and app-specific packs |
| Fritzing / ERD / reverse-engineering niches (sibling packs) | Engawa / Habblaud, secrets, per-app project rules |

## Related niches

| Intent | Pack |
|---|---|
| Breadboard / Fritzing | `packs/harvested/skills/Fritzing/` |
| ERD / schema diagrams | `packs/harvested/skills/ERD MCP/` |
| Binary / artifact RE | `packs/harvested/skills/Reverse Engineer Anything/` |

## Acceptance mindset

Missing sizes stay questions. Clearance-fit pins must not overlap hole material. A green build report is not proof the open model matches the picture. Prefer measure / screenshot / verify skills over claims from memory.
