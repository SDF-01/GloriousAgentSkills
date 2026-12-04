# Hangar visualization audit: cabinet today vs Master Asset Map

Training references. Not a TO.

## Current Phaser bay (playable)

Scene: `src/game/scenes/SortieScene.ts` (cabinet ~480×270).

| Layer | What ships today | Gap vs Master Asset Map |
| --- | --- | --- |
| Backdrop | One hangar filmstrip (`hangar-1`…`5`), tint by fighter/heavy/heli | No layered shell; no sky/apron depth; no flags/crane detail as separate art |
| Aircraft | Single `Image` from `public/sprites/{id}.png` | No canopy/panel overlays; no open-state swaps |
| GSE | Three generic strips (`gear-b4`, `gear-b2`, `gear-crane`) | Checklist `eq_*` PNGs exist under `public/airpower/eq/` but are not runtime-bound |
| Crew | One sprite, short loops (idle/walk/inspect/tablet/celebrate) | No 8-dir; no multi-crew lanes; no arrive/depart paths |
| Markers | Vector rect/circle + text label | No `ui_marker_discrepancy_*` sprites |
| Hotspots | Numbered lamps from `public/sprites/zones.json` | Aura JSON under `public/airpower/hotspots/` not wired in Phaser |
| HUD | Tray, job card, points, hints | Dense chrome competes with pictorial bay |

`public/airpower/` is the **Aura contract staging area**, not the Phaser loader path.

## Master Asset Map target (reference image)

Observed composition goals (Paper2D, not 3D):

- Side-view fighter in bay with **open canopy** and **open panels**
- Multiple maintainers at cockpit, mid-body, and stores cart
- Named GSE / vehicles staged left and right
- Hangar depth: doors open to apron, warm sky, tower peek
- Industrial shell: lights, crane, flags
- Branding chrome outside the diegetic bay (AIRPOWER title bar)

This is a **layered 2D stage**, not a single poster sprite.

## Cognitive load

| Mode | Load profile | Recommendation |
| --- | --- | --- |
| Practice intro | High learning, low visual need | Simple bay: fuselage + one crew + marker |
| Early scored job | Medium | Add GSE when equipment node fires |
| Red X with parallel shops | High | Two crew lanes; dim inactive far props |
| Post-clear celebrate | Relief | Hold last frame; do not spawn new clutter before AAR |

Cabinet HUD teaches *who*. Pictorial bay should teach *where and that work happened*. Overloading both at once fails new Airmen (see journey friction #1).

## Readability checklist for Aura art

- Transparent heroes; no baked hangar in aircraft PNG
- Ground contact pivots on fuselage and GSE bottoms
- Zone hotspots remain the only primary click targets on the jet
- Open panel overlays align to the same zone ids: `nose`, `cockpit`, `engine`, `wing`, `gear`, `tail`, `bay`, `fuselage`, `station`
- Contrast for markers against grey airframes (sodium / green already in theme)

## Asset readiness

See [../airpower-asset-manifest.md](../airpower-asset-manifest.md).

Delivered interim: F-22 / F-15EX / C-17 side refs; Dash-60, R-11, MJ-1, hyd mule, power cart, nitrogen, ladder, toolbox.

Missing for map parity: AWACS/C-130/UH-60 compliant heroes; 8-dir chars; stands B-1/B-2/B-4 family; layered hangar shells; marker sprite set; panel/canopy overlay packs per MDS.
