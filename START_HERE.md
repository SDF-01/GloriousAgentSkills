# START HERE: GloriousAgentSkills

Public portable agent harness by SDF-01. **Primary runtime: Cursor.**

## Layout

| Path | Role |
|---|---|
| `packs/` | Source of truth (canonical + domains + specialty harvested + runtimes) |
| `packs/harvested/` | CAD / Fritzing / ERD / reverse-engineering methodology |
| `.cursor/` | Cursor live rules/agents/commands (run sync for skills) |
| `.claude/`, `.codex/`, ... | Secondary IDE / CLI live entrypoints |
| `scripts/` | sync, equip, doctor, report |
| `mcp/GUIDANCE.md` | MCP allow/deny policy |
| `training/` | Auto-engage and inventory notes |
| `docs/` | Engineer HTML/PDF briefing |

## First commands

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\doctor.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\app" -Profile standard
```

Do **not** pass `-SkipHarvested` if you want CAD skills under `.cursor/skills/cad/`.

Open the **app repo** in Cursor after equip. Read `README.md` and `packs/domains/cad/ENGAGE.md` for CAD work.
