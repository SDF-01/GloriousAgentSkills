# AIRPOWER handoff

## Product and scope

AIRPOWER: Flightline to Frontline is a browser learning game about aircraft maintainers: the people who inspect, care for, and repair aircraft. It assumes no military or maintenance background. The player reads a fictional problem report, identifies what it describes, then chooses which teammate performs the next task.

Training game. Fictional writeups. Not a technical order. Not for live maintenance.

The browser does not read the protected TTP PDF. All maintenance work remains illustrative and nonprocedural: no real repair instructions, tool steps, wiring, weapon loading, or coating methods.

RED FLAG in `src/redflag/` is a separate local Python trainer. This browser redesign does not change its framework, scoring, CLI, or older job text.

## Player flow

1. Retro title screen.
2. Base choice: Kadena or JBER. Kadena is the playable path.
3. Aircraft choice from that base. Only the F-15EX can be selected. The other checklist jets stay visible and locked.
4. Illustrated team hangar for the selected base and aircraft. Meet Your Team opens plain-language descriptions of that aircraft's actual roster and shared support roles. Begin Training first opens the team introduction if it has not been viewed; after closing it, the player can begin. Esc and Change Aircraft return to the aircraft picker; Esc there returns to bases.
5. Hangar job: open the job card, answer two reading checks (symbol, then finding), find the area, choose a check, then call a teammate. `src/game/reading-check.ts` asks those two checks. Closing the card does not answer them.
6. Learning recap with completed work, positive points, and choices to replay, choose an aircraft, or enter initials.
7. Mackey F-15EX (current playable lock): after hangar work and exceptional release, `canFly` allows an optional raid launch. Flight result returns to hangar writeups. Other picker jets stay visible but locked via `isAirframePlayable`. The player may stay in the hangar. Flight never changes maintenance points.

Product locks: no MOC (Expediter hub), Pro Super exceptional release, free retries, first-ship picker is the AIRPOWER seven, feedback fields without PII, SME review still required on every job. Owner decision 2026-12-02: the F-15EX is the first playable jet. Current demo focus is Mackey F-15EX / Kadena (see `0. Start here/agent-onboard.json`). Creative briefs: `Mackey Upgrades/`. Design schema: [design/SCHEMA.md](design/SCHEMA.md).

AIRPOWER first-ship base rosters:

| Base | Aircraft |
| --- | --- |
| Kadena | F-15EX, KC-135R, C-130J, UH-60 |
| JBER | F-22A, C-17A, AWACS |

The catalog still holds additional mission designs. Non-checklist MDS stay out of the picker until SME-validated. Of the seven on the picker, only the F-15EX is playable.

## Learning rules

`src/rules/types.ts`, `reducer.ts`, `troubleshoot.ts`, and `scoring.ts` remain independent of Phaser and DOM.

The content/rules API retains four ordered reads: symbol, finding, zone, and check. In the browser the first two are reading checks, asked after the player opens the job card. They are not skipped by closing the card. The player then identifies the zone through aircraft hotspots and chooses the relevant check from the tray. Candidate hotspots are not confirmation of the fault location; the confirmed work marker appears only after the correct area is selected. Wrong choices remain retryable with brief inline feedback. Hints may name an answer and never affect rewards. The separate Python trainer is unchanged.

Once reading is complete, the board presents valid next tasks and roster-based decoys. Teammate names and plain-language responsibilities come from `src/game/learning-copy.ts`; AFSC codes are secondary reference information. Prerequisites remain authoritative, and parallel branches may be completed in either valid order.

Calls before reading or prerequisites are complete do not progress the job. Wrong and repeated calls never deduct points or end maintenance. There are no browser maintenance strikes, combos, ranks, perfect-clear requirements, or time limits. The elapsed-time argument is retained in the pure question/call API for compatibility but never affects points.

Each completed blocker awards 1,000 points, each primary awards 5,000, and clearing all nodes awards a fixed 10,000 completion bonus once. Reading awards no points. Repeated calls cannot farm rewards. Jobs with more tasks earn more points; scores are not normalized by job length.

`completedNodeId` identifies the exact task just completed. Animation must use that node rather than inferring the next pending node.

## Interface and lifecycle

The simulation's visual identity is the original 480x270 logical Phaser cabinet, pixel text, orange/green focus accents, and existing assets. Do not replace it with conventional web pages, scrolling HTML cards, sans-serif text, or a second layout around the hangar. All welcome, maintenance, recap, score, and flight-result screens stay in that cabinet. The temporary HTML interface has been removed.

Every scene uses a stable 1194x834 backing canvas, matching the selected 11-inch iPad landscape proportions. `src/game/screen-layout.ts` defines the shared uniform camera scale and the taller visible world, centered on the existing 480x270 interaction coordinates. `focusGame` configures each scene's camera. Never resize the renderer on hangar entry or exit, or independently stretch artwork to the canvas. The hangar has no scanline overlay; the other cabinet scenes retain their existing scanlines.

The title uses the supplied PACAF AIRPOWER artwork in `public/menu/airpower-logo.png`, with only edge-connected exterior blue removed. It fits proportionally over the existing Pacific map, without a title plate or replacement text. The original is in `art/menu/airpower-source.png`; the optional Pillow tool `scripts/prepare-logo.py` regenerates the transparent image.

`training-flow.ts` validates base and aircraft membership and clears stale jobs when the selection changes. New sessions start at bases, then the aircraft picker, then the F-15EX teaser. WelcomeScene does not show a team tour. It starts the teaser. The hangar menu can still open the roster card in place.

