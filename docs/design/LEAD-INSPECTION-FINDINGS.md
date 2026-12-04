# AIRPOWER Lead Inspection Findings

**Project:** PACAF Culture / AIRPOWER: Flightline to Frontline  
**Repo:** https://github.com/SDF-01/AIRPOWER  
**Inspected:** 2026-11-30  
**Role:** Senior executive game engineer and designer (Lead)  
**Stack:** Phaser 3, Vite, TypeScript, Vitest · deploy Vercel (`airpower-five.vercel.app`)  
**Current focus:** Mackey F-15EX / Kadena vertical slice

This document records what the Lead discovered while inspecting the game against the installed Agent Dev Ops skill slice (Phaser, design, HUD, assets, playtest, training-simulator safety, Unity later). It is a findings record, not a rewrite of the onboard pack.

---

## 1. What the game actually is

AIRPOWER is a **browser learning game** about aircraft maintainers. The player reads a fictional problem report, finds the area on the jet, picks a check, and calls the right teammate through the Expediter. Free retries. Points only go up. Flight is optional arcade raid after exceptional release and **never** changes maintenance points.

It is **training fiction**, not a technical order, and must not invent live repair, wiring, torque, coating, or weapon-loading procedures.

**Separate product:** `src/redflag/` is a local Python trainer. Do not change it unless asked.

---

## 2. Architecture discovered

### Layers (keep this separation)

| Layer | Path | Role |
| --- | --- | --- |
| Entry / config | `src/main.ts`, `src/game/config.ts` | Phaser game, 1194×834 FIT canvas, pixelArt |
| Playfield | `src/game/screen-layout.ts` | Interaction world 480×270 centered |
| Session | `src/game/session.ts` | Base, airframe, sortie, run result, flight report |
| Progression | `src/game/aircraft-state.ts`, `training-flow.ts` | Teaser → hangar → ER → flight tutorial → open |
| Pure rules | `src/rules/*` | Types, reducer, troubleshoot, scoring, flight (no Phaser/DOM) |
| Content | `src/content/*` | Bases, airframes, AFSC, sorties, validate |
| Scenes | `src/game/scenes/*` | Presentation only |
| Assets | `Game Assets/` → sync → `public/` | Canonical art/audio |

### Scene graph

```
Boot → Attract → Welcome → Base → Airframe
  → Sortie (hangar)
  → Debrief
  → Launch → Flight → FlightResult
  → HighScore
  + MissionConnect (non-raid MDS)
  + TaskBoard / HudPreview (side / dev)
```

### Mackey player path (code truth)

1. Prefer Kadena  
2. Airframe picker: **only F-15EX playable** (`isAirframePlayable`)  
3. Optional teaser / degraded opening flight  
4. Hangar opener: `f15ex-generator` (Code 3 left generator)  
5. Reading check → inspect → Expediter / AGE / specialty  
6. Pro Super canopy / ER gate  
7. Launch (chalk-free) → raid  
8. After-action → random hangar job from **hand pool**

### Critical locks (do not break)

- Never `flipX` F-15EX ZZ / AF markings  
- No React / Tailwind / web dashboard around the cabinet  
- `src/rules` stays Phaser-free  
- Learning-v1 scoring: 1000 support, 5000 primary, 10000 completion once  
- SME review required; do not mark validated without a named reviewer  
- No MOC entity (Expediter hub only)  
- No U+2014 em dashes in user-facing copy  
- Do not commit protected PDFs, `.env`, raw Aircraft Assets dumps  

---

## 3. Design-schema weaknesses found

### Dual content model

- **Authoring:** `JobSpec` in `src/content/sorties/build.ts`  
- **Runtime:** `Sortie` in `src/rules/types.ts` via `maintenanceJob()`  

Spec-only ideas (equipment gates, authored decoys, pool tags) were incomplete or uneven before the improvement pass.

### Reading check vs writeup quality (client feedback)

Before fixes:

- Symbol question did not explain what RED X / DASH / DIAGONAL **mean**  
- Generator finding said `LEFT GEN DISCONNECT POPPED` while the writeup said generator fail  
- Decoy became gibberish: `THE PRD IS AT FAULT`  
- Coach lines only attached when `tutorial: true` (F-15EX generator is not flagged tutorial)

### Hangar chrome honesty

- Hub Troubleshoot detail was hard-coded `LEFT GENERATOR SYSTEM` even after random jobs  
- Base label hard-coded Kadena  
- Discovery source language mixed (`PILOT REPORT` vs client-requested `PILOT REPORTED`)

### Recover / Flight Result debrief (client feedback)

- Info bar showed `/ RECOVER` noise  
- DEBRIEF panel was dense (flight timing, points, speech) instead of a clear next action  
- FAULT abbreviated `LEFT GEN FAIL`  
- Primary action was `OPEN HANGAR WRITEUP` instead of `PROCEED TO HANGAR`

### Pool / content quality

- After tutorial, hangar random could draw **generated stamp templates** that duplicate hand-authored themes  
- Only the generator job had an authored `findingDecoy`  
- SME CSV existed, but runtime had no `validationStatus` / pool / discovery fields

### Doc drift

- `docs/handoff.md` still described F-22-only flight while code already allowed F-15EX raid via `canFly`  
- README pointed at legacy `airpower-pacaf.vercel.app` instead of `airpower-five.vercel.app`  
- Product locks / older handoff lagged Mackey onboard pack

### Engine / maintainability

- `SortieScene.ts` ~1.2k lines: HUD, radio, bay, tray, ER walkaround in one scene (high regression cost)  
- Rules/content separation is strong and worth protecting  

### Assets

