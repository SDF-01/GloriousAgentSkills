# START HERE: GloriousAgentSkills

Public portable agent harness by SDF-01. **Primary runtime: Cursor.**

## Layout

| Path | Role |
|---|---|
| `packs/` | Source of truth (canonical + domains + specialty harvested + runtimes) |
| `packs/harvested/` | CAD / Fritzing / reverse-engineering methodology |
| `.cursor/` | Cursor live rules/agents/commands (run sync for skills) |
| `.claude/`, `.codex/`, ... | Secondary IDE / CLI live entrypoints |
| `scripts/` | sync, equip, doctor, report |
| `training/` | Auto-engage and inventory notes |
| `docs/` | Engineer HTML/PDF briefing |

## Easy install (npx)

From any app repo:

```bash
npx glorious-agent-skills equip --profile standard
npx glorious-agent-skills inspect .
npx glorious-agent-skills doctor
```

Local checkout (before/without npm publish):

```bash
node .\packages\glorious-cli\bin\gas.js equip "C:\path\to\app" --profile standard --pack .
```

## First commands (PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\doctor.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\app" -Profile standard
```

Do **not** pass `-SkipHarvested` if you want CAD skills under `.cursor/skills/cad/`.

Open the **app repo** in Cursor after equip. Read `README.md` and `packs/domains/cad/ENGAGE.md` for CAD work.
