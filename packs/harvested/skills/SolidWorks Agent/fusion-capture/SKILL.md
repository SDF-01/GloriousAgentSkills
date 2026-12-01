---
name: fusion-capture
description: Inspect Fusion occurrence paths, transformed bounds, body counts and feature state against the engineering contract.
disable-model-invocation: true
---

# Fusion capture

Use the connected Fusion MCP and `tools/fusion_typed/native_assembly.py` (`inspect`) or `fusion_runtime.inspect_design`. Load the module from its absolute repository path in the Fusion interpreter. Inspection is read-only; build, parameter changes and joint driving are not.

Record full occurrence paths, assembly-context body bounds in millimeters, volumes in cubic millimeters, transform2 values, root-owned body count, joint identities and feature-health availability. Repeated component names must not be merged. Compare body/occurrence counts and functional dimensions with the product contract using its named tolerances. Missing bodies, nonfinite values, unexplained root bodies and unavailable required measurements fail the affected claim. Do not turn an unavailable health property into a healthy result.

The inspector provides diagnostic state, not release evidence. Reopen the exported artifact with a separate collector before acceptance. The native pivot collector is `verify_native_pivot.run`; its acceptance covers a two-occurrence motion fixture only. Nested assemblies require separate acceptance.

Run `fusion-clearance` for pair coverage and motion checks. Compare orthographic, section and detail views against `docs/PROFESSIONAL_PRODUCT_DESIGN.md` and the product's design-quality plan. A volume and bounding box do not establish correct topology, surface quality or fit.

When a check fails, identify the operation and repair the dependency. Timeline-marker checkpoints do not support rollback. Do not repeatedly undo unrelated work or represent partial construction as an atomic transaction.
