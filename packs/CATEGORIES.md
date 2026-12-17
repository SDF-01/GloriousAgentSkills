# GloriousAgentSkills categories (public)

Source of truth: `packs/`. After clone, generate the live Cursor skill tree
(**include specialties**; do not pass `-SkipHarvested`):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
```

| Category | Role |
|---|---|
| `platform/` | Canonical engineering standards |
| `aws/` | AWS domain |
| `superpowers/` | Planning / TDD / debug workflows |
| `ui-ux/` | UI/UX domain (vendor binaries omitted; skills materialized) |
| `gamedev/` | Gamedev domain (vendor binaries omitted; skills materialized) |
| `coding/` | Language optimization, coding loop, speed, stdlib-first, plus `/gas-code-*` performance engineering and research-grade sub-packs |
| `robotics/` | Adafruit, Arduino, Raspberry Pi, generalized robotics |
| `algorithms/` | Algorithm selection, pathfinding, DP, estimation, concurrency |
| `computer-vision/` | OpenCV, detection, training, and an in-house vision foundation loop |
| `design/` | `/gas-design-*` frontend and design theory: React, shadcn, Tailwind, visual, Apple HIG, interaction, 3D web, art, architecture, human-centered, design systems |
| `engineering/` | `/gas-eng-*` engineer developmental skills, always on: prompt refiner and prompt support, de-slop for every form factor |
| `claude-templates/` | Specialist catalog (usable from Cursor) |
| `cad/` | SolidCraft + SolidWorks + Fusion methodology (from specialty harvested) |
| `electronics/` | Fritzing breadboard harness |
| `reverse-engineering/` | Reverse Engineer Anything workflow |

Also shipped: `packs/runtimes/`, `packs/harvested/` (specialty only), all IDE live roots, `scripts/`, `training/`, `reference/`, `plugins-mirror/`.

Excluded on purpose: personal app packs (AFOQT, Plane Seat, Bill Tracker, ATAK, PACAF, etc.), machine-local `mcp/` allowlists and CAD runners / MCP host paths, `.cursor/rules/projects`, Engawa/Habblaud, domain `vendor/` trees, secrets.
