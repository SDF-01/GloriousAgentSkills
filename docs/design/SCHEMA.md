# AIRPOWER design schema

Living content contract for the Phaser MVP and the later Unity port. Keep this file short. Code is authoritative when they disagree: `src/content/sorties/build.ts`, `src/rules/types.ts`.

## Product pillars

1. Training fiction only. Never invent live repair, wiring, torque, coating, or weapon-loading steps.
2. Cabinet identity. Pixel hangar and flight stay inside 1194x834 / 480x270 playfield. No React dashboard chrome.
3. Learning-v1 scoring. Support 1000, primary 5000, completion 10000 once. Free retries. Flight never changes maint points.
4. Expediter hub. No MOC entity. Support requests go through the Flightline Expediter.
5. Nose-left ZZ authenticity. Never `flipX` F-15EX ZZ / AF markings. Left and right sides are not mirrors.

## Content layers

| Layer | Owns | Path |
| --- | --- | --- |
| JobSpec (authoring) | Title, symbol, lines, finding, findingDecoy, checks, zone, tasks, equipment, pool, discoverySource | `src/content/sorties/*.ts` |
| Sortie (runtime) | Expanded DAG nodes, four reading questions, SME flag, sources | `src/rules/types.ts` via `maintenanceJob()` |
| Rules | Board, calls, scoring | `src/rules/*` (Phaser-free) |
| Scenes | Presentation only | `src/game/scenes/*` |
| Assets | Canonical art/audio | `Game Assets/` → sync → `public/` |

## Job fields (authoring)

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | Stable job id (`f15ex-generator`) |
| `airframeId` | yes | Catalog airframe |
| `title` | yes | Short tray / picker title |
| `symbol` | yes | `RED X` \| `RED DASH` \| `RED DIAGONAL` |
| `lines` | yes | Writeup lines (each ≤ 33 chars after build) |
| `finding` | yes | Correct reading-check finding (spell systems out) |
| `findingDecoy` | hand jobs | Wrong finding that still reads as a finding |
| `checks` | yes | 2–3 checks; one correct |
| `correctCheckId` | yes | Must match a check id |
| `zone` | yes for hand | Authored zone beats keyword guess |
| `objective` | yes | Learning objective / coach |
| `tasks` | yes | Specialty steps |
| `equipment` / `equipmentAfter` | optional | AGE gate |
| `pool` | optional | `hand` \| `generated` \| `opener` \| `er-followup` |
| `discoverySource` | optional | `PILOT REPORTED` \| `GROUND FIND` \| `SCHEDULED MAINTENANCE` \| `PRO SUPER` |
| `validationStatus` | optional | Always `pending` until a named SME record exists |

## Discovery sources (FAULT chrome)

Use these labels only:

- `PILOT REPORTED`
- `GROUND FIND`
- `SCHEDULED MAINTENANCE`
- `PRO SUPER` (walkaround / ER gate)

## Player loop (Mackey F-15EX)

1. Kadena → F-15EX only playable (`isAirframePlayable`)
2. Teaser flight → recover debrief → hangar generator opener
3. Reading check (symbol meaning, then finding) → inspect → Expediter / AGE / specialty
4. Pro Super canopy ER → launch (chalk-free) → raid
5. Random hangar job from **hand pool** (not generated stamps)

## Asset contract

| Key | File | Rule |
| --- | --- | --- |
| `f15ex-side-zz` | `Game Assets/visuals/airpower/f15ex/side/f15ex_side_zz.png` | Port (left) anatomy. No starboard gun blister. Never flipX. |
| Hangar / bay | `.../bay`, `.../hangar` | Sync via `npm run sync:assets` |
| Audio | `Game Assets/audio/` | loading / hangar / sky_ace |

## SME gate

Every job keeps `smeReview: "required"`. `validationStatus` stays `pending` until `docs/aura-handoff/sme-review.csv` records a named reviewer. Do not claim official validation in UI copy.

## Related

- One-page GDD: [GDD.md](GDD.md)
- Onboard pack: `0. Start here/agent-onboard.json`
- Product locks: `docs/airpower-product-locks.md`
- Ops: `docs/operations.md`
