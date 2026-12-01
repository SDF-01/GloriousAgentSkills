# `.antigravity-plugin/` — Google Antigravity live harness

Parallel to `.cursor/` and `.claude/`.

Antigravity (`agy`) discovers this manifest and the repo-root `skills/` folder (thin junctions into `packs/`).

| Path | Role |
|---|---|
| `plugin.json` | Antigravity plugin manifest for this harness |
| `../skills/` | Discoverable skill index (thin; not the full library) |
| `../.agents/skills/` | Cross-runtime skill alias |
| `../packs/runtimes/antigravity/` | Design notes / porting docs |

Full libraries stay under `packs/`. Start at `packs/domains/README.md`.
