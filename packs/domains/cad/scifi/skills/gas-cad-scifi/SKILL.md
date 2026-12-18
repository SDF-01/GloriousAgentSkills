---
name: gas-cad-scifi
description: Use for /gas-cad-scifi. Use when designing, modelling, or detailing anything sci-fi in Fusion 360, other CAD, or Blender. Loads the standing hard-surface doctrine (Hard Sci-Fi Functionalism, Used Future, NASA-punk, Cassette Futurism, Real Robot mecha), the six-pass build method, default numbers, and routes to the 30 gas-cad-scifi skills.
---

# /gas-cad-scifi: sci-fi hard-surface doctrine

This is the house style for every CAD and Blender design. It applies unless the user turns it off for a task. It is engineering-led sci-fi: machines that look built, maintained, and plausible, with detail that explains how they work.

## The doctrine in ten lines

1. **Function shapes form.** Every cut, seam, vent, bolt, and light answers "what does this do?" (`gas-cad-scifi-functional-logic`).
2. **Big, medium, small.** Read the primary mass at 10 m, the secondary panels at 2 m, the tertiary detail at arm's length (`gas-cad-scifi-shape-language`).
3. **Rest areas matter as much as detail.** Leave 30 to 50 percent of visible surface calm. Detail clusters at joints, edges, and transitions (`gas-cad-scifi-greeble-density`).
4. **Chamfer over fillet.** Primary edges get angled cuts and clipped octagonal corners; small fillets only soften the chamfer edges (`gas-cad-scifi-chamfer-grammar`).
5. **Layers, not lumps.** Inner frame, functional core, outer skin, armor plates. Each layer shows at the gaps of the one above (`gas-cad-scifi-layered-plating`).
6. **Seams are real.** Panels split with real gaps, overlap, and fasteners where they would be serviced (`gas-cad-scifi-panel-splitting`).
7. **Scale cues sell size.** Handles, bolts, labels, and hatches are human-sized and reveal how big the object is (`gas-cad-scifi-hatches-handles`).
8. **Limited palette, structural color.** One base, one secondary, one accent, plus emissive used as information (`gas-cad-scifi-materials-color-wear`).
9. **Readable silhouette first, detail last.** If the outline is weak, detail will not save it (`gas-cad-scifi-silhouette`).
10. **Original work.** Borrow principles from the references, never a franchise's exact design.

## The six-pass method

Run these in order. Do not detail before pass 3 is approved.

| Pass | Goal | Skills |
|---|---|---|
| 1. Brief | Branch, function, scale, backend, output (render, game, print) | `gas-cad-scifi-style-dial`, `gas-cad-scifi-functional-logic` |
| 2. Blockout | Primary masses and silhouette from simple solids | `gas-cad-scifi-blockout`, `gas-cad-scifi-silhouette` |
| 3. Secondary forms | Chamfers, cuts, step-downs, plate layering | `gas-cad-scifi-chamfer-grammar`, `gas-cad-scifi-boolean-cutting`, `gas-cad-scifi-layered-plating`, `gas-cad-scifi-recess-inset` |
| 4. Panelization | Seams, gaps, removable parts, armor | `gas-cad-scifi-panel-splitting`, `gas-cad-scifi-armor-plates` |
| 5. Tertiary detail | Accessorize with the detail vocabulary | `gas-cad-scifi-greeble-density` plus one or two detail skills |
| 6. Finish | Color, markings, wear, lights, render or print prep, critique | `gas-cad-scifi-materials-color-wear`, `gas-cad-scifi-markings-decals`, `gas-cad-scifi-render-presentation`, `gas-cad-scifi-printable`, `gas-cad-scifi-critique` |

Archetype skills set defaults for the subject: `gas-cad-scifi-architecture-corridors`, `gas-cad-scifi-weapons-props`, `gas-cad-scifi-vehicles`, `gas-cad-scifi-mechs`.

## Default numbers (tune per part, state when you deviate)

- Detail ratio by area: about 60 percent primary surface, 30 percent secondary features, 10 percent tertiary detail.
- Primary chamfer: 8 to 15 percent of the local wall or block thickness. Secondary chamfer about half of that. Edge fillet on chamfer edges: 0.2 to 0.5 mm at print scale, enough to catch a highlight.
- Panel gap: 0.3 to 1.0 percent of the panel's long dimension (0.4 to 0.8 mm on a 100 mm print part). Gaps stay constant along a seam.
- Step-down depth for recesses: 1 to 3 times the panel gap; raised pads the same.
- Repeating features in odd counts (3, 5, 7) unless function dictates even.
- Clipped-corner angle: 45 degrees by default; 30 or 60 degrees as a deliberate accent, not a mix of all three on one part.
- Palette: base 60 percent, secondary 30 percent, accent 10 percent or less; emissive under 3 percent of visible surface.

## Backend notes

- **Fusion 360**: sketch-driven, parametric. Use User Parameters for chamfer sizes, gaps, and detail counts so the style scales. Bodies for each panel or plate; components when parts move or print separately. Timeline groups named by pass.
- **Blender**: non-destructive modifier stacks (Bevel, Boolean, Mirror, Array, Solidify, Weighted Normal). Cutters in a hidden collection. Apply only at export. Name objects by function (`hatch_L_upper`, not `Cube.023`).

## Deliverable per task

State: branch chosen, primary function story (two lines), passes completed, which detail skills were applied and where, any assumptions about sizes, and the critique result.

## Checklist

- [ ] Branch chosen and stated
- [ ] Blockout silhouette approved before detail
- [ ] Every tertiary detail has a stated function
- [ ] Rest areas left; detail clustered at joints and transitions
- [ ] Chamfer, gap, and palette numbers consistent across the model
- [ ] Original design, no copied franchise geometry or logos
- [ ] `gas-cad-scifi-critique` run before calling it done

## Sources

- Used Future: https://en.wikipedia.org/wiki/Used_future
- Hard science fiction: https://en.wikipedia.org/wiki/Hard_science_fiction
- Cassette futurism: https://en.wikipedia.org/wiki/Cassette_futurism
- Real robot genre: https://en.wikipedia.org/wiki/Real_robot
- Greeble: https://en.wikipedia.org/wiki/Greeble
- Blender modifiers: https://docs.blender.org/manual/en/latest/modeling/modifiers/index.html
- Autodesk Fusion help: https://help.autodesk.com/view/fusion360/ENU/
