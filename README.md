# GloriousAgentSkills by SDF-01

Curated agent skills and rules for software engineering: platform hygiene, UI/UX, superpowers workflows, gamedev, AWS, and a large Claude templates catalog.

**Public distribution:** 1602 skills across six categories (see `packs/CATEGORIES.md` and `docs/GloriousAgentSkills-Engineer-Report.pdf`).

## What is included

| Category | Skills | Source |
|---|---:|---|
| Platform | 93 | `packs/canonical/` |
| AWS | 26 | `packs/domains/aws/` |
| Superpowers | 15 | `packs/domains/superpowers/` |
| UI/UX | 40 | `packs/domains/ui-ux/` |
| Gamedev | 578 | `packs/domains/gamedev/` (vendor tree excluded) |
| Claude templates | 850 | `packs/domains/claude-templates/` |

## What is excluded

Harvester per-project packs, CAD/SolidWorks/Fusion runners, training simulators tied to personal content, and any host-specific or office-automation tooling.

## Quick start

1. Clone this repository.
2. Build the live Cursor mirror (optional but recommended for local browsing):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1 -SkipHarvested
```

3. Equip an application repo:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\app" -Profile standard
```

4. In Cursor, open the app repo. Use `/equip` docs in `.cursor/commands/equip.md` for profile choices.

## Engineer report

- HTML: `docs/GloriousAgentSkills-Engineer-Report.html`
- PDF: `docs/GloriousAgentSkills-Engineer-Report.pdf`

Regenerate:

```powershell
python .\scripts\build-glorious-report.py --out-dir .\docs
```

## License

MIT. See `LICENSE`.