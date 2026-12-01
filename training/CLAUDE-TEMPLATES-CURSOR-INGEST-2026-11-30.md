# Claude templates → Cursor ingest (2026-11-30)

## Done

1. Ingested Claude Code template skills into `packs/domains/claude-templates/`:
   - ~850 new junctions (25 skipped as already in Cursor packs)
   - 27 category indexes under `categories/`
   - `ENGAGE.md` + domain rule/agent for Cursor
2. Parked non-Cursor tool mappings under `packs/runtimes/*/adapters/`:
   - Codex, Gemini, Antigravity mapping docs
   - Kimi mapping notes
   - Hermes/Devin/Muse/OpenCode adapter READMEs
3. Index: `packs/runtimes/ADAPTERS.md`

## Script

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\ingest-claude-templates-to-cursor.ps1
```

## Rule

Prefer canonical/domain packs first. Use `claude-templates` only for catalog skills not already present.
