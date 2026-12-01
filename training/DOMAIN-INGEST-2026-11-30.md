# Domain ingest (2026-11-30)

## What changed

Plugin mirrors were ingested into `packs/domains/` so agents engage through one library model:

| Source | Destination |
|---|---|
| `plugins-mirror/gamedev` | `packs/domains/gamedev/vendor` + flat `skills/` (355 junctions) |
| `plugins-mirror/ui-ux` | `packs/domains/ui-ux/` |
| `plugins-mirror/superpowers` | `packs/domains/superpowers/` |
| `plugins-mirror/user-skills` | vendor kept; AWS extras indexed under `packs/domains/aws/` |

Each domain has `ENGAGE.md`, thin `rules/`, and specialist `agents/`.

Live harness copies domain rules/agents into `.cursor/rules/domains/` and `.cursor/agents/`.

Installer profiles added: `gamedev`, `aws`.

## Efficiency rule

Never load an entire domain vendor tree into context. Open `ENGAGE.md`, then only the matching skill folders.
