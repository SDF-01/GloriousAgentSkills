# Specialist skill catalog

LLM- and IDE-agnostic specialty skills indexed under `packs/domains/claude-templates/` (folder name is historical). Use from Cursor, Copilot on VS Code, Gemini / Antigravity, Codex, GrokBuild, Claude Code, and other harnesses that read this pack.

Skills were harvested from `packs/runtimes/claude/templates` into a flat index. Duplicates already present in `packs/canonical` or other domains were skipped.

## Engage when

- User asks for a specialized catalog skill (research, scientific, marketing, security, development, etc.)
- Need a skill not found in `packs/canonical` or other `packs/domains/*`
- Exploring the specialist catalog from this harness on any supported LLM / IDE

## Efficiency

1. Pick a category below.
2. Open `categories/<category>.md`.
3. Load only the matching `skills/<name>/SKILL.md`.

Do **not** load the entire templates archive into context.

## Categories

| Category | Skills | Index |
|---|---:|---|
| ai-maestro | 6 | `categories/ai-maestro.md` |
| ai-research | 128 | `categories/ai-research.md` |
| analytics | 1 | `categories/analytics.md` |
| business-marketing | 48 | `categories/business-marketing.md` |
| career | 21 | `categories/career.md` |
| creative-design | 40 | `categories/creative-design.md` |
| database | 13 | `categories/database.md` |
| design-to-code | 1 | `categories/design-to-code.md` |
| development | 210 | `categories/development.md` |
| document-processing | 18 | `categories/document-processing.md` |
| enterprise-communication | 33 | `categories/enterprise-communication.md` |
| git | 2 | `categories/git.md` |
| gmod-addon-maker | 1 | `categories/gmod-addon-maker.md` |
| marketing | 1 | `categories/marketing.md` |
| media | 5 | `categories/media.md` |
| pocketbase | 6 | `categories/pocketbase.md` |
| productivity | 40 | `categories/productivity.md` |
| railway | 12 | `categories/railway.md` |
| scientific | 139 | `categories/scientific.md` |
| security | 45 | `categories/security.md` |
| sentry | 6 | `categories/sentry.md` |
| sports | 1 | `categories/sports.md` |
| utilities | 11 | `categories/utilities.md` |
| video | 4 | `categories/video.md` |
| web-data | 6 | `categories/web-data.md` |
| web-development | 30 | `categories/web-development.md` |
| workflow-automation | 22 | `categories/workflow-automation.md` |

## Totals

- Template skills scanned: 874
- Ingested (new): 850
- Skipped (already in Cursor packs): 25

## Layout

```text
packs/domains/claude-templates/
  ENGAGE.md
  categories/     # per-category indexes
  skills/         # flat junctions into templates archive
  rules/
  agents/
```
