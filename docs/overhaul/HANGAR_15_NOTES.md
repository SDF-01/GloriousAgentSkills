# HANGAR 15 notes (T-pacaf-hangar-15)

Scope: Mackey (F-15EX) SortieScene polish from the supervisor prompt pack. Training
fiction only; no live MX / TO / torque / weapon-load steps were added.

## Wired

1. **Bay tray focus paints.** `CabinetControls` onFocus now stores
   `selectedBayIndex` and calls `refreshDebriefHud()` for the Mackey HUD, so arrowing
   or hovering a ghost tray tile repaints the cyan selection on the BAY column.
2. **`refreshDebriefHud(bayChoices?, bayDetails?)`** stores both arrays and passes
   `selectedBayIndex` and `bayChoiceDetails: hubMode ? [] : this.bayChoiceDetails`
   into `debriefModelFromScene`. The model already accepted both fields; nothing in
   `hangar-debrief-hud.ts` needed changing.
3. **Tray details.** `render()` builds one detail line per `board.choices[i]`:
   `SPOT` for the zone question, `CHECK` for other questions, `GEAR` for equipment
   mode or `AGE-*` codes, otherwise `crewLook(choice.code).badge` for people. Details
   are cleared on the FINISH / RESULTS / JOB CARD trays.
4. **Focus reset.** New `bayFocus(count)` helper resets `selectedBayIndex` to 0 when
   the choice list length changes (and clamps it), and that index is passed as
   `initialFocus` to every Mackey `controls.set(...)` call.
5. **Zone radio clue.** The zone question radio line now uses
   `zoneClue(this.sortie.zone, this.sortie.debrief.slice(1))` when it returns
   non-null, else keeps "Name the spot. Tap its number on the jet." Title unchanged.
6. **Station role tags.** `paintStationLabel(text, x, roleCode?)` prefers
   `crewTag(look.badge, crewLabel(code))` when it fits in 22 chars, else
   `BADGE · station.label`. It uses `clearOfMarker` against `markerTagRect` while
   `activePoint` exists. Called from `arriveSpecialist` with `presentation.actorCode`.
7. **Larger, state colored markers.** `drawMarker` draws an 18px frame (working
   circle 13px), gets its plate geometry from `markerTagRect`, and `paintPlate` takes
   an optional `edge` color defaulting to warn; the tag plate is drawn in
   `findingMarkerColor(...)`. While `hotspots.length > 0` the FOUND tag text and plate
   are skipped and only the thin frame stays, so numbered hotspots are not covered.
8. **Specialist dwell.** Busy timer raised 1100ms to 1600ms. Reduced motion now holds
   the station plate 600ms before `finishMotion` instead of finishing on the same
   frame.
9. **Ambient cast.** F-15EX `drawHangar` parks one idle fuels specialist via
   `placeBaySpecialistCast` (floorY, packs ["fuels"], scale 0.12, depth 1) at alpha
   0.5. `present()` hides it for the live beat, `finishMotion` restores it, and scene
   shutdown destroys it alongside the debrief HUD.
10. **Help verb line.** `openHelp` prefixes the tip with `NOW: <bayTitle>`, or
    `PICK: NEXT STEP - <ACTION>` in hub mode.
11. **Action pip.** `paintAction` passes the scene to `strokeAircraftAction` so the
    optional icon pip can appear; `finishMotion` destroys the `hangar-action-pip`
    child so it does not linger past the beat.

## Skipped / not touched

- `hangar-debrief-hud.ts` footer layout untouched (already had PICK: NEXT STEP and
  selection paint).
- `hangar-action-fx.ts` needed no helper change.
- No new dependencies, no other MDS hangar unlocks, no ZZ `flipX`, no style-ref
  overlays.

## Verification

- `npm run typecheck`: exit 0 (previous errors on unused `placeBaySpecialistCast`,
  `bayChoiceDetails`, `selectedBayIndex`, `ambientCast` are gone).
- `npm test`: 70 of 71 files pass, 313 of 314 tests. The single failure was
  `tests/release.test.ts > rejects real frameworks, agent transcripts, env files,
  keys and Office files` timing out at 5731ms against the 5000ms default. Re-run
  alone with `npx vitest run tests/release.test.ts`: 5 of 5 pass in 3.18s, so this is
  the known file timeout, not a regression from this change.
- Not eyeballed in a browser; no screenshot was requested.
