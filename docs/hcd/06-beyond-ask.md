# Beyond the ask: systems worth building next

Stretch design for Aura and product. Training fiction only.

These items were not required for a basic “pretty hangar” request. They close human-centered gaps the Master Asset Map alone does not solve.

## 1. Progressive bay complexity

| Session phase | Visible layers |
| --- | --- |
| Practice intro | Fuselage, one crew, marker, cabinet |
| First scored support jobs | Add active GSE when equipment node fires |
| Red X + parallel | Panel overlays + crew lane B |
| Master Asset Map density | Far trucks, flags, bottles only after player proves call literacy |

Encoded under `progressiveComplexity` in `bay-stage-contract.json`.

## 2. Diegetic bay vs cabinet HUD

As the pictorial bay carries zone and work-state meaning, shrink tray chrome on later jobs while keeping:

- Full text path for accessibility
- Job card always available
- Wrong-call explanation always readable

Never remove the training banner.

## 3. Choreography interrupt budget

Free retries fail if every wrong call restarts a 2s GSE arrive. Contract: `bay.interrupt` settles in ≤150 ms. Correct calls preempt in-flight anims.

## 4. Reduced motion

Honor prefers-reduced-motion (already in `SortieScene`): still poses, instant snaps, no celebrate loop. Aura must expose the same toggle.

## 5. Safety of realism

Higher fidelity increases false confidence. Require:

- On-screen training boundary
- No banned terms in anim captions (`validate.ts` list)
- Open panels = feedback, not procedure UI
- SME visual review before claiming “looks right for training”

## 6. SME visual review lane

Extend SME workflow beyond text CSV:

- Still frame per job zone (export later)
- Optional 2s flipbook clip of equipment arrive
- Reviewer fields: `looksOk`, `wrongShopFeel`, `tooProcedural`

Until clips exist, reviewers use hotspot JSON + checklist keys.

## 7. Anonymous instrumentation

Events (no name, email, or unit PII):

| Event | Use |
| --- | --- |
| `step_shown` | Funnel: card → zone → first shop |
| `wrong_call` | With node id only |
| `hint_opened` | Dependency on hints |
| `anim_skipped` | Motion fatigue |
| `mission_connect_opened` | Optional path use |

Align with feedback stub fields (`jobId`, `note`) in `src/game/feedback.ts`.

## 8. Mission-connect apron reprise

Reuse `env_sky_apron` camera push for boom / airdrop / transit so connect feels continuous with the bay. Score remains untouched.

## 9. False-affordance guard

Acceptance must fail if:

- Panel overlays receive click collision
- GSE plays a multi-step service tutorial
- Captions include torque / wiring / checklist language

## 10. Dual-crew attention directing

When lane B idles at a second zone, pulse that marker at 30% opacity so players learn parallel work without reading only the tray.

## 11. AAR visual echo

Debrief can show a frozen bay still with verified marker beside the task-order text. Strengthens memory of *who stood where*.

## 12. Content heat map for art priority

Drive art milestones from wrong-call rates by zone and equipment id once instrumentation exists. Until then, priority remains F-22 / F-15EX / C-17 + GSE set from the asset manifest.
