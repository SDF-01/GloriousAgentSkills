---
name: gas-cad-scifi-style-dial
description: Use for /gas-cad-scifi-style-dial. Use when choosing which sci-fi branch a design belongs to (NASA-punk, Used Future, Hard Sci-Fi Functionalism, Cassette Futurism, Real Robot mecha, Atompunk, Clean Sci-Fi, Biomech) and turning that choice into concrete modelling settings.
---

# Style dial: pick the branch, then set the knobs

The branches share one engine (functional hard surface) and differ in a few dials. Pick one primary branch and at most one secondary. State it in the brief.

## The branches

| Branch | Core idea | Form | Surface | Color | Detail |
|---|---|---|---|---|---|
| Hard Sci-Fi Functionalism | Physics and maintenance explain everything | Blocky, chamfered, honest structure | Clean to lightly used | Neutral greys, one safety accent | Radiators, structure, service points |
| NASA-punk | Near-future aerospace | Modular boxes, trusses, cylinders | Thermal blanket, white paint, foil | White, grey, black, safety orange | Labels, switches, connectors, handrails |
| Used Future | Machines as worked equipment | Asymmetric repairs, add-ons | Grime, chips, grease, patches | Faded industrial paint | Bolted-on fixes, hoses, stencils |
| Cassette Futurism | 1970s and 80s tech pushed forward | Chunky boxes, big radii on plastic, wedges | Textured plastic, matte paint | Beige, grey, amber, green phosphor | Toggle switches, CRT bezels, keypads |
| Real Robot mecha | Military machine logic for robots | Inner frame plus armor plates | Painted armor, exposed frame | Olive, grey, white with accent | Pistons, hatches, unit numbers, chevrons |
| Atompunk | 1950s atomic optimism | Rounded, finned, streamlined | Chrome, enamel | Pastel and chrome | Dials, vacuum-tube domes, rivets |
| Clean Sci-Fi (Cyberprep) | Consumer-product future | Seamless, large surfaces | Gloss white polymer | White, black glass, one emissive | Hidden fasteners, few precise lines |
| Biomech | Machine grown from anatomy | Ribbed, tendon-like, organic flow | Wet, sinew, bone | Desaturated flesh, black | Ribs, vertebra repeats, cabling as muscle |

The user's reference set sits at **Hard Sci-Fi plus Real Robot**, with **Clean** for weapons (white rifle) and **Cassette** for vehicles (wedge cars). Default to that blend.

## Dials to set in the brief

1. **Facet vs curve** (0 to 10): 7 for the default blend. Clean Sci-Fi drops to 3, Atompunk to 2.
2. **Detail density**: low, medium, high. Default medium; mechs high.
3. **Wear**: pristine, used, battered. Default used for mechs and environments, pristine for hero props.
4. **Symmetry**: strict, near (small asymmetric add-ons), broken. Default near.
5. **Emissive**: none, indicator, feature. Default indicator; mechs and rifles may use feature.
6. **Era cue**: digital (flat screens), analog (switches, dials), mixed.

## Workflow

1. Read the object's job and setting.
2. Pick the primary branch from the table; add a secondary only if it adds one clear trait.
3. Write the six dial values.
4. Translate to settings: chamfer vs fillet ratio, panel gap, palette, wear level (see `gas-cad-scifi-chamfer-grammar`, `gas-cad-scifi-materials-color-wear`).
5. Keep the dial values fixed for the whole model.

## Pitfalls

- Mixing three branches gives noise. One primary, one secondary at most.
- Clean Sci-Fi without precise proportions looks like a blank placeholder.
- Used Future wear on a part whose story is factory new.

## Checklist

- [ ] One primary branch, at most one secondary
- [ ] Six dials written down
- [ ] Settings derived from the dials and applied model-wide

## Sources

- Used Future: https://en.wikipedia.org/wiki/Used_future
- Cassette futurism: https://en.wikipedia.org/wiki/Cassette_futurism
- Retrofuturism and atompunk: https://en.wikipedia.org/wiki/Retrofuturism
- Real robot: https://en.wikipedia.org/wiki/Real_robot
- Biomechanical art (H. R. Giger): https://en.wikipedia.org/wiki/H._R._Giger
