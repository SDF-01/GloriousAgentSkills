# Player journey: full flow and friction

Training orientation fiction. Not a TO.

## Personas (desk-synthesized)

| Persona | Job to be done | Success looks like |
| --- | --- | --- |
| New Airman | Learn who belongs on a job without feeling stupid | Finishes a practice job, then a scored job, can say who they called and why |
| MX SME | Confirm fiction does not teach live procedure or wrong shop ownership | Signs jobs in the SME CSV; flags bad chains |
| Aura Paper2D implementer | Rebuild presentation from contracts only | Bay animates from stage cues without inventing rules |
| Prototype Lead | Keep free retries, seven-aircraft picker, feedback path | Playtests without hung sorties or PII leaks |

## End-to-end flow

```mermaid
flowchart TD
  attract[Attract]
  base[Base_Kadena_or_JBER]
  airframe[Airframe_seven]
  welcome[Welcome_team]
  practice[Sortie_practice]
  scored[Sortie_scored]
  debrief[Debrief_AAR]
  connect[Mission_connect]
  attract --> base --> airframe --> welcome
  welcome --> practice --> debrief
  debrief --> scored --> debrief
  debrief --> connect
  connect --> debrief
```

| Step | Scene | Player decision | Emotion / risk |
| --- | --- | --- | --- |
| Title | `AttractScene` | Start | Low stakes; map is decorative for non-playable labels |
| Base | `BaseScene` | Kadena or JBER | Both open; brief once implied JBER locked (doc vs game mismatch was a trust risk; now locked open) |
| Aircraft | `AirframeScene` | One of seven | “Random writeup” is fine if copy says so; confusion if they expect unlocks |
| Meet team | `WelcomeScene` | Meet / practice / change | First mental model of MOC, crew, AGE, OPS, CLEAR |
| Practice hangar | `SortieScene` | Read card, find zone, call team | Safe fail; no score. Cognitive load peaks here |
| Scored hangar | `SortieScene` | Same loop for catalog jobs | Free retry keeps dignity; wrong-call copy must explain *why* |
| AAR | `DebriefScene` | Next job, change aircraft, high scores, connect | Learning sticks if task order is readable |
| Connect | `LaunchScene` / `MissionConnectScene` | Optional fiction | Must never feel like it changed maintenance points |

Sources: `src/game/scenes/*`, `src/game/session.ts`, `src/game/training-flow.ts`.

## Hangar micro-journey (one job)

1. Open job card (symbol + fictional finding)
2. Answer four comprehend gates: symbol, finding, zone, check
3. Call execute nodes in DAG order (MOC → optional Pro Super → optional AGE → tasks → OPS → CLEAR on Red X)
4. Watch presentation (crew / gear / marker) for the completed node
5. Clear → AAR

Wrong call: stay on step, explain, free hint. Score only rises on completed nodes (1k / 5k / 10k).

## Heuristic findings (current build)

| Heuristic | Observation | Design implication for Aura bay |
| --- | --- | --- |
| Visibility of system status | Points and TEAM n/m are clear; bay state is weak (flat sprite) | Marker + panel/GSE/crew states must show “where the job is” |
| Match system and real world | Orientation vocabulary (MOC, Red X) matches training goals; pictorial bay may look “too real” | Keep training banners; no procedural captions on anims |
| User control | Menu exit without submitting partial score is good | Animations must interrupt cleanly on wrong call / menu |
| Consistency | Free retries everywhere in browser | Wrong call must not replay a long arrive animation |
| Error prevention | Decoy shops force thinking | Bay should highlight the *role that just worked*, not the next clickable repair |
| Recognition over recall | Job card + tray help | Diegetic bay should reinforce zone, not replace readable tray on first jobs |
| Flexibility | Practice then scored | Progressive bay complexity (see 06) |
| Aesthetic and minimalist | Cabinet is dense | Master Asset Map beauty must not bury the call tray |

## Friction map (priority)

1. First scored job after practice: player still learning *who*, while bay adds visual noise
2. Parallel tasks: two correct teammates; bay needs two crew lanes or players assume one
3. AGE gear quiz (stand / power / air variants): labels matter more than generic crane art
4. Attract → base skips Welcome: doc and code order differ; Aura should follow **code** (Welcome after airframe)
5. Mission connect stubs feel thin next to F-22 raid; apron reprise would help continuity

## Journey success metrics (later playtest)

- Time to first correct shop call on practice job
- Wrong-call rate before first hint
- Self-report: “I know who to call next” after AAR
- Anim skip / reduced-motion usage (instrumentation in 06)
