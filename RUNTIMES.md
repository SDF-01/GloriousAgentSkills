# Agent runtimes (live entrypoints)

Each coding agent gets a **root folder parallel to `.cursor/`**. Shared libraries stay in `packs/`.

| Runtime | Live folder(s) | Library notes |
|---|---|---|
| Cursor | `.cursor/` | `packs/canonical`, `packs/domains` |
| Claude Code | `.claude/`, `.claude-plugin/` | `packs/runtimes/claude/` |
| Google Antigravity | `.antigravity-plugin/`, root `skills/` | `packs/runtimes/antigravity/` |
| OpenAI Codex | `.codex/`, `.codex-plugin/`, `AGENTS.md` | `packs/runtimes/codex/` |
| Devin | `.devin-plugin/` | `packs/runtimes/devin/` |
| Hermes | `.hermes-plugin/` | `packs/runtimes/hermes/` |
| Kimi Code | `.kimi-plugin/` | `packs/runtimes/kimi/` |
| Muse | `.muse-plugin/` | `packs/runtimes/muse/` |
| OpenCode | `.opencode/` | `packs/runtimes/opencode/` |
| Gemini CLI | `.gemini/` | `packs/runtimes/gemini/` |
| Cross-runtime | `.agents/skills/`, root `skills/` | thin junctions into `packs/` |

## How to use

1. Open this repo in the target runtime.
2. That runtime reads its live dot-folder.
3. For domain work, still open `packs/domains/<domain>/ENGAGE.md`.
4. For Claude-template catalog skills on Cursor, open `packs/domains/claude-templates/ENGAGE.md`.

## Adapters vs Cursor skills

Runtime-specific tool mappings live under `packs/runtimes/*/adapters/` (see `packs/runtimes/ADAPTERS.md`).
Those are **not** Cursor tool instructions.

Shared skill markdown in `packs/canonical` and `packs/domains` is Cursor-compatible.

Do not treat `packs/runtimes/*/vendor-plugin` Superpowers manifests as the product identity; live manifests under the root dot-folders are the Agent Dev Ops harness entrypoints.
