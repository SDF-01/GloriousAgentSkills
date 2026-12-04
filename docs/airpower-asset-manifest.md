# AIRPOWER asset manifest

Training references. Not a technical order. Not for live maintenance.

Interim Paper2D contract for Aura.ai. Section 06 of the master checklist remains the QA gate.

## Naming

| Prefix | Use |
| --- | --- |
| `ac_` | Aircraft |
| `eq_` | Ground equipment |
| `char_` | Personnel cycles |
| `veh_` | Vehicles |
| `ui_` | Markers and HUD |

Examples: `ac_f22_side_ref.png`, `eq_dash60_idle.png`, `char_egress_walk_left_f01.png`, `ui_marker_discrepancy_found.png`.

## Delivered interim references

| Checklist key | Source in ZIP | Status |
| --- | --- | --- |
| `ac_f22_side_ref` | `f-22.png` | Normalized to 1024×512 in `Game Assets/visuals/airpower/reference/` |
| `ac_f15ex_side_ref` | `f-15ex.png` | Normalized |
| `ac_c17_side_ref` | `c-17.png` | Normalized |
| `eq_dash60_idle` | `-60.png` | Normalized + copied to `public/airpower/eq/` |
| `eq_r11_idle` | `R-11.png` | Normalized |
| `eq_mj1_idle` | `Jammer.png` | Normalized |
| `eq_hydmule_idle` | `Hyd Mule.png` | Normalized |
| `eq_powercart_idle` | `Power Cart.png` | Normalized |
| `eq_nitrogen_idle` | `nitrogen.png` | Normalized |
| `eq_ladder_idle` | `ladder.png` | Normalized |
| `eq_toolbox_idle` | `tool chest.png` | Normalized |

## Missing for Aura v1 art milestones

- Full left/right/top-down/bank sets for all seven aircraft
- AWACS, C-130, UH-60 compliant hero sides
- 8-dir character cycles (idle/walk/inspect/tablet/tool/celebrate)
- Stands B-1/B-2/B-4, bobtail, K-loader, MAC crane
- Fighter vs heavy hangar layered backdrops
- UI marker set: unchecked / working / found / verified
- Hotspot collision polish beyond `public/airpower/hotspots/*.json`

External ChatGPT make-list (batched prompts + filenames): [airpower-chatgpt-make-list.md](./airpower-chatgpt-make-list.md)  
Bay slot status board: [airpower-bay-checklist.md](./airpower-bay-checklist.md)

## Phaser binding today

- Playable hangar sprites remain under `public/sprites/{id}.png` from `scripts/export-sprites.mjs`.
- Checklist refs are for Aura Paper2D import and art direction, not yet the Phaser hero textures.
- Zones export: `public/airpower/hotspots/{airframeId}.json`.
