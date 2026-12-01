---
name: fusion-electronics
description: >-
  Reads a Fusion electronics board from the open electronics document. Use only
  after the harness has chosen Fusion and the catalog names this skill.
disable-model-invocation: true
---

# Fusion electronics

Track: Fusion 360. Open this file only after `fusion-design` names it.

Read the open electronics document with `fusion_mcp_electronics_read`. A board the user has not opened is a missing file. Do not invent a netlist, a component, or a trace.
