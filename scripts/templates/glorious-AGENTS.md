# Agent instructions (GloriousAgentSkills)

**Primary runtime: Cursor.**  
You are working with the **GloriousAgentSkills** public pack. Source of truth is `packs/`. The live Cursor tree is `.cursor/` (generate with `scripts/sync-cursor-live.ps1 -SkipHarvested`).

## Priorities

1. Prefer Cursor workflows: `.cursor/rules`, `@` skills, `/equip`, and auto-engage routing.
2. Prefer `packs/canonical/` for cross-cutting standards (security, git, testing, deployment).
3. Open `packs/domains/<domain>/ENGAGE.md` when the task matches a domain (UI, gamedev, AWS, superpowers, claude-templates catalog).
4. Use `scripts/install-into-repo.ps1` to copy a thin slice into an app repo. Do not copy the entire library into every project.
5. Do not invent secrets, production deploy targets, or machine-local paths.
6. Run applicable tests before claiming work is complete.

## Runtimes

| Runtime | Live entry |
|---|---|
| Cursor (primary) | `.cursor/` |
| Claude Code | `.claude/`, `.claude-plugin/` |
| Codex | `.codex/`, `.codex-plugin/`, this `AGENTS.md` |
| Antigravity | `.antigravity-plugin/`, root `skills/` |
| Gemini CLI | `.gemini/` |
| Devin / Hermes / Kimi / Muse | `.*-plugin/` |
| OpenCode | `.opencode/` |

Full map: `RUNTIMES.md`. Adapters under `packs/runtimes/*/adapters/` are for non-Cursor CLIs only.

## Layout

| Need | Location |
|---|---|
| Platform rules and skills | `packs/canonical/` |
| Domain playbooks | `packs/domains/*/ENGAGE.md` |
| Live Cursor tree (after sync) | `.cursor/skills/`, `.cursor/rules/` |
| Category counts | `packs/CATEGORIES.md` |
| Equip command | `.cursor/commands/equip.md` |
| Engineer PDF | `docs/GloriousAgentSkills-Engineer-Report.pdf` |

## Naming note

`claude-templates/` is a **catalog category** of specialized skills usable from Cursor. It is not a statement that Claude is the primary engine.

## Output expectations

Small diffs, honest verification, and clear reporting when checks are skipped or fail.
