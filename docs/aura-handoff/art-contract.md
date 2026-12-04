# Art and hotspot contract (Paper2D)

Training references. Checklist Section 06 is the QA gate.

## Naming

Prefixes: `ac_`, `eq_`, `char_`, `veh_`, `ui_`. Full map: [airpower-asset-manifest.md](../airpower-asset-manifest.md).

## Canvas targets (Section 06)

| Asset | Target |
| --- | --- |
| Aircraft hero side | ~1024×512 transparent PNG |
| Equipment | Multiples of 64 |
| Markers | 64×64 family |
| Characters | 8-dir cycles when delivered |

## Delivered interim refs

Normalized under `Game Assets/visuals/airpower/reference/` and `public/airpower/eq/`.

Priority: F-22 / F-15EX / C-17 sides → GSE set (`eq_r11`, `eq_dash60`, jammer, hyd mule, power cart, nitrogen, ladder, tool chest) → AWACS / C-130 / UH-60 placeholders until compliant art arrives.

## Hotspots

Per-aircraft JSON: `public/airpower/hotspots/{airframeId}.json`.

Stable zone ids: `nose`, `cockpit`, `engine`, `wing`, `gear`, `tail`, `bay`, `fuselage`, `station`.

Aura binds Paper2D collision to these ids. Do not invent parallel zone vocabularies.

## Finding markers

| State | Key |
| --- | --- |
| unchecked | `ui_marker_discrepancy_unchecked` |
| working | `ui_marker_discrepancy_working` |
| found | `ui_marker_discrepancy_found` |
| verified | `ui_marker_discrepancy_verified` |

## Pivots

- Aircraft: ground-contact along bottom edge of side silhouette
- Equipment: bottom-center contact with hangar floor
- Characters: feet at bottom-center; flip for facing

## QA gate before ship

- Transparent PNG, no baked hangar background
- Checklist file name matches manifest
- Hotspot JSON validates against zone enum
- No classified markings, real unit PII, or live procedure callouts in sprites
