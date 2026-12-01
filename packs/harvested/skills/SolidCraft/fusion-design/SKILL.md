---
name: fusion-design
description: >-
  Models a design in the open Fusion 360 session through the Fusion MCP. Use
  only when the user asked for Fusion or Fusion 360. Opens one workspace skill
  the catalog names.
disable-model-invocation: true
---

# Fusion design

Track: Fusion 360. The harness opens this file only after the user names Fusion. Do not run `swa.cmd` or `f360.cmd` for that request. Open one workspace skill and no others from this group.

The server is the one Fusion exposes at `http://127.0.0.1:27182/mcp`. List the live tools before any geometry. The tools in this session are:

- `fusion_mcp_execute` with `featureType` `script` runs Python in the active document. The script text goes in `object.script`.
- `fusion_mcp_read` with `queryType` `screenshot` returns the viewport. `direction` can be `iso-top-right` or `current`.
- `fusion_mcp_update` undoes or redoes the last operation.
- `fusion_mcp_electronics_read` reads an open electronics document.

If that server is off, stop. Do not build a stand-in box.

## Ask

One missing size, file, tool, load, or rule name is one question. A photo is not a millimeter. Do not invent the base width.

## Which skill

- Before any solid: `fusion-workflow`, then `fusion-section`, `fusion-joinery`, and `fusion-mechanism`. After every script: `fusion-capture`.
- A profile that must rebuild from a parameter: `fusion-sketch`. A symmetric part, only after the user says so: `fusion-mirror`.
- The part the catalog names: open that skill and follow its Fusion section for the solid, the sizes, and the contacts.
- A solid, a sketch, a clevis, or a bent link: stay in this file, then open `fusion-assembly` when more than one component moves.
- A modeled thread: `fusion-real-thread`. A hex nut: `fusion-real-nut`.
- A sweep: `fusion-sweep`. A coil or helix: `fusion-coil`. A hole, counterbore, countersink, or tapped hole: `fusion-hole`. A pattern: `fusion-pattern`.
- A wing, spoiler, or blade: `fusion-loft`. A skin the solid loft cannot build: `fusion-surface` after the user accepts it.
- A STEP assembly of plates and holes: `fusion-step-read`. The file is the body. Rebuild from the report.
- A T-spline cage: `fusion-tspline`. A TSM file the user supplied: `fusion-form`.
- A Form body: `fusion-form`.
- A mesh: `fusion-mesh`.
- A patch, boundary, or thicken: `fusion-surface`.
- Sheet metal: `fusion-sheet-metal`.
- Components and joints: `fusion-assembly`, then `fusion-solids` and `fusion-clearance`.
- A drawing: `fusion-drawing`.
- A manufacturing setup: `fusion-manufacture`.
- A simulation study: `fusion-simulation`.
- A board: `fusion-electronics`.

## Build

Write the arrangement in `jobs/<name>.json` before features exist: count, contacts, shared axis, left and right, role colors, notes, and which part moves.

Then run Python in the open Fusion document. A sketch may be a polygon, a slot, or another closed profile. A part may have more than one feature. A clevis, a bent link, and several joints are modeled as those parts. A cylinder or a ring cannot stand in for the section `fusion-section` named.

## Check

After each part, read a viewport screenshot and compare it to the picture. The first check is one grounded component and one joint. A Fusion assembly also runs `fusion-clearance`. Add the next part only after the image matches and that script passes. A screenshot alone does not pass a part that floats or intersects.

A rectangular box and a plane named Datum is a failed linkage. Script success does not override the screenshot.
