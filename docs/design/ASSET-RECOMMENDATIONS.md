# AIRPOWER asset recommendations

Training-fiction asset pack after the full visual / feel sweep. Wire live modular pieces only. Do not ship style-reference full-screen HUD plates as overlays.

## Ship now (already on disk)

| Asset | Path | Status |
|---|---|---|
| Glass panel | `Game Assets/visuals/hangar-ui/ui-panel-glass.png` | Wired into Mackey debrief / actions footer |
| Fault panel | `Game Assets/visuals/hangar-ui/ui-panel-fault.png` | Wired into discrepancy footer |
| Speech plate | `Game Assets/visuals/hangar-ui/ui-speech-plate.png` | Wired into Expediter bubble |
| Hub icons | `ui-icon-inspect.png`, `ui-icon-troubleshoot.png`, `ui-icon-prepare.png` | Wired into NEXT ACTIONS hub tiles |
| Bank stills | `public/airpower/f15ex/flight/aircraft/attitudes/f15ex_bank_{left,right}_{30,45}.png` | Wired in `FlightScene.paintCraft` |
| AGE tool cart | `Game Assets/visuals/airpower/hangar/kadena/eq_tool_cart_small.png` | Wired at specialist station when texture loads |
| Expediter portrait | `char_expediter_martinez.png` | Keep as sole live portrait (prefer over style-ref bust) |

Synced live copies land under `public/hangar-ui/` and `public/airpower/` via `npm run sync:assets`.

## Do not wire as live overlays

Per `Game Assets/visuals/hangar-ui/README.md`:

- `hud-chrome-full.*`
- `hangar-hero-backdrop.*`
- Baked `hud-panel-*.jpg` / style boards that include a right-facing jet

Never `flipX` the ZZ hangar jet.

## Next art asks (priority)

### P0: port-side ZZ hangar jet

True left / port side art for the F-15EX hangar hero. Current gun-side / mirror risk is the top client visibility issue. Deliver a dedicated left-facing still; do not mirror.

Suggested path: `Game Assets/visuals/airpower/f15ex/side/f15ex_kadena_livery_port.png` (or replace the current side key after art review).

### P1: finding markers

Named in Aura / finding-marker contracts; SortieScene still strokes boxes:

- `ui_marker_discrepancy_unchecked.png`
- `ui_marker_discrepancy_found.png`
- `ui_marker_discrepancy_working.png`
- `ui_marker_discrepancy_verified.png`

Suggested home: `Game Assets/visuals/hangar-ui/` then sync.

### P1: combat / hangar one-shots

Beds exist (`hangar_01..03.mp3`, `sky_ace.mp3`). Flight and hangar still use WebAudio square beeps in `src/audio/sfx.ts`. Short samples that would out-feel UI polish:

- gun chirp / missile whoosh / flare pop / boom thud
- cart roll / confirm stamp / wrong-pick buzz

Suggested home: `Game Assets/audio/sfx/`.

### P2: header bar + status chip

`ui-header-bar.png` and `ui-status-chip.png` are synced. Optional next: thin header strip and readiness chip instead of procedural blocks only.

## Content densification (copy only)

Safe without inventing live MX:

- Zone clues for hydraulics, gear, inlet, HUD, control surfaces (`hangar-copy.zoneClue`)
- Shop roles on radio (`speakerFor`: AV, HYD, ENG, NDI, FUels, POL, QA)
- Equipment / task radio uses node labels and cleared replies
- Idle radio points at HELP glossary (PRD / symbol)

## Locks

- No live TO / checklist invention
- Keep `TRAINING ONLY. NOT FOR LIVE MAINTENANCE.` banners
- Do not LINEAR-filter F-15 attitude / damage stills
- Gate new motion on reduced-motion preferences
- Arcade combat stays guns / missiles / flares; no classified tactics
