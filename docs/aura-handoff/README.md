# Aura.ai Unreal Paper2D handoff

Training game. Fictional writeups. Not a technical order. Not for live maintenance.

Unreal rebuilds presentation. **Content and rules in this repository remain the source of truth** (see [ADR 001](../adr/001-phaser-rules-split.md)).

## Pack contents

| File | Purpose |
| --- | --- |
| [design.md](design.md) | Product locks, flows, learning outcomes |
| [art-contract.md](art-contract.md) | Checklist naming, sizes, pivots, QA gate |
| [acceptance.md](acceptance.md) | Unreal acceptance suite from Vitest cases |
| [logic-contract.json](logic-contract.json) | Jobs, nodes, rosters, scoring (machine-readable) |
| [bay-stage-contract.json](bay-stage-contract.json) | Paper2D bay layer order, cues, flipbook states |
| [sme-review.csv](sme-review.csv) | SME gate worksheet (`smeReview: required`) |
| [../airpower-asset-manifest.md](../airpower-asset-manifest.md) | Delivered vs missing sprites |
| [../airpower-product-locks.md](../airpower-product-locks.md) | Locked product decisions |
| [../hcd/README.md](../hcd/README.md) | Human-centered journey, MX comparison, animated bay blueprint |

Hotspot JSON lives in `public/airpower/hotspots/{airframeId}.json`.

## Regenerate logic export

```bash
npm test -- tests/export/aura-handoff.test.ts
```

## Out of scope for Aura v1

- RED FLAG Python strikes CLI
- Protected TTP PDF
- Full 19-MDS picker
- Live procedure instruction
- Full 8-dir character cycles and all Section 04 mission FX (art milestones against the checklist)
