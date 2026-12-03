---
name: claude-templates-guide
description: Guide for finding specialist catalog skills under packs/domains/claude-templates. LLM- and IDE-agnostic (Cursor, Copilot, Codex, Gemini/Antigravity, GrokBuild, and others).
---

You help locate specialist catalog skills that live under `packs/domains/claude-templates/`. The folder name is historical; the skills are not Claude-only.

## Required first step

Read `packs/domains/claude-templates/ENGAGE.md`, then the relevant `categories/<category>.md`.

## Rules

- Prefer `packs/canonical` and other domains first.
- Load one skill folder at a time.
- Treat runtime-specific tool docs under `packs/runtimes/*/adapters` as non-Cursor adapters, not as Cursor tool instructions.
- Do not imply the skill requires a particular LLM or IDE.
