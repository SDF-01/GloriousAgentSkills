# Gamedev skill ingest

## Layout

| Path | Role |
|---|---|
| `vendor/` | Cloned upstream skill packs (git depth 1) |
| `vendor/ado-authored/` | ADO gap skills (themes, sequencing, HUD, logic, Android/iOS, web arch) |
| `skills/` | Flat junction index for engage / sync into `.cursor/skills/gamedev/` |
| `scripts/ingest-gamedev-skills.ps1` | Re-junction net-new vendors into `skills/` |

## Vendors (2026-12)

| Vendor | Approx skills | Notes |
|---|---|---|
| MengTo-Skills | 217 | Web/Three.js heavy |
| Skyrant-gamedev-agent-skills | 77 | Multi-engine genres / feel / UI |
| cesartevisual / wolffe / Blockbench | ~61 | Three.js / models |
| Unity-Technologies-skills | 35 | Official Unity agent skills |
| kyh/vibedgames | 42 | game-ui, feel, Phaser, Capacitor iOS, storytelling |
| flxnsee/gamedev-toolkit | 18 | Godot/Unity/Unreal/Roblox/Blender hygiene |
| Yakoub-ai/phaser4-gamedev | 26 | Full Phaser pipeline |
| danicat game-dev-starter-kit + filtered skills | ~28 | Ebitengine, GDD, procedural audio/art |
| gamedev-skills-awesome | 3 unique | `game-docs`, `roblox-simulator-economy`, `unity-build-size` (rest ≡ Skyrant) |
| Xyloforge / ityes22 GDD | 3 | Asset pipeline, detail bar, GDD |
| ado-authored | 7 | Themes, sequencing, HUD panels, logic, Android/iOS, web arch |
| **baxatron/claude-game-design-suite** | **22** (incl. `gdd-author`) | Full design suite: pillars, GDD, balance, loops, narrative systems |
| **Muratovnik/gamedesign-skills** | **7** | Content / systems / information / participation / world narrative |
| **davidbirchall studio `plugins/game`** | **7** | Balance, idea, mechanic, level, progression, systems |
| **omer-metin (design allowlist)** | **17** | Board/card/combat/puzzle/RPG/weapon/narrative/UI design only |
| **fcsouza (design allowlist)** | **7** | Fundamentals, balance, economy, level, quest, progression |
| **miles990 (design allowlist)** | **4** | game-design, planner, deckbuilder, galgame |
| **ericrisco/rsc-harness (design)** | **3** | game-design, storytelling, level-design |
| **Scouten2/LevelDesignSkill** | **1** | Dedicated level-design |
| **edhahn game-designer** | **1** | Professional designer role |
| **saschb2b game-design** | **1** | Compact game-design |
| **rhino-ty/game-architect** | **1** | Architecture / systems brief |
| **Donchitos Game Studios (design allowlist)** | **18** | Studio GDD ops: review, balance-check, teams, vertical-slice |

Strict game-design wave filters large packs (omer ~460, Donchitos ~78) down to design-discipline folders only. Engine shipping and generic agent skills stay out of that allowlist.

## Refresh

```powershell
# Optional: git pull --depth 1 inside each vendor/* clone
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\ingest-gamedev-skills.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-cursor-live.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\doctor.ps1
```

`ingest-gamedev-skills.ps1` skips when a short name already junctions to the same source. Cross-vendor collisions still get prefixes (`mura-`, `studio-`, `omer-`, `cgds` only on collision, `scouten-`, `rsc-`, `fcs-`, `miles-`, `sasch-`, `studioz-` for Donchitos).

## Collisions intentionally prefixed

- `vg-game-feel`, `vg-level-design`, `vg-threejs`
- `flxn-game-feel`, `flxn-roblox-luau`, `flxn-unreal-cpp-gameplay`
- `danicat-*` when starter-kit already claimed the short name
- `mura-game-design`, `studio-game-design`, `omer-game-design`, `miles-game-design`, `rsc-game-design`, `sasch-game-design`
- `scouten-level-design`, `studio-level-design`, `omer-level-design`, `fcs-level-design`, `rsc-level-design`
