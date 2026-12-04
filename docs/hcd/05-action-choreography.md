# Action choreography: job steps → bay animation

When the player does something, the bay must move. Rules stay in content; presentation follows cues.

## Event → cue table

| Game event | Stage cue | Layers |
| --- | --- | --- |
| Job start | `bay.reset` | All actors idle/closed; marker unchecked |
| Job card read | `bay.card_read` | Optional tablet pose at desk; no score change |
| Zone question correct / `zoneKnown` | `marker.found` + `focus.zone` | Marker; soft highlight on zone; optional panel crack open |
| Wrong call | `bay.interrupt` | Freeze or snap to idle; **do not** restart arrive; show tray explanation |
| Hint opened | `bay.hint` | No mandatory anim; keep marker state |
| Node `log` complete | `crew.desk` action `tablet` | Crew lane A at desk mark |
| Node `dispatch` complete | `crew.desk` action `tablet` | Same |
| Node `equipment` complete | `gse.arrive` → `gse.work` | Active eq at zone; crew may assist with `tool` |
| Node `task` complete | `crew.aircraft` + panel open for zone | Action from presentation family |
| Parallel second task ready | `crew.lane_b.spawn` | Second actor; do not block rules |
| Node `ops` complete | `crew.desk` `tablet` | |
| Node `clear` complete | `crew.celebrate` | Marker still working until full clear |
| Job `status === cleared` | `marker.verified` + `bay.hold` | Hold frame into AAR |
| Menu exit | `bay.teardown` | Cancel tweens |

Machine-readable form: [../aura-handoff/bay-stage-contract.json](../aura-handoff/bay-stage-contract.json).

## Timeline budgets (ms)

Designed for free retries: wrong calls must feel cheap.

| Phase | Budget | Reduced motion |
| --- | --- | --- |
| Crew walk | 400–600 | Instant snap |
| Action loop | 800–1000 | Single still frame |
| GSE arrive | 500–700 | Pop in |
| Panel open | 300–500 | Instant open |
| Interrupt settle | ≤150 | Immediate idle |

If a new correct call arrives mid-anim, preempt with interrupt then play the new cue.

## Presentation binding

Use existing fields from `presentationFor` (`src/game/task-presentation.ts`):

- `actorCode` / `actor` → which crew silhouette / label
- `action` → flipbook state
- `site` → aircraft vs desk/workshop/stores mark
- `zone` → hotspot + panel id
- `caption` → accessible text (never a procedure step list)

Equipment labels → `equipmentFromLabel` → `checklistKey` / `artKey`.

## Multi-crew parallel

When two blocker nodes are ready (parallel note from scoring):

1. Lane A plays the first completed presentation
2. Lane B can idle at the second zone hotspot
3. On second completion, Lane B plays its action
4. Far env GSE stays dim so attention stays on active lanes

## Mission-connect reprise

After AAR optional connect:

- F-22 `raid`: existing launch/flight (unchanged score)
- Boom / airdrop / transit: camera push from bay through `env_sky_apron` into a thin fiction card (`MissionConnectScene` today)

Never mutate maintenance score.

## Choreography anti-patterns

- Playing a full munitions load sequence (banned)
- Captioning torque, wiring, or checklist steps on anims
- Making open panels clickable
- Blocking input until long celebrations finish (allow skip / reduced motion)
