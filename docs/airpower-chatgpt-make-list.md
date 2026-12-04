# ChatGPT external asset make-list (F-22 golden bay)

Training fiction only. Not a TO. Not live maintenance procedure art.

Use this when commissioning sprites outside the repo (ChatGPT image gen, Midjourney, Aseprite, etc.). Drop finished PNGs into the paths below. Keep transparent backgrounds unless noted.

Canvas sizes follow the AIRPOWER Asset Production Chart (64px base unit). Characters target 256×320; portraits 256×256; F-22 side 1024×512; R-11 512×256; markers 64×64. OCP clothing, no hats, no collar/epaulet insignia.

## Style lock (paste into every prompt)

```text
Style: rich late-1990s arcade illustrated hangar art (not crude blocky pixels), readable at
480x270 game scale, soft daylight, no photoreal clutter, no logos, no unit patches, no real
tail numbers, no classified markings, no text callouts, no watermarks. Transparent PNG where
requested. Ground contact along the bottom edge of the silhouette. Foot anchors stay stable;
do not stretch limbs to fake walking.
```

## Already in repo (do not remake)

| File | Path | Notes |
| --- | --- | --- |
| F-22 side ref | `Game Assets/visuals/airpower/reference/ac_f22_side_ref.png` | Seed for `bay/f22a/ac_fuselage.png` (cutout polish optional) |
| F-15EX / C-17 sides | `Game Assets/visuals/airpower/reference/ac_*_side_ref.png` | Later MDS packs |
| GSE idle set | `public/airpower/eq/eq_*_idle.png` | dash60, r11, mj1, hydmule, powercart, nitrogen, ladder, toolbox |
| Hotspots | `public/airpower/hotspots/*.json` | Collision only; not art |

## Batch 0: drop files where they go

```text
public/airpower/bay/f22a/
public/airpower/bay/_template/   (copy of empty slot names)
public/airpower/eq/              (shared GSE)
public/airpower/ui/              (markers)
```

---

## Batch 1: F-22 golden bay (make first)

Commission these before the other six MDS. One face, full layered bay.

| # | Filename | Size | Priority | Prompt seed |
| --- | --- | --- | --- | --- |
| 1 | `env_sky_apron.png` | 1024×512 | P0 | Open hangar door view: blue sky, distant concrete apron, soft clouds, tiny tower silhouette. Flat parallax backdrop. Opaque OK. |
| 2 | `env_hangar_shell_fighter.png` | 1024×512 | P0 | Fighter hangar interior shell: corrugated walls, open bay doors framing sky, floor strip at bottom, empty center for aircraft. Transparent center cutout for sky layer. No aircraft. |
| 3 | `ac_fuselage.png` | 1024×512 | P0 | F-22A left side silhouette, parked gear down, clean gray, transparent BG. Optional polish of existing ref; do not invent weapons load. |
| 4 | `ac_canopy_open.png` | 1024×512 | P1 | Same F-22 pose/scale as fuselage; only canopy open overlay (or full body with canopy up). Transparent BG. Align to fuselage pivot. |
| 5 | `ac_panel_nose_open.png` | 1024×512 | P1 | Same pose; nose access panel open (feedback only, no labels). |
| 6 | `ac_panel_engine_open.png` | 1024×512 | P1 | Same pose; engine/inlet access open. |
| 7 | `ac_panel_wing_open.png` | 1024×512 | P1 | Same pose; wing panel open. |
| 8 | `ac_panel_gear_open.png` | 1024×512 | P1 | Same pose; gear door / gear-bay cue open. |
| 9 | `ac_panel_tail_open.png` | 1024×512 | P1 | Same pose; tail/empennage panel open. |
| 10 | `ac_panel_fuselage_open.png` | 1024×512 | P2 | Same pose; mid-fuselage panel open. |
| 11 | `env_far_gse.png` | 1024×512 | P2 | Distant non-interactive props: bottle rack, parked cart silhouettes along hangar wall. Transparent BG. Sit behind hero jet. |

