# plugins-mirror (moved)

Plugin trees were ingested into domain packs on 2026-11-30.

| Former path | New home |
|---|---|
| `plugins-mirror/gamedev/` | `packs/domains/gamedev/vendor/` (+ flat `skills/` index) |
| `plugins-mirror/ui-ux/` | `packs/domains/ui-ux/vendor/` |
| `plugins-mirror/superpowers/` | `packs/domains/superpowers/vendor/` |
| `plugins-mirror/user-skills/` | `packs/domains/user-skills/vendor/` (AWS extras in `packs/domains/aws/`) |

Start at `packs/domains/README.md` and the matching `ENGAGE.md`.

Re-run ingest if needed:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\ingest-plugins-to-domains.ps1
```
