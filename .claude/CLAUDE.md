# CLAUDE.md (Agent Dev Ops)

You are in the **Agent Dev Ops** master harness. This file is the Claude Code entrypoint (parallel to Cursor's `AGENTS.md` + `.cursor/`).

## Mental model

| Folder | Runtime |
|---|---|
| `.cursor/` | Cursor (live) |
| `.claude/` | Claude Code (live) |
| `.antigravity-plugin/` + root `skills/` | Google Antigravity (live) |
| `packs/` | Shared library (canonical + domains + harvested + runtimes) |

## Priorities

1. Prefer `packs/canonical/` for platform standards.
2. Prefer `packs/domains/<domain>/ENGAGE.md` for gamedev, ui-ux, superpowers, aws.
3. Equip other repos with `scripts/install-into-repo.ps1` (thin install).
4. Never install unverified MCP servers. Machine-local allowlists stay off the public pack.
5. Engawa/Habblaud only on explicit `ENGAWA ON` / `ENGAWA OFF`.
6. No secrets in git. No production deploy without human approval.

## Where to look

- Platform skills/rules: `packs/canonical/`
- Domains: `packs/domains/*/ENGAGE.md`
- Claude template archive: `packs/runtimes/claude/templates/` (also linked from `.claude/library/`)
- Antigravity notes: `packs/runtimes/antigravity/`

## Live Claude layout

```text
.claude/
  CLAUDE.md
  agents/
  commands/
  rules/
  skills/
  library/          # junctions into packs/runtimes/claude/templates
```