**Drop path for Batch 1:** `public/airpower/bay/f22a/`

### Copy-paste master prompt (Batch 1 aircraft)

```text
Create a transparent PNG game sprite, 1024x512.
Subject: F-22A Raptor, left side view, parked on gear, maintenance hangar training art.
[INSERT: fuselage closed | canopy open | nose panel open | engine panel open | wing panel open | gear panel open | tail panel open | fuselage panel open]
Constraints: no weapons, no unit markings, no text, no hangar background, ground contact on bottom edge,
match the same pose and scale across all panel variants so they layer as overlays.
Style: clean readable side-view hangar game art for a 480x270 pixel game.
```

### Copy-paste master prompt (Batch 1 environment)

```text
Create a 1024x512 hangar game backdrop layer.
[INSERT: sky+apron through open doors | fighter hangar shell with transparent center | far GSE props only]
No aircraft. No text. No logos. Soft daylight. Readable at small game scale.
```

---

## Batch 2: shared GSE gaps (all MDS use these)

Idle frames already exist for most carts. Make the **missing** checklist keys and optional motion frames.

| # | Filename | Size | Status | Prompt seed |
| --- | --- | --- | --- | --- |
| 12 | `eq_b4_idle.png` | 448×256 | Missing | B-4 maintenance stand, side view, empty platform, transparent BG |
| 13 | `eq_b1_idle.png` | 320×192 | Missing | B-1 maintenance stand, side view |
| 14 | `eq_b2_idle.png` | 384×256 | Missing | B-2 maintenance stand, side view |
| 15 | `eq_c1_idle.png` | 256×192 | Missing | C-1 stand, side view |
| 16 | `eq_aircart_idle.png` | 256×192 | Missing | Aircraft start air cart, wheeled, side view |
| 17 | `eq_axlejack_idle.png` | 128×128 | Missing | Axle jack |
| 18 | `eq_supplycart_idle.png` | 192×128 | Missing | Simple low Supply parts cart (not a toolbox) |
| 19 | `eq_dash60_arrive.png` | 256×192 | Optional | Dash-60 rolling into bay |
| 20 | `eq_dash60_work.png` | 256×192 | Optional | Dash-60 connected / running cue (no text) |
| 21 | `eq_r11_arrive.png` | 512×256 | Optional | R-11 refueler arrive pose |
| 22 | `eq_r11_work.png` | 512×256 | Optional | R-11 work pose (hose stowed fiction only) |
| 23 | `eq_hydmule_work.png` | 256×192 | Optional | Hydraulic mule work pose |
| 24 | `eq_nitrogen_work.png` | 192×192 | Optional | Nitrogen cart work pose |
| 25 | `eq_powercart_work.png` | 256×192 | Optional | Power cart work pose |
| 26 | `eq_mj1_work.png` | 256×192 | Optional | MJ-1 jammer work pose (lift fiction only) |
| 27 | `eq_ladder_work.png` | 128×256 | Optional | Ladder placed against aircraft |
| 28 | `eq_toolbox_work.png` | 192×128 | Optional | Rolling tool chest open drawer (no tool labels) |
| 29 | `veh_bobtail_idle.png` | 320×192 | Optional | Olive bobtail truck |
| 30 | `veh_panelvan_idle.png` | 320×192 | Optional | Supply panel van |

**Drop path:** `public/airpower/eq/`

Idle set already delivered (skip unless you want cleaner cutouts):  
`eq_dash60_idle`, `eq_r11_idle`, `eq_mj1_idle`, `eq_hydmule_idle`, `eq_powercart_idle`, `eq_nitrogen_idle`, `eq_ladder_idle`, `eq_toolbox_idle`.

---

## Batch 3: UI markers + crew (bay readability)

