# Phrase to feature tree

Use this while classifying a sentence. The job runner rebuilds the left-hand shapes. The right-hand column is the feature to write, or the reason to stop.

## Solids

| The user says | Feature tree |
| --- | --- |
| plate, panel, blank, cover, base plate | One `extrude`. Rectangle on `Front`. `depth` is thickness. `centered: true` unless a corner sits on the origin. |
| disk, puck, washer face, round pad | One `extrude`. Circle. `depth` is thickness. |
| pin, dowel, shaft, standoff, axle | One `extrude`. Circle on `Top`. `depth` is length. Growth is +Y. |
| tube, bushing, collar, spacer, sleeve | One `revolve`. `axis: "vertical"`, `angle: 360`. Rectangle `x` is inner radius, `width` is wall, `height` is length, `centered: false`. Inner radius `0` is a solid cylinder. |
| stepped shaft, shoulder bolt shank | One revolve part per diameter. Concentric mates and coincident shoulders in the assembly. One revolve cannot carry a stepped profile. |
| L-bracket, angle, bent plate | Two rectangle parts. Mate the leg end to the other plate's face. A polygon extrude is rejected. |
| U-channel, clevis, three-wall cover | One rectangle part per wall, then mates. Record the intent in the assembly description. |
| rib, fin, gusset on a plate | A separate rectangle part, mated, when the user accepts a split. A second extrude in the same part stays a separate body. |
| hub on a link, ear, round end | Same extrude as the web. Extra circle profiles with `"boss": true`. The hole is another circle at that center without `boss`. |
| pulley, wheel, flange with a bore | Circle extrude plus a smaller circle at the origin for the bore. |
| open box, enclosure without a lid | Rectangle extrude, then `shell` with `removeFace` on the open side. Openings that are through circles on the same plane go in before the shell. |
| pocket, blind hole, counterbore, countersink | Unsupported as a cut. Model the through drill only when the user accepts that, and write the pocket in the description. |
| slot, obround hole | Unsupported. Do not emit `shape: "slot"`. |
| hex, triangle, custom outline, flange with a noncircular profile | Unsupported. Do not emit `shape: "polygon"`. |
| swept handle, pipe along a path, cable, loft, transition | Unsupported in the job. `solidworks-realistic-cad` only after the user accepts an imported body. |
| thread, tapped hole, cosmetic thread | Circle at the tap-drill or clearance diameter from `solidworks-holes`. Thread callout in the part description. No helix. |
| gear, sprocket, bearing, flange standard | Unsupported as a native feature tree. Warehouse solids from build123d are imported bodies. |
| fillet, round, radius | `fillet` after the solid and holes. `radius` is a parameter. Stay under half the thinnest wall. |
| chamfer, edge break | `chamfer` with `distance`. Ask when the distance was not stated. |
| sharp, no radii | Omit fillet and chamfer. |

## Holes and patterns

| The user says | Feature tree |
| --- | --- |
| four holes, one in each corner | One `cut`, `end: "throughAll"`, four circle profiles. |
| hole inset, edge distance, from the edge | Parameter `holeInsetX` or `holeInsetY`. Center expression `width / 2 - holeInset`. |
| on a bolt circle, PCD, equally spaced | Parameter `boltCircleDiameter` and `holeCount`. Centers are expressions of that diameter. Ask the count when the sentence omits it. |
| centered hole, on axis | Circle with `x` and `y` omitted or `0`. |
| clearance for M6, close fit, loose fit | `solidworks-holes`. Normal series unless close or loose is named. The diameter is still its own parameter. |
| tapped M6, M6 thread | Tap drill as the circle. Callout `M6 x 1` in the description. |
| hole through the side, hole on the thickness face | Unsupported. The folded cut must use the extrude plane. |
| pattern, linear pattern, mirror | Repeat circle profiles. There is no pattern feature type. |

A hole center must remain at least half the diameter inside the profile. If the inset violates that, the claim is inconsistent: ask, and do not shrink the hole silently.

## Assemblies

| The user says | Feature tree |
| --- | --- |
| stacked plates | Separate parts. One `fixed`. Coincident on the facing planes, then concentric on a shared hole. |
| pin in a hole | Pin part plus the holed part. Concentric on the cylinders, coincident on a face or a distance for insertion depth. |
| two legs of an L | Two parts. Coincident of one edge face to the other plate face, then a second mate for the remaining rotation. |
| left and right, mirrored pair | Two component instances or two parts. Write both trees. Do not emit a mirror feature. |
| welded together, one piece | Still separate trees if the runner cannot union them. Say the assembly is the design record and the bodies are not a single SolidWorks body. |

Mate types and entity fields stay in `solidworks-assemblies`. Placement numbers get the component near the pose. Mates are the constraint of record.

## Units and drawing language

| The user says | Action |
| --- | --- |
| mm, millimeter | `"units": "mm"` |
| inch, in, " | `"units": "in"`. Keep the stated numbers. Do not convert them into millimeters. |
| mixed units | missing until one job unit is chosen |
| scale 1:2, NTS | Dimension callouts are the model sizes. Paper size and pixel size are not. |
| ±, tolerance, fit class | Model the nominal. Copy the tolerance into the description. Do not invent a datum or a feature control frame. |
| reference dimension, REF, ( ) | derived or informational. Do not add a second driving parameter for it. |

## What stays editable

A translation is parametric when all of these are true:

- Changing `plateWidth` changes the rectangle and every hole expression that mentions it.
- Changing `holeDiameter` changes every circle in that pattern and no unrelated boss.
- Changing `thickness` changes extrude `depth` or shell `thickness`, whichever the sentence named.
- Fillet `radius` and chamfer `distance` are parameters, so a later "make the round 2 mm" is an edit, not a new solid.
- Part and feature names in the reply match the job, so the user can point at `BoltHoles` and ask for a change.

A baked literal in four hole coordinates fails this test even if the solid looks right.
