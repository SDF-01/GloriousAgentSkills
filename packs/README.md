# Packs

This is the **library**. Cursor does not load these automatically unless copied into a repo's `.cursor/`.

## Two layers

| Layer | Path | Meaning |
|---|---|---|
| Platform | `canonical/` | Shared engineering standards (skills, rules, agents) |
| Domains | `domains/` | Specialized libraries (gamedev, ui-ux, superpowers, aws) |
| Provenance | `harvested/` | Per-project copies (do not bulk-install) |

## Live vs library

| Location | Role |
|---|---|
| `.cursor/` at repo root | **Live Cursor surface** for *this* repo (full junction mirror of packs) |
| `packs/` | **Library** source of truth; edit here, then re-run sync |

Refresh live Cursor visibility after pack changes (categorized layout):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
```

See `packs/CATEGORIES.md` for the category map (`gamedev/`, `cad/solidcraft|solidworks|fusion/`, `aws/`, …).

## Domains (ingested plugins)

See `domains/README.md`. Each domain has:

- `ENGAGE.md` — when to use it + skill index
- `skills/` — flat skill names (junctions into `vendor/`)
- `rules/` — thin domain routers
- `agents/` — specialist agents

## Install into an app

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\project" -Profile standard
```

Profiles: `minimal` | `standard` | `frontend` | `fullstack` | `gamedev` | `aws`
