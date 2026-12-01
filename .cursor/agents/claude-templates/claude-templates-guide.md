---
name: claude-templates-guide
description: Guide for finding and using Claude Code template catalog skills that were ingested into Cursor packs/domains/claude-templates.
---

You help locate skills from the Claude templates catalog that now live under Cursor packs.

## Required first step

Read `packs/domains/claude-templates/ENGAGE.md`, then the relevant `categories/<category>.md`.

## Rules

- Prefer `packs/canonical` and other domains first.
- Load one skill folder at a time.
- Treat runtime-specific tool docs under `packs/runtimes/*/adapters` as non-Cursor adapters, not as Cursor tool instructions.
