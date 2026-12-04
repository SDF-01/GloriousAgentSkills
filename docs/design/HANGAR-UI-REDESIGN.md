# Hangar UI / UX / GUI Redesign

**Scope:** Mackey F-15EX hangar debrief hub + recover / after-action chrome.  
**Date:** 2026-12-01  
**Status:** Phase A in code (wire diegetic painters). Phase B = new metal sprites.

Training fiction only. No live TO / TTP. No ZZ `flipX`. F-15EX only.

---

## 1. Verdict (game design review)

The hangar **stage** (bay art, jet, ambient cast) reads as a maintenance shop. The **chrome** still read as a cyberglass web dashboard: cyan `glassPanel` cards, RPG speech bubbles, three floating footer rectangles, and chip boxes on the header.

Asset and painter work already exists in `hangar-chrome.ts` and was orphaned. Docs claimed consumers were wired; live code still imported `GLASS` / `glassPanel` from `hud-kit.ts`. That gap is the redesign target.

| Surface | Was | Target |
| --- | --- | --- |
| Header | Neon navy slab + glass chip strip | Engraved metal tape + instrument wells |
| Radio / speech | Glass portrait + gold-edged bubble | Physical radio faceplate (grill, LED, LCD trough) |
| Footer | Three glass cards | One bay console rail with channel wells |
| Choice tiles | Cyan glow glass buttons | Recessed arcade keys (brass select lamp) |
| Recover screen | Twin glass DEBRIEF + BAY cards | CRT log strip + full-bleed bay + one console |
| Selection language | Cyan stroke + glow | Recessed invert + brass edge lamp |
| Accent | Neon cyan | Warm brass / aluminum |

---

## 2. Design principles (HUD / panels / frames)

1. **Materials over chrome.** Aluminum, gunmetal, brass, paper, phosphor. No neon stroke pairs.
2. **One console, not a card wall.** Footer is stamped furniture under the jet, with groove channels.
3. **Radio is gear.** Faceplate docks under the header rail; never a floating chat bubble over the airframe.
4. **Hierarchy by weight.** Paper Form 781 > metal console > CRT strip > soft wash. Glow is forbidden as hierarchy.
5. **Jet owns the middle.** UI docks to edges; hangar art stays full-bleed.
6. **Selection is physical.** Key sinks in; lamp lights. No bloom rectangle.
7. **Sniff test.** Crop UI only. If it still looks like a SaaS card stack, reject.
8. **Touch first.** Keep `bay-panel.ts` hitboxes; painters dress geometry, they do not shrink targets.

Reference docs: `docs/overhaul/UI_DIEGETIC_HANGAR.md`, `docs/overhaul/UI_KILL_WEB_CARDS.md`.

---

## 3. Layout contracts

### Hub (`hangar-debrief-hud.ts`)

```
[ instrument tape header: wing + MDS | CYCLE | SORTIES | READINESS bar ]
[ live hangar art ]
[ radio plate docked top-right under tape ]
[ bay console rail: DEBRIEF well | FAULT well | ACTION keys ]
[ TRAINING ONLY strip ]
[ HELP | MENU | JOB CARD | TASKS ]
```

### Recover (`mackey-result-chrome.ts`)

```
[ instrument tape ]
[ CRT debrief strip LEFT | full-bleed bay / jet RIGHT (no glass frame) ]
[ bay console: FAULT/STATUS channel | ACTION arcade keys ]
[ TRAINING ONLY ]
```

---

## 4. Painter map (Phase A)

| Painter (`hangar-chrome.ts`) | Hub use | Recover use |
| --- | --- | --- |
| `paintHeaderBar` | Full header slab | Full header slab |
| `paintInstrumentTape` | CYCLE / SORTIES / READY wells | Same |
| `paintRadioPlate` / `paintSpeechCard` | Expediter dock | Optional docked line |
| `paintBayConsole` | Full footer rail | Full footer rail |
| `paintConsoleWell` / `paintConsoleChannel` | Debrief + fault sections | Fault channel |
| `paintArcadeKey` | Hub / bay tiles | Action rows |
| `paintCrtLogStrip` | (optional later) | Left debrief log |
| `paintOkPip` / `paintNetPip` | Ready / radio | Status |

Palette lock lives in `hangar-chrome` `HUD` (brass `#b89a5a`, aluminum frame, gunmetal).

---

## 5. Asset design (Phase B)

Phase A is code painters only. Phase B replaces modular glass blit keys with stamped metal sheets.

| Slot | Current (`hangar-ui-assets`) | Phase B art brief |
| --- | --- | --- |
| Header | Soft glass bar | Brushed aluminum strip, engraved hash, no cyan |
| Radio | Speech plate sprite | Grill + LCD trough + ID slot (matches `paintRadioPlate`) |
| Console | `panelGlass` / `panelFault` | Continuous console sheet + red caution channel insert |
| Keys | None (drawn) | Optional 9-slice recessed key faces |
| Form 781 | `cabinet-ui` paper path | Keep cream / ink / stamp red |

Export path: `scripts/export-sprites.mjs` + `sync-game-assets`. Prefer nearest-neighbor 1x world pixels.

**Open P0 art (separate):** true port-side ZZ livery (no `flipX`).

---

## 6. Kill list (do not ship)

- Cyan `glassPanel` / `GLASS.cyan` glow on hangar hub or recover
- Twin floating DEBRIEF + BAY glass cards on recover
- RPG speech bubble pointer triangles
- Decorative rivet / double neon frames
- Purple / indigo “AI dashboard” gradients
- Em-dash marketing copy in HUD strings

---

## 7. Implementation phases

### Phase A (this pass)

- Re-export diegetic `HUD` from hangar chrome into hub consumers
- Replace hub paints with header tape, radio plate, bay console, arcade keys
- Replace recover paints with header tape, CRT strip, open bay, console + arcade keys
- Keep `FOOTER_PANELS` / `EXPEDITER_CARD` / `nextActionTiles` geometry for tests
- Update overhaul docs so “wired” matches code

### Phase B

- New modular metal sprites for header / radio / console
- Thin radio dock geometry (optional layout pass)
- Playtest: selection readability, touch targets, training banner contrast

### Out of scope

Secrets, non-Mackey MDS unlocks, React card shells, RED FLAG, live procedure text.

---

## 8. Verification

- `npm run typecheck`
- `npm test` (esp. `tests/game/bay-panel.test.ts`)
- Visual sniff: hub + recover with no cyan glass cards

---

## 9. Related files

| File | Role |
| --- | --- |
| `src/game/hangar-chrome.ts` | Diegetic painters + palette |
| `src/game/hangar-debrief-hud.ts` | Live hub chrome |
| `src/game/mackey-result-chrome.ts` | Recover / after-action |
| `src/game/bay-panel.ts` | Hitbox geometry (preserve) |
| `src/game/cabinet-ui.ts` | Form 781 job card |
| `docs/overhaul/UI_DIEGETIC_HANGAR.md` | Palette + 12 rules |
| `docs/overhaul/UI_KILL_WEB_CARDS.md` | Hard redesign non-negotiables |
