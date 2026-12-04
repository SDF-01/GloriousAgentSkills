# Design authority for Aura Unreal 2D

Training orientation fiction. Not a TO. Not live repair.

## Locked defaults

See [airpower-product-locks.md](../airpower-product-locks.md).

- Free retries (no strikes) in browser and Unreal v1
- First playable is the F-15EX (owner decision 2026-12-02; supersedes F-22 first). Other picker jets, including JBER, stay visible and locked.
- Every job `smeReview: required`. Open SME review of content accuracy is not a ship blocker.
- First-ship picker is the checklist seven
- Feedback: `jobId` + note, no PII
- learning-v1 scoring; flight never changes maintenance points

## Current product answers

Full Q&A and flow diagrams: [maintainer-sim-current-state.md](../maintainer-sim-current-state.md).

## Player loop (Unreal must preserve)

1. Pick base (Kadena / JBER)
2. Pick the F-15EX. The other six picker aircraft stay locked.
3. Optional introduction practice (no score)
4. Hangar job: read card → find zone → choose checks → call specialties / equipment → clear
5. After-action recap
6. Optional mission-connect (raid / boom / airdrop / transit) with **zero** score coupling

## Presentation roles (copy only)

| Role | Distinction |
| --- | --- |
| POL | Refuels with R-11. Not Fuels. |
| Fuels | Repairs aircraft fuel system. Not POL. |
| Supply | Parts cart / panel van. Not Tool Room. |
| Tool Room | Toolbox checkout. Not Supply. |
| QA | Verification event on designated jobs. Not a live inspection TO. |
| Weapons load / NCO | Orientation fiction only; banned procedural language stays. |

## Finding marker states

`unchecked` → `found` (zone confirmed) → `working` (task active) → `verified` (job cleared).

Sprite keys: `ui_marker_discrepancy_*` in `logic-contract.json`.

## Hangar environments

| Kind | Categories |
| --- | --- |
| fighter | fighters |
| heavy | cargo, refuelers, bombers, surveillance |
| heli | helicopters |

Phaser uses tint hooks until layered sheets ship. Aura should bind `hangar-fighter` / `hangar-heavy` / `hangar-heli`.

## Mission connect (thin)

| Airframe | Mode |
| --- | --- |
| F-22A | raid (arcade) |
| KC-135R | boom fiction |
| C-17A / C-130J | airdrop fiction |
| UH-60 | transit fiction |
| F-15EX / AWACS | none in v1 |

Never change maintenance score.
