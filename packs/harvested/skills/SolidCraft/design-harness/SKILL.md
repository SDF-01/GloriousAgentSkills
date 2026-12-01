---
name: design-harness
description: >-
  Turns a plain request into a design job by reading one catalog skill at a time and running one builder. SolidWorks uses swa.cmd. Fusion 360 uses the live Fusion MCP when the user names Fusion.
  When the harness chose Fusion, follow the Fusion section.
---

# Design harness

The user describes the part or product in plain language. This skill picks the other skills. It does not add a Python COM session. Chat and the console share `jobs/<name>.json`.

SolidWorks is the default builder. `swa.cmd` runs that job. If the user says Fusion or Fusion 360, open `fusion-harness` and stop. Do not continue this loop. Do not run `swa.cmd` or `f360.cmd` for that request. SolidWorks feature limits do not describe the Fusion build. Fusion feature limits do not describe the SolidWorks build. If that server is off, stop. Do not build a stand-in box.

Specialist skills stay on disk and are read when a catalog row names them. Do not load every skill in `.cursor/skills`.

## Route

```mermaid
flowchart TD
  startNode[User request]
  target[Choose builder]
  classify[Classify the request]
  job[Write jobs json]
  swa[swa.cmd run]
  fusionMcp[Fusion MCP]
  report[Open model and screenshot]
  startNode --> target
  target --> classify
  classify --> job
  target -->|SolidWorks| swa
  target -->|Fusion 360| fusionMcp
  swa --> report
  fusionMcp --> report
```

Classify the request once.

- Check an existing job: `swa.cmd report` and `verify-report`. Do not rebuild.
- One part: `prompt-to-parametric`, one catalog row, and `solidworks-design`.
- Assembly: those, plus `solidworks-assemblies`, `asm-tree`, `asm-skeleton`, `asm-sequence`, the one joint skill the catalog names, and `asm-check`.
- Printed: add `print-process` and the one print joint only when the user said 3D printed. A snap, a living hinge, or a print-in-place hinge uses that print skill as the section.
- A named look: one `school-` or `style-` skill. No named look means `style-house`. House style does not replace a reference section. When a reference or a product is attached, also open the one `theory-`, `form-`, or `style-` skill whose solid change the section needs. A brief, a concept, or a stage review still loads one of those skills. A part that must hold, lift, clamp, hinge under load, or seal also opens `theory-load-path`. Leave the rest of that group closed.
- Fusion or Fusion 360: open `fusion-harness` and stop. Do not run the steps below.
- A car, a Formula 1 style part, or a reverse-engineered vehicle: `reverse-vehicle`, then `vehicle-layout`. Open `vehicle-corner` for a corner, or `wing-loft` for a wing with closed sections. Open `vehicle-aero` only when that loft rejects the shape and the user accepts a STEP body. A Fusion wing opens `fusion-harness`, then `fusion-loft`.

One missing size is one question. Do not invent it. One validate and one run, on the builder this request chose. `verify-report` is the only check after the run. Read another `verify-` skill only when `verify-report` names that failed claim.

## Function register

Write this in the job `description` before features. `fusion-harness` uses the same fields.

- Action: what moves, what stays, and what must not pass through another solid.
- Load: magnitude, direction, and the faces that carry it. A missing load is the one question when the user said the part must hold, lift, clamp, hinge under load, or seal. A shape-only request keeps the thickness they gave and leaves the load unnamed.
- Interface: each contact locates a part or carries load. Both only when the user required both.
- Motion: grounded part, moving part, and axis.
- Material: named or missing. Do not supply a modulus, a yield strength, or a safety factor from memory.
- Acceptance: motion returns to the start pose, clearance-fit pins do not overlap hole material, and every thick region names its load. Stress, deflection, and a safety factor stay unmet until a study the user asked to solve has been solved.

## Loop

1. Restate the request in one sentence. Ask one question only when a missing size, material, fit, or load would change the solid.
2. Load `prompt-to-parametric`. When the user attaches a picture, a STEP, or a product reference, also read `prompt-to-parametric/image-reading.md` and write the section list before a catalog row is chosen: the profile of each feature, where it sits, and what it must not be replaced by. A stated size is a callout, a STEP measurement, or a number the user gave. A photo with no callout is one question, not an invented envelope. A pixel span stays a pixel span. Write the arrangement (count, contacts, shared axis, left and right, role colors, notes, and motion) before features exist. Skip this when the request is only a check of an existing job. Write the function register in the job `description` before features: action, load, interface, motion, material, and acceptance. A missing load is the one question when the part must hold, lift, clamp, hinge under load, or seal. "Stronger" or "stiffer" asks for the load and the allowable deflection. The thickness that follows is a primary parameter the user accepts. Open `theory-load-path` for that loaded part. When a reference or a product is attached, also open the one `theory-`, `form-`, or `style-` skill whose solid change the section needs. Leave the rest of that group closed.
3. Find one row in `vibecad-catalog/catalog.md` that is that section. Read that skill file and no others from the same prefix. If the nearest row is a plate or a pin standing in for a barrel, a lip, a rib, or a snap, refuse that row and build the real section. House style does not replace the section. A printed body keeps the reference edge.
4. Write `jobs/<name>.json` with `solidworks-design`. An assembly also loads the assembly skills named above. Placement is the finished pose. Mate the current component before adding the next one. Use `aligned` or `antiAligned`. A first mechanism test is one fixed base and one hinge.
5. Run `swa.cmd validate`, then `swa.cmd run`. `run` shows each feature in SOLIDWORKS and leaves the files open. Read `output/<job>/build-report.json`, or run `swa.cmd report jobs/<name>.json`.
6. Look at the open assembly, then load `verify-report`. A match requires `Success`, every stated claim met, no extra geometry, each named document `saved`, and part size equal to maximum minus minimum on the correct axis of the six `Bounds` values. Assemblies have no bounds. A created mate is not a solved pose. If the report says a component left its placed pose, the build failed. `Parameters` in the report is a copy of the job, so it is not a measurement. Say met, unmet, extra, or unverified. Do not call a SolidWorks screenshot a match. Do not claim color, a free spin, a 90 degree cross, or an interference result from the report.

Stop when the SolidWorks runner cannot build the shape. Name the gap. A fork, a cross, a U-slot, or engraved text is not replaced by a pile of plates and pins in SolidWorks. Offer a pin, a bolt, separate plates, or a STEP file only as a substitute the user can accept. Fusion models those shapes in the live session.

`style-review`, `art-critique`, `flow-aesthetic-qa`, and `flow-channel-review` feed `verify-report`. They are not a second pass.

## Console

From the repository folder:

```text
swa.cmd status
swa.cmd skills
swa.cmd validate jobs/<name>.json
swa.cmd run jobs/<name>.json
swa.cmd report jobs/<name>.json
swa.cmd open output/<name>/<file>.step
```

Fusion uses the MCP server Fusion already exposes at `http://127.0.0.1:27182/mcp`. The tools are `fusion_mcp_execute`, `fusion_mcp_read`, `fusion_mcp_update`, and `fusion_mcp_electronics_read`.

`status`, `skills`, `validate`, and `report` do not open SOLIDWORKS. `run --close` saves and closes the documents.

## Fusion

A Fusion request opens `fusion-harness` and stops. Do not run this SolidWorks loop for that request.
