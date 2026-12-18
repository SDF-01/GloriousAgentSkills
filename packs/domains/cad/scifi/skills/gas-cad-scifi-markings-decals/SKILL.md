---
name: gas-cad-scifi-markings-decals
description: Use for /gas-cad-scifi-markings-decals. Use when adding warning labels, hazard stripes, chevrons, stencil numbers, model codes, microtext, and logos to a sci-fi design, following real safety-label logic, and applying them as embossed geometry in Fusion 360 or decals in Blender.
---

# Markings and decals: the voice of the machine

Reference: "SPR-A30", "STEP ////", "INTGR.DG//", "WARNING" plates on the mech, chevrons on the knees, "SY TECH" on the corridor beam.

## Marking types

| Type | Purpose | Placement |
|---|---|---|
| Model code | Identity (letters plus digits, e.g. "KR-7C") | Flat side of the main body, near focus |
| Unit number | Mass production | Shoulders, doors, large plates |
| Warning plate | Hazard | Hot, moving, high-voltage, lifting points |
| Chevron and arrow | Direction, step, open | Knees, hatches, steps, intake |
| Hazard stripes | Danger zone | Edges, pinch points, ramp lips |
| Instruction microtext | Service info | Near hatches, connectors |
| Maker mark | Fictional manufacturer | Once, small |

## Rules

- Original names only. Invent fictional manufacturers and codes; do not use real brands or franchise logos.
- Typeface: condensed sans or stencil, uppercase, wide letter spacing for headers.
- Sizes in three steps; largest is the model or unit code.
- Text aligns to panel edges and sits inside a pocket, plate, or open rest area, never across a seam.
- Use real safety colors: yellow and black for hazard, red for danger and stop, blue for mandatory, green for safe.
- Text and markings are 5 to 10 percent of panels at most; they decorate the rest areas without cluttering them.

## Fusion 360

- Sketch Text, then Emboss (Emboss or Deboss 0.2 to 0.5 mm) on curved faces, or Extrude on flat ones.
- Decal (Insert > Decal) for renders with PNG artwork.

## Blender

- Floating decal planes slightly above the surface with alpha (game style), or Shrinkwrap plus Displace for curvature.
- Text object, convert to mesh, Boolean for real embossing.
- Hazard stripes: a stripe texture mapped along an edge band with a dedicated UV.

## Checklist

- [ ] Original codes and makers, no real brands
- [ ] Each marking has a type and a reason
- [ ] Three text sizes, aligned to panels, not across seams
- [ ] Safety colors used correctly
- [ ] Emboss depth printable or decal clean

## Sources

- ISO 3864 safety colours and signs: https://www.iso.org/standard/51021.html
- Hazard symbol: https://en.wikipedia.org/wiki/Hazard_symbol
- Stencil typeface: https://en.wikipedia.org/wiki/Stencil
- Autodesk Fusion help (Emboss, Decal): https://help.autodesk.com/view/fusion360/ENU/
