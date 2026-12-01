---
name: fusion-clearance
description: >-
  Measures Fusion assembly interference, functional fit, datum alignment and
  motion clearances against the engineering contract.
disable-model-invocation: true
---

# Fusion clearance

Use `docs/FUSION_ENGINEERING_RESEARCH.md` and the product's engineering contract. Collision, clearance, contact, seating and retention are different checks. A kinematic joint is not a physical bearing or fastener.

## Measurement rules

- Resolve occurrence instances by full path. Repeated component names are ambiguous. Use assembly-context bodies and `transform2`, not local body bounds or the retired transform property.
- Measure all declared component pairs, retaining explicit zero-overlap rows. `native_assembly.pair_measurements()` is live tested for the two-occurrence fixture; larger/nested assemblies require their own acceptance tests.
- A clearance-fit pin may not overlap hole material. Positive interference requires an explicitly modeled press/contact specification and a separately reviewed waiver; the current native helper grants no waivers.
- Surface minimum distance alone cannot establish seating, bore alignment or a bearing fit. Measure functional diameters, axis angle/offset, axial seat gaps and tolerance stacks against their actual requirements. Do not apply a universal 0.01 mm seat threshold.
- `Design.analyzeInterference` can inspect the parametric design. Never call `InterferenceResults.createBodies` in the production model, and never disable design history to perform this check.
- For joint motion, measure the intended moving occurrence and grounded structure at endpoints, critical/coupled poses and home. A joint angle variable changing is insufficient. Native drive is a mutation and must not be marked read-only.
- Pose samples can miss narrow collisions. Report the sample spacing and untested states; do not call this continuous swept-volume verification.

## Invocation

Through the connected Fusion MCP, load `tools/fusion_typed/native_assembly.py` and print `pair_measurements()` in a read-only script. Inspect the returned pair identities, volumeMm3 and minClearanceMm. A missing or failed measurement is an error, never zero interference.

The independent archive probe is `verify_native_pivot.run`; it imports a new native document and changes/restores test parameters and joint poses, so its invocation is not read-only. Its limits are explicitly recorded in `output/fusion-native-pivot/reopen-acceptance.json`.

A failed check diagnoses the affected feature, interface or parameter. Use a scoped checkpoint and repair that dependency; do not repeatedly undo unrelated user work.
