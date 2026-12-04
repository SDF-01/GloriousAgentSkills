# Paper2D bay blueprint (Master Asset Map)

Training art contract. Not a TO. Not live procedure.

Aura implements this as Unreal Paper2D flipbooks and layered actors. “Fully rigged” here means **state machines of flipbooks and overlays**, not bone skeletal meshes.

## Z-order (back to front)

| Z | Layer id | Description |
| --- | --- | --- |
| 0 | `env_sky_apron` | Sky + distant apron / tower peek through open doors |
| 1 | `env_hangar_shell` | `hangar-fighter` \| `hangar-heavy` \| `hangar-heli` |
| 2 | `env_far_gse` | Parked trucks, bottle racks, idle props (non-interactive) |
| 3 | `ac_fuselage` | Hero side ~1024×512, ground pivot on belly/gear contact |
| 4 | `ac_parts` | Canopy, gear doors, `panel_{zone}` overlays |
| 5 | `eq_active` | Active checklist GSE flipbook |
| 6 | `char_crew` | One or two crew actors (lanes A/B) |
| 7 | `ui_marker` | Finding marker flipbook |
| 8 | `ui_cabinet` | Non-diegetic tray / job card / scores |

Hangar kind from `hangarKindFor(category)` in `src/content/hangar-env.ts`.

## Aircraft part overlays

| Part id | Default | Opens when |
| --- | --- | --- |
| `canopy` | closed | Zone `cockpit` confirmed or cockpit-sited task active |
| `panel_nose` | closed | Zone `nose` task / equipment at nose |
| `panel_engine` | closed | Zone `engine` |
| `panel_wing` | closed | Zone `wing` |
| `panel_gear` | closed | Zone `gear` |
| `panel_tail` | closed | Zone `tail` |
| `panel_bay` | closed | Zone `bay` |
| `panel_fuselage` | closed | Zone `fuselage` |
| `panel_station` | closed | Zone `station` |
| `gear_door` | as art requires | Zone `gear` servicing cue |

States: `closed` | `opening` | `open` | `closing`. Prefer short flipbooks (4–8 frames) then hold `open`.

False-affordance rule: overlays are **feedback only**. Hotspots stay on zone collision from `public/airpower/hotspots/{airframeId}.json`.

## Crew flipbook states

| State | Use |
| --- | --- |
| `idle` | Home mark near floor left |
| `walk` | Move toward zone or desk site |
| `inspect` | Access / NDI / structures families |
| `tablet` | Log, dispatch, troubleshoot, ops, account |
| `tool` | Deliver assist / tool-present pose |
| `celebrate` | Job cleared |
| `depart` | Exit after node if next actor needs space |

Map from `presentationFor` actions in `src/game/task-presentation.ts` (`log`, `dispatch`, `deliver`, `access`, `inspect`, `repair`, `troubleshoot`, `test`, `account`, `ops`, `clear`).

Sites: `aircraft` walks to hotspot; `desk` / `workshop` / `stores` play at off-jet marks (do not invent live shop interiors in v1; use silhouette marks).

## GSE flipbook states

| State | Use |
| --- | --- |
| `offscreen` | Default |
| `arrive` | Equipment node starts / completes |
| `idle_connected` | Hold while specialty works |
| `work` | Short loop during equipment presentation |
| `depart` | Optional after node if bay densifies |

Resolve art via `equipmentFromLabel` / `EQUIPMENT` checklist keys (`eq_dash60_idle`, `eq_r11_idle`, …).

## Finding markers

Keys (already exported): `ui_marker_discrepancy_unchecked|working|found|verified` (`src/game/finding-markers.ts`).

Progression: unchecked → found (zone known) → working (task busy) → verified (cleared).

## Pivots and scale

- Aircraft: bottom ground contact of silhouette
- GSE: bottom-center
- Crew: feet bottom-center; flipX for facing
- Marker: center on hotspot

Hero target ~1024×512. Equipment multiples of 64. See [../aura-handoff/art-contract.md](../aura-handoff/art-contract.md).

## Naming

Prefixes: `ac_`, `eq_`, `char_`, `veh_`, `ui_`, `env_`. Full map: [../airpower-asset-manifest.md](../airpower-asset-manifest.md).
