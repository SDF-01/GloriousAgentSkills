# GloriousAgentSkills categories (public)

Source of truth: `packs/`. After clone, generate the live Cursor skill tree:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1 -SkipHarvested
```

| Category | Role |
|---|---|
| `platform/` | Canonical engineering standards |
| `aws/` | AWS domain |
| `superpowers/` | Planning / TDD / debug workflows |
| `ui-ux/` | UI/UX domain (vendor binaries omitted; skills materialized) |
| `gamedev/` | Gamedev domain (vendor binaries omitted; skills materialized) |
| `claude-templates/` | Specialist catalog (usable from Cursor) |

Also shipped: `packs/runtimes/` (adapters + Claude template archive), all IDE live roots (`.cursor`, `.claude`, `.codex`, …), `scripts/`, `mcp/`, `training/`, `reference/`, `plugins-mirror/`.

Excluded on purpose: `packs/harvested/` (per-project), CAD machine runners, `.cursor/rules/projects`, Engawa/Habblaud, domain `vendor/` trees, secrets.
