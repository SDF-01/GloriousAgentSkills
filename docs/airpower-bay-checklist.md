# AIRPOWER bay asset checklist

Training fiction. Tracks golden F-22 pack + the other six picker MDS against the layered bay template.

Status: `ready` | `placeholder` | `missing` | `skip-reuse`

Art commissioning brief (ChatGPT prompts): [airpower-chatgpt-make-list.md](./airpower-chatgpt-make-list.md)

## Shared layers

| Slot | Path / key | Status | Notes |
| --- | --- | --- | --- |
| Sky / apron | `bay/_shared/env_sky_apron.png` or per-pack | missing | Batch 1 #1 |
| Hangar shell fighter | `env_hangar_shell_fighter.png` | missing | Batch 1 #2 |
| Hangar shell heavy | `env_hangar_shell_heavy.png` | missing | Batch 4 |
| Hangar shell heli | `env_hangar_shell_heli.png` | missing | Batch 4 |
| Far GSE | `env_far_gse.png` | missing | Batch 1 #11 |
| Markers ×4 | `ui/ui_marker_discrepancy_*.png` | missing | Batch 3; code can vector until ready |
| Crew poses | `char_crew_*.png` | missing | Batch 3; sortie sheets temporary |

## Shared GSE (`public/airpower/eq/`)

| Key | Idle | Arrive | Work |
| --- | --- | --- | --- |
| `eq_dash60` | ready | missing | missing |
| `eq_r11` | ready | missing | missing |
| `eq_mj1` | ready | missing | missing |
| `eq_hydmule` | ready | missing | missing |
| `eq_powercart` | ready | missing | missing |
| `eq_nitrogen` | ready | missing | missing |
| `eq_ladder` | ready | skip-reuse | missing |
| `eq_toolbox` | ready | skip-reuse | missing |
| `eq_b4` | missing (448×256 chart) | skip-reuse | skip-reuse |
| `eq_b1` / `eq_b2` / `eq_c1` | missing | skip-reuse | skip-reuse |
| `eq_aircart` | missing | skip-reuse | skip-reuse |
| `eq_axlejack` / `eq_supplycart` | missing | skip-reuse | skip-reuse |
| `veh_bobtail` / `veh_panelvan` | missing | skip-reuse | skip-reuse |

## Per-MDS bay pack

Slots: `ac_fuselage`, `ac_canopy_open`, `ac_panel_{nose,engine,wing,gear,tail,fuselage}_open`

| MDS | Folder | Fuselage | Panels | Shell kind | Hotspots JSON |
| --- | --- | --- | --- | --- | --- |
| F-22A | `bay/f22a/` | placeholder (side ref exists) | missing | fighter | ready (`hotspots/f22a.json`) |
| F-15EX | `bay/f15ex/` | placeholder (side ref exists) | missing | fighter | ready |
| C-17A | `bay/c17a/` | placeholder (side ref exists) | missing | heavy | ready |
| AWACS | `bay/awacs/` | missing | missing | heavy | ready |
| KC-135R | `bay/kc135r/` | missing | missing | heavy | ready |
| C-130J | `bay/c130j/` | missing | missing | heavy | ready |
| UH-60 | `bay/uh60/` | missing | missing | heli | ready |

## Ship order

1. F-22 fuselage polish + fighter shell + sky (golden bay playable look)  
2. Marker set + missing stands / air cart  
3. F-22 panel overlays  
4. Crew key poses  
5. Other six fuselages + heavy/heli shells  
6. GSE arrive/work frames  

## Code fallback

Until a bay pack fuselage exists, Phaser keeps `public/sprites/{id}.png`. GSE falls back to generic strips when `eq_*` PNG missing. Markers may stay vector.