`src/game/cabinet-ui.ts` supplies pixel buttons, sprite portraits, and small paginated mentor cards using `PixelBlock`. `src/game/cabinet-layout.ts` defines choice bounds, six-line text pages, and compact previews. `src/game/hangar-layout.ts` centralizes centered alpha-bounds placement, aircraft-relative teammate scale, and tray labels. Controls and cards dispose on scene shutdown.

Tap the aircraft hotspots or use their matching tray controls. Arrows or Tab focus a choice; Enter/Space confirms. Number keys, pointer, and touch also work. R opens the job card. H opens only the current clue and selected teammate's plain-language job description; the selected roster is introduced in the team hangar. Left/right moves through card pages, H/Esc closes them. Wrong choices give inline feedback without losing progress or points. Esc opens the hangar menu. The graphics are not screen-reader-readable DOM controls; do not claim full screen-reader accessibility.

Reduced motion honors the system preference at scene entry and can be toggled with M. During a committed action, the tray becomes a Finish Animation control. Finishing presentation does not skip an unanswered task. Choices cannot duplicate progress or points. Exiting a scene cancels its animation work.

The title/base/aircraft menus and flight retain their existing pixel-art controls and renderer. The current flight is a Phaser top-down arcade raid, not Three.js. Its mechanics and combat outcomes are separate from maintenance.

## Sprites and action mapping

The F-22 gameplay sprite preserves the original 1024x409 source artwork in
`art/source/f22a.jpg`, not the old 160x72 reduction. The optional Pillow tool
`scripts/prepare-f22.py` removes its blue background without resampling or
recoloring retained aircraft pixels and composites illustrative pixel-art
landing gear behind the hull. Its tires ground on the existing hangar floor.
The sprite exporter preserves that resolution and defines explicit landmarks
for this artwork, including a separate nose-gear point. These are fictional
visual cues, not maintenance procedures or an engineering model.

`src/game/task-presentation.ts` resolves the completed task into:

- `actorCode`: the actual node AFSC or desk code, including fifth-generation crew-chief substitutions.
- `action`: log, dispatch, deliver, access, inspect, repair, troubleshoot, test, account, ops, or clear.
- `site`: aircraft, coordination desk, electronics workshop, or off-aircraft records area.
- `zone`: aircraft work location resolved through existing placement helpers.
- `sheet` and a plain-language caption.

`ACTION_SHEETS` provides existing generic poses. `ROLE_ACTION_SHEETS` allows AFSC/action-specific overrides. For a new sprite:

1. Put the licensed/attributed sheet in `public/sortie/`.
2. Register its stable key, file name, frame width/height/count, and playback rate in `src/game/sortie-frames.ts`.
3. Add its role/action override to `ROLE_ACTION_SHEETS`. Do not change the reducer or task ownership to fit the artwork.
4. Verify actor scale, task location, frame boundaries, reduced motion, and scene teardown.

Specialties currently share generic character art. Logging and dispatch are desk activity; backshop and munitions do not walk to the aircraft. Other teammates automatically move to the completed task's marker, use an action pose/effect, then return. NDI inspection remains distinct from repair in the caption, mapping, and highlight color.

The jet uses its side-view texture, centered by visible alpha bounds rather than transparent canvas edges. Aircraft length sets the displayed height of a 1.8m teammate; do not independently fit/enlarge crew relative to the jet. Equipment height follows the teammate scale. `public/sprites/zones.json` stores markers in texture pixels; the scene transforms them using the same jet position and scale. The source hangar floor begins about 65% down the image; its crop aligns the floor behind the shared ground line.

Equipment appears only after its delivery node completes. A stand uses `gear-b4`, an air cart uses `gear-b2`, and a power unit temporarily uses `gear-crane`, explicitly labeled "Generic equipment art." This is an art limitation, not an assertion that a crane is a power unit.

Existing hangar and character sheets remain in `public/sortie/`. `F22_Voxel.glb`, the unused menu categories, and unstationed selection cards are not newly wired by this work.

## Recap, flight, and persistence

`src/game/session.ts` carries a completed learning result, practice flag, and one-time score-submission flag. `canFly` allows the F-15EX teaser and, after exceptional release, another F-15EX flight. Every completed maintenance job reaches the learning recap first. Flight never changes maintenance points.

`src/game/scores.ts` keeps `redx.scores.v1`. Older records, including their rank strings, remain intact; new records have `scoringVersion: "learning-v1"` and no rank. The pixel leaderboard intentionally mixes both types, marked L for learning and A for legacy arcade, with a note that formulas differ. The top ten numerical scores are kept; this does not make the two formulas equivalent.

Score entry uses three letters and stores no personal name or account. Load/save failures are displayed and logged. Invalid stored data is not silently overwritten. Returning to score entry for the same run does not submit the result twice.

## Content and checks

`src/content/sorties/build.ts` builds question and dependency data. `generate.ts` stamps shared fictional symptoms onto compatible aircraft. `src/content/afsc.ts`, `airframes.ts`, and `validate.ts` preserve ownership, roster, source, and nonprocedural-content boundaries.

The dedicated introduction lives in `src/content/sorties/introduction.ts`, outside the regular catalog, and uses the C-17 crew chief.

Run:

```bash
npm test
npm run typecheck
npm run build
```

Browser validation should cover introduction skip/replay, mistakes and correct retries, hints, all ready parallel choices, animation finish/reduced motion, changing aircraft during activity, recap, score save errors, legacy labels, one-time submission, and both F-22 continuation choices. Check narrow layouts and keyboard focus, not just desktop pointer play.