- `f15ex_side_zz.png` used as left/port hero still reads as mirrored starboard anatomy (gun blister on the wrong side)  
- Code correctly refuses `flipX`; this is an **art** problem, not a flip bug  
- Client provided a real left-side ZZ reference photo for correction  
- Canonical assets live under `Game Assets/`; `public/` is synced output  

---

## 4. Client feedback mapped to code

| Client ask | Where it lived | Status after Lead pass |
| --- | --- | --- |
| Reading check significance + matching findings | `build.ts` coaches, `f15ex.ts` finding/decoy | Fixed in code |
| Remove `/ RECOVER` | `mackey-result-chrome.ts` + `FlightResultScene.ts` | Fixed |
| DEBRIEF = mission complete / Code 3 left generator / contact Expediter | `FlightResultScene.ts` recover path | Fixed |
| FAULT spells GENERATOR; PILOT REPORTED | Flight result + hangar HUD | Fixed |
| ACTIONS 1 = PROCEED TO HANGAR | `FlightResultScene.ts` | Fixed |
| Left side is not a mirrored right (no gun on left) | `public/airpower/f15ex/side/f15ex_side_zz.png` | **Still open (art)** |

---

## 5. Installed skill slice (what Lead used)

Thin Agent Dev Ops install into this repo (not the full gamedev catalog):

- **Phaser MVP:** `phaser`, `input-systems`, `game-feel`, `game-perf-budget`, `playtest`, `playtest-protocol-designer`  
- **Design / UX:** `gdd-author`, `game-design-fundamentals`, `game-systems-design`, `game-design-document`, `game-content-design`, `game-docs`, `game-ui-ux`, `game-hud-panels`, `ui-ux-systems-designer`  
- **Art / audio:** `create-game-assets`, `create-game-vfx`, `pixel-art`, `audio-design`  
- **Training safety:** training-simulator profile + safety, official-content citation, no-operational-guessing  
- **Ship / Unity later:** Vercel skill + `new-unity-project` and Unity engine skills  

**Master specialist agent for this repo:** `gamedev-specialist` (`.cursor/agents/gamedev-specialist.md`)  
**Source of truth for agents:** `0. Start here/agent-onboard.json`

---

## 6. What was improved after inspection

Recorded so findings stay tied to outcomes:

1. **Design schema docs:** `docs/design/SCHEMA.md`, `docs/design/GDD.md`  
2. **Runtime schema fields:** `pool`, `discoverySource`, `validationStatus` on `Sortie`  
3. **Authored decoys + discovery** across F-15EX hand slice  
4. **Hangar pool** prefers `pool: "hand"` over generated stamps  
5. **Job-aware hangar hub** troubleshoot detail + session base label  
6. **Recover debrief / reading-check** client copy fixes (earlier in same Lead session)  
7. **Handoff + README** aligned to Mackey flight gate and production URL  

---

## 7. Ranked remaining gaps

| Pri | Area | Gap | Next move |
| --- | --- | --- | --- |
| P0 | Authenticity art | Port-side ZZ still shows starboard gun anatomy | Commission true left-side paint from client photo into `Game Assets/visuals/airpower/f15ex/side/` |
| P0 | Playtest | No formal recorded Mackey loop protocol | Use `playtest-protocol-designer`; script Kadena → teaser → recover → reading check → hangar → ER → raid |
| P1 | Onboarding vocabulary | PRD still opaque to new players | Glossary / coach line on generator fork |
| P1 | Maintainability | `SortieScene` too large | Extract HUD refresh, tray bind, ER walkaround helpers |
| P1 | SME discipline | CSV still mostly pending / empty reviewers | Keep `validationStatus: pending` until named SME row |
| P2 | Multi-MDS | Other picker jets locked (intentional for demo) | Product call after Mackey ships |
| P2 | Unity path | Skills installed; no shared Phaser→Unity content bridge yet | ADR after Phaser content schema freezes |

---

## 8. What not to change (inspection conclusion)

Do **not** “improve” by:

- Coupling flight score to maintenance points  
- Replacing the pixel cabinet with React/Tailwind cards  
- Unlocking other jets without an explicit product request  
- Flipping ZZ heroes to fake a left side  
- Marking SME validation complete without a named reviewer  
- Inventing live maintenance procedures  
- Touching RED FLAG unless asked  

---

## 9. Verdict

**Architecture is sound.** Rules / content / Phaser separation is the project’s strongest asset.

**Demo MVP is close.** Client recover + reading-check clarity is largely addressed in code.

**Release polish is blocked mainly by authenticity art, a formal playtest pass, and a short vocabulary/SME cleanup**, not by a need to rebuild the engine.

Estimated path to a polished Phaser Mackey MVP after this inspection: **about 2–3 weeks** of focused work (art + playtest + polish), with Unity as a later port on the same schema.

---

## 10. Related files

| File | Why |
| --- | --- |
| `0. Start here/agent-onboard.json` | Live agent onboard / Mackey constraints |
| `docs/design/SCHEMA.md` | Content contract after inspection |
| `docs/design/GDD.md` | One-page GDD |
| `docs/design/ASSET-RECOMMENDATIONS.md` | Live vs style-ref assets; P0 port-side ZZ; SFX/markers |
| `docs/operations.md` | GitHub / Vercel / release boundaries |
| `docs/airpower-product-locks.md` | Product locks (may lag Mackey; prefer onboard for flight gate) |
| `docs/handoff.md` | Broader architecture (updated for F-15EX flight in this pass) |
| `.cursor/agents/gamedev-specialist.md` | Installed master gamedev agent |

---

*End of findings. Update this file when playtest results or SME reviews change the picture.*
