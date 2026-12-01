---
name: fusion-harness
description: >-
  Routes a Fusion 360 request from a function register to one catalog skill
  and the live Fusion session. Use when the user says Fusion or Fusion 360.
disable-model-invocation: true
---

# Fusion harness

Track: Fusion 360. Open this file when the user says Fusion or Fusion 360. Do not run `swa.cmd` or `f360.cmd`. Do not continue the SolidWorks loop in `design-harness`.

## Current engineering entry point

Read `docs/FUSION_ENGINEERING_RESEARCH.md`, `registry/cad-capabilities.json`, and root `AGENTS.md`. Fusion is the only active development target. For a functional product, write `jobs/<name>.engineering.json` against `schemas/fusion-engineering.schema.json` and run its Python preflight before detailed geometry. Concept structure, geometry readiness and verified functionality are separate states.

Use `docs/PROFESSIONAL_PRODUCT_DESIGN.md` for research studies, concept development, advanced geometry strategy and craftsmanship review. Detailed work needs `designQualityPlan` with manufacturing rationale, verification references and multiple review views. A required research-only operation blocks geometry readiness until an executable route exists.

The contract joins use scenarios and concept tradeoffs to packaging/master skeleton, industrial-design control surfaces, mechanical interfaces, loads, materials/processes, tolerance/datum/inspection plans, native joints, assembly/service steps and requirement-specific verification. The old prose function register below is a summary, not the full engineering contract.

Inspect `Design.designIntent` as well as parametric mode. Hybrid designs support local components; part and assembly intent need different dispatch. Do not silently switch a user's model to direct mode.

Current live assembly evidence covers `tools/fusion_typed/native_assembly.py` root-origin as-built revolute driving, measured occurrence transforms, pair analysis and native F3D export/reopen. It is an API fixture, not a complete bearing/retention design. Typed hole/joint/export operations in the older compiler remain refused until integrated and tested as operations.

The server is `http://127.0.0.1:27182/mcp`. If it is off, stop. `fusion_mcp_execute` runs a Python script in the open document. `fusion_mcp_read` with `queryType` `screenshot` shows the viewport.

## Function register

Write this in the job `description` before any script. `prompt-to-parametric` holds the same fields.

- Action: what moves, what stays, and what must not pass through another solid.
- Load: magnitude, direction, and the faces that carry it. A missing load is the one question when the user said the part must hold, lift, clamp, hinge under load, or seal. A shape-only request keeps the thickness they gave and leaves the load unnamed.
- Interface: each contact locates a part or carries load. Both only when the user required both.
- Motion: grounded part, moving part, and axis.
- Material: named or missing. Do not supply a modulus, a yield strength, or a safety factor from memory.
- Acceptance: motion returns to the start pose, clearance-fit pins do not overlap hole material, and every thick region names its load. Stress, deflection, and a safety factor stay unmet until a study the user asked to solve has been solved.

"Stronger" or "stiffer" asks for the load and the allowable deflection. The thickness that follows is a primary parameter the user accepts. A formula stays in the description beside the stated load, section, and modulus. It does not go in a feature expression.

## Order

1. Read the reference. Write the section list in the job `description` before a catalog row is chosen: the profile of each feature, where it sits, and what it must not be replaced by. A stated size is a callout, a STEP measurement, or a number the user gave. A photo with no callout is one question. A pixel span stays a pixel span. Open `mechanical-design-principles/sources.md` when a principle, a machine element, or a printed joint needs a source. Do not copy a table from that index into a feature.
2. Write the function register and engineering contract. Compare feasible working principles and form concepts, then derive the master skeleton, internal package, control surfaces and seam split together. Select visual direction from the product brief. Load `style-house` only when that look was requested; an unspecified product does not inherit mandatory machined finishes or decorative channels. Open `fusion-workflow` before the first detailed solid.
3. Open `fusion-section`, `fusion-joinery`, and `fusion-mechanism`.
4. Open `theory-load-path` when the part must hold, lift, clamp, hinge under load, or seal. `theory-joint-role` stays closed unless the user is deciding whether the joint shows.
5. Pick one catalog skill that is that section. A plate or a pin standing in for a barrel, a lip, a rib, or a snap is refused. A loaded pin hinge uses the hinge skill only when the user asked for a pin. A barrel row uses `print-in-place`. A snap uses `print-snap`. A living hinge uses `print-living-hinge`. Add `fusion-real-thread` only when the pin is a specified screw. A clamp that carries load uses `fusion-real-nut` or the fastener the user named. A seal uses `realistic-o-ring`. A wing opens `reverse-vehicle`, then `fusion-loft`. A loaded wing also opens `theory-load-path`. The wing stays, and a flap moves only if the user named that motion. A missing downforce is the one question when the user said the wing must carry it. One specialist after the register.
6. Build in the open document with `fusion_mcp_execute`. Lengths in the job stay millimeters. The default solid is the named section.
7. Drive the actual named joint through the specified travel and coupled states, measure the intended occurrence's `transform2`, confirm the grounded structure did not move and restore the measured home pose. Check every component pair, including zero-overlap results, and the specified functional geometry/clearances. Compare multiple views and sections with the product brief. Numerical tolerance comes from the requirement, not a universal 1 mm rule. Keep sampled motion distinct from continuous collision proof. Reopen the native archive and remeasure before a functional claim. Simulation-based claims need an actually solved and reviewed study; sourced analytical screens remain separately scoped.

A Form, mesh, surface, sheet-metal, drawing, manufacture, or electronics request also opens that one `fusion-` skill from `fusion-design`. When the request is to inspect, measure, and reverse-engineer a 3D scan or mesh (`.ply`, `.stl`, `.obj`, `.3mf`) into a parametric part, open `fusion-mesh-read`, then `fusion-mesh-reconstruct`, and verify with `fusion-capture` and mesh-to-CAD surface deviation metrology. An assembly opens `fusion-assembly`, `fusion-solids`, `fusion-capture`, and `fusion-clearance`.
