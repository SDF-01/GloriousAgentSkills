---
name: fritzing-breadboard-harness
description: >-
  Builds a functional Fritzing project: the specified parts, connected nets,
  a code-view program, and a simulation run that must pass. Use when creating
  or fixing a Fritzing sketch, breadboard, .fzz, code view, or simulator run.
---

# Fritzing breadboard harness

A sketch is not done because the file opens. It is done when the breadboard view shows a breadboard, and every wire ends on a pin or a hole.

Hand-written pin coordinates are not a connection. Fritzing replaces connector positions from the part SVG on load. Wires that were aimed at guessed coordinates land in empty grid. The failed `pi-cv/fritzing/pi-cv-neopixel.fzz` did this: Raspberry Pi and NeoPixel loaded, three wires floated, and there was no breadboard.

## Order of work

1. Write `project.spec.json` before any sketch XML. The Pi project spec is `pi-cv/fritzing/project.spec.json`.
2. Select only the `moduleId` values in that spec. Raspberry Pi 3 is not Raspberry Pi 4B.
3. Put the spec's breadboard in breadboard view.
4. Connect every spec net, pin to pin or through holes on one breadboard bus. Read bus ids from the part `.fzp`. Do not invent them.
5. Generate the code-view program named in `spec.code.bundle`. It must contain every `mustContain` string. Put it in the `.fzz` and point `<programs>` at it.
6. Run the validator with `--spec` and `--parts`. The python simulation command must exit 0.
7. Open the sketch, look at breadboard view, and apply the visual gate.
8. If the picture or the command fails, stop. Do not nudge coordinates. Rebuild from a file Fritzing has saved.

## Netlist

Write this before editing XML. One row per net.

| Net | From part | From connectorId | To part | To connectorId |
| --- | --- | --- | --- | --- |
| 5V | Raspberry Pi 4B | connector1 | NeoPixel | connector15 |

`connector1` on `raspberry-pi-4B_1` is header pin 2, 5V. Read the `.fzp` before using any other id. Breadboard holes use layer `breadboardbreadboard`. Look up hole ids in `fritzing-parts/core/breadboard.fzp` or `halfBreadboard.fzp`. Do not guess row letters.

Required breadboard module ids, use one:

- `BreadboardModuleID` (full)
- `HalfBreadboardModuleID`
- `HalfMinusBreadboardModuleID`
- `MiniBreadboardModuleID`
- `TinyBreadboardModuleID`

## What a connection is

A wire is one `WireModuleID` instance. In breadboard view it has two connectors. Each connector has one `<connect>` to the other part, and that part connects back to the wire. Both directions are required.

A wire between two modules, with no breadboard, is not a breadboard circuit. Power and ground for a Pi harness go to breadboard rails or to holes in the same column as the part leg.

## Do not

- Do not declare success from XML `<connect>` tags alone.
- Do not compute pin pixels from SVG viewBoxes and treat that as placement.
- Do not ship a sketch whose breadboard view is only parts on an empty grid.
- Do not leave the original untitled Fritzing window as the result. Open the sketch file that was validated.

## Visual gate

After the script prints `STRUCTURAL OK`, open the `.fzz` and look at breadboard view. Reject the sketch if any of these are true:

- No breadboard is visible.
- A wire ends on empty grid.
- A wire stops short of the header pin or the breadboard hole.
- A part floats away from the breadboard with no wire touching it.
- Labels pile up in a corner instead of sitting on their parts.

Save from Fritzing after it loads, then run the script on the saved file. Fritzing's saved coordinates are the ones that match the picture.

## Code view

Fritzing's code view is the `<programs>` block in the sketch, plus the source file stored inside the `.fzz`:

```xml
<programs>
    <program language="Python">pi_cv_neopixel.py</program>
</programs>
```

Generate that file from the netlist. For this project it must detect the target color and drive the NeoPixel on GPIO 18. An empty editor tab is a failure.

## Simulation

`simulate.engine` is `python` or `fritzing`.

Use `python` for the Raspberry Pi 4B and the Adafruit NeoPixel breakout. Neither `.fzp` contains a `<spice>` model, so Fritzing's Simulate button cannot run them. The python command must exit 0. For this project that command is `uv run pytest` in `pi-cv`.

Use `fritzing` only when every non-breadboard part in the spec has a `<spice>` block. The validator rejects a Pi or NeoPixel sketch that claims the fritzing engine.

## Script

```bash
python .cursor/skills/fritzing-breadboard-harness/scripts/validate_sketch.py pi-cv/fritzing/pi-cv-neopixel.fzz --spec pi-cv/fritzing/project.spec.json --parts "C:/Program Files/Fritzing/fritzing-parts"
```

Exit code 1 means the project is not functional yet. `STRUCTURAL OK` still requires the visual gate. The script cannot see the canvas.
