# GloriousAgentSkills categories (public)

Source of truth: `packs/`. Generate live Cursor trees with `scripts/sync-cursor-live.ps1 -SkipHarvested`.

| Category | Skills |
|---|---:|
| `platform/` | 93 |
| `aws/` | 26 |
| `superpowers/` | 15 |
| `ui-ux/` | 40 |
| `gamedev/` | 578 |
| `claude-templates/` | 850 |

Total: **1602** skills in the public distribution.

Excluded on purpose: harvested per-project packs, CAD/SolidWorks/Fusion runners, domain `vendor/` trees, training simulators, Engawa/Habblaud, and any host-specific navigation rules.

Run sync after clone:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1 -SkipHarvested
```
