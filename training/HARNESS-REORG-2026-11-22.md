# Harness reorganization

Date: 2026-11-22

## Change

Turned Agent Dev Ops from a dump of packs/harvests into a working Cursor agent repository:

- Added `README.md`, `AGENTS.md`, `START_HERE.md`, `.gitignore`, git init
- Added `.cursor/rules` (master + auto-engage routing), `.cursor/skills/install-master-pack`, `.cursor/agents/harness-reviewer`
- Added `mcp/GUIDANCE.md` + `mcp/allowlist.md`
- Added `scripts/doctor.ps1` and `scripts/install-into-repo.ps1` (profiles: minimal/standard/frontend/fullstack)
- Left large harvests and `claude-code-templates-main` in place as reference; installer never copies them by default

## Efficiency model

Canonical packs stay curated. Harvests keep provenance. App repos get a thin profile install, not 1600+ skill files.