| # | Filename | Size | Priority | Prompt seed |
| --- | --- | --- | --- | --- |
| 31 | `ui_marker_discrepancy_unchecked.png` | 64×64 | P0 | Small circular marker, muted outline, empty center |
| 32 | `ui_marker_discrepancy_found.png` | 64×64 | P0 | Same family, amber/attention fill |
| 33 | `ui_marker_discrepancy_working.png` | 64×64 | P0 | Same family, busy/progress cue |
| 34 | `ui_marker_discrepancy_verified.png` | 64×64 | P0 | Same family, green cleared cue |
| 35 | `char_crew_idle.png` | 256×320 | P1 | Maintainer OCP, no hat, standing idle, feet on bottom edge |
| 36 | `char_crew_walk_left_f01.png` … `f08.png` | 256×320 | P1 | Real 8-frame two-step walk left (do not stretch limbs) |
| 37 | `char_crew_inspect.png` | 256×320 | P1 | Inspect / access pose toward aircraft (5f later) |
| 38 | `char_crew_tablet.png` | 256×320 | P1 | Tablet / forms pose |
| 39 | `char_crew_tool.png` | 256×320 | P2 | Tool-present assist pose |
| 40 | `char_crew_celebrate.png` | 256×320 | P2 | Job cleared pose |

**Drop paths:** markers → `public/airpower/ui/`; crew → `public/airpower/bay/_shared/` (or `public/airpower/char/` if you prefer a flat folder).

---

## Batch 4: other six MDS (same template as F-22)

Do **not** start these until Batch 1 feels right. Each MDS needs the same slot names under `public/airpower/bay/{id}/`.

| MDS | Folder | Hero note |
| --- | --- | --- |
| F-15EX | `f15ex/` | Can seed fuselage from `ac_f15ex_side_ref.png` |
| C-17A | `c17a/` | Can seed from `ac_c17_side_ref.png`; use **heavy** hangar shell |
| AWACS | `awacs/` | Need new hero side (E-3 training face); heavy shell |
| KC-135R | `kc135r/` | Need new hero side; heavy shell |
| C-130J | `c130j/` | Need new hero side; heavy shell |
| UH-60 | `uh60/` | Need new hero side; **heli** hangar shell |

Per MDS minimum ship set:

1. `ac_fuselage.png` (1024×512)
2. Reuse shared `env_sky_apron.png`
3. Shell: fighter / heavy / heli variant
4. Optional: same panel overlay set as F-22 when that zone appears in jobs

Also commission once:

| Filename | Size | Use |
| --- | --- | --- |
| `env_hangar_shell_heavy.png` | 1024×512 | Cargo / tanker / AWACS bays |
| `env_hangar_shell_heli.png` | 1024×512 | UH-60 bay |

### Copy-paste hero prompt (other MDS)

```text
Create a transparent PNG game sprite, 1024x512.
Subject: [F-15EX | C-17A | E-3 AWACS | KC-135R | C-130J | UH-60], left side view,
parked, maintenance hangar training art. No weapons load emphasis, no unit markings,
no text, no hangar background, ground contact on bottom edge.
Style: clean readable side-view hangar game art for a 480x270 pixel game.
```

---

## What to send back for each file

1. Exact filename from this list  
2. PNG (transparent unless sky/shell says opaque)  
3. Confirm size matches the table (or nearest power-of-two multiple of 64 for GSE)  
4. One-line note if pose differs from F-22 fuselage (panel overlays must align)

## Acceptance (quick)

- [ ] Filename matches this list  
- [ ] No text, logos, real tails, classified markings  
- [ ] Aircraft/GSE/crew: transparent background  
- [ ] Bottom edge is the ground contact  
- [ ] Panel overlays align to the closed fuselage  
- [ ] Looks readable when shrunk into a 480×270 hangar band  

## Tracking

Status board for slots: [airpower-bay-checklist.md](./airpower-bay-checklist.md)  
Naming + QA: [airpower-asset-manifest.md](./airpower-asset-manifest.md), [aura-handoff/art-contract.md](./aura-handoff/art-contract.md)
