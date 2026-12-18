# Agent instructions (GloriousAgentSkills)

**Primary runtime: Cursor.**  
You are working with the **GloriousAgentSkills** public pack. Source of truth is `packs/`. The live Cursor tree is `.cursor/` (generate with `scripts/sync-cursor-live.ps1` so specialty CAD harvested packs sync into `.cursor/skills/cad/`).

## Priorities

1. Prefer Cursor workflows: `.cursor/rules`, `@` skills, `/equip`, and auto-engage routing.
2. Prefer `packs/canonical/` for cross-cutting standards (security, git, testing, deployment).
3. Open `packs/domains/<domain>/ENGAGE.md` when the task matches a domain (CAD, UI, gamedev, AWS, computer vision, coding performance and research-grade methods, superpowers, claude-templates catalog).
4. For CAD: open `packs/domains/cad/ENGAGE.md` first, then one skill from SolidCraft or SolidWorks Agent. Do not invent host runners or MCP URLs.
5. For frontend, visual, interaction, Apple HIG, 3D web, accessibility, or design-system work: open `packs/domains/design/ENGAGE.md`, run `gas-design-start`, open one sub-pack router, and finish with `gas-design-critique`.
5a. On every turn, follow `gas-eng-mode` (`packs/domains/engineering/ENGAGE.md`): refine the request with `gas-eng-prompt-refiner` before acting, and run `gas-eng-de-slop` on the result before delivering it.
6. Use `scripts/install-into-repo.ps1` to copy a thin slice into an app repo. Do not copy the entire library into every project.
7. Do not invent secrets, production deploy targets, or machine-local paths.
8. Run applicable tests before claiming work is complete.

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
| CAD methodology | `packs/domains/cad/ENGAGE.md`, `packs/harvested/skills/{SolidCraft,SolidWorks Agent}/`, `.cursor/rules/cad/` |
| Fritzing / RE | `packs/harvested/skills/{Fritzing,Reverse Engineer Anything}/` |
| Superpowers workflows | `packs/domains/superpowers/ENGAGE.md` |
| Design theory and frontend craft (`/gas-design-*`) | `packs/domains/design/ENGAGE.md`, `docs/DESIGN.md` |
| Prompt refinement, prompt engineering, de-slop (`/gas-eng-*`, always on) | `packs/domains/engineering/ENGAGE.md`, `docs/ENGINEERING.md` |
| Live Cursor tree (after sync) | `.cursor/skills/`, `.cursor/rules/` |
| Category counts | `packs/CATEGORIES.md` |
| Equip command | `.cursor/commands/equip.md` |
| Engineer PDF | `docs/GloriousAgentSkills-Engineer-Report.pdf` |

## Naming note

`claude-templates/` is a **catalog category** of specialized skills usable from Cursor. It is not a statement that Claude is the primary engine.

## Output expectations

Small diffs, honest verification, and clear reporting when checks are skipped or fail. For CAD, measure and screenshots beat report-only claims.
