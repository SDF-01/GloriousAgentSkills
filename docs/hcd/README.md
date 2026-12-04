# Human-centered design pack: Maintainer Sim bay

Training game. Fictional writeups. Not a technical order. Not for live maintenance.

This pack studies the full player journey, compares orientation MX to live ops boundaries, audits the hangar visualization against the Master Asset Map look, and specifies a **Paper2D layered flipbook** bay so Aura can animate when the player advances a job.

## Who should read what

| Audience | Start here |
| --- | --- |
| Product / Prototype Lead | [01-player-journey.md](01-player-journey.md), [06-beyond-ask.md](06-beyond-ask.md) |
| MX SME | [02-mx-ops-comparison.md](02-mx-ops-comparison.md), SME CSV in [../aura-handoff/sme-review.csv](../aura-handoff/sme-review.csv) |
| Aura Paper2D | [04-paper2d-bay-blueprint.md](04-paper2d-bay-blueprint.md), [05-action-choreography.md](05-action-choreography.md), [../aura-handoff/bay-stage-contract.json](../aura-handoff/bay-stage-contract.json) |
| Design / art | [03-hangar-viz-audit.md](03-hangar-viz-audit.md), [../airpower-asset-manifest.md](../airpower-asset-manifest.md) |
| QA / acceptance | [07-aura-acceptance-viz.md](07-aura-acceptance-viz.md) |

## Method (this pass)

Desk research grounded in the shipped Phaser build. No live user panel yet.

1. Artifact walk of scenes and session keys
2. Task analysis of a Red X job (comprehend then execute)
3. Heuristic evaluation (clarity, feedback, bay readability)
4. Ops comparison against content policy and banned terms
5. Visual gap analysis vs Master Asset Map reference
6. Desk-synthesized personas (new Airman, SME, Aura implementer, Prototype Lead)

## Locked decisions

- Animation: Unreal **Paper2D layered flipbooks** (not 3D skeletal, not Spine)
- Content and rules remain source of truth ([ADR 001](../adr/001-phaser-rules-split.md))
- Free retries; flight never changes maintenance score ([product locks](../airpower-product-locks.md))

## Related packs

- Product answers: [../maintainer-sim-current-state.md](../maintainer-sim-current-state.md)
- Aura handoff: [../aura-handoff/README.md](../aura-handoff/README.md)
