# Specialist bay + chrome redesign (Wave A)

## Goal
Replace generic web-card hangar/debrief chrome with a continuous bay console look, and place real specialist character packs at realistic stations on the nose-left F-15EX hangar jet.

## Assets imported
Source zips from Downloads → `Game Assets/visuals/specialists/{crew_chief,avionics,fuels,ndi,egress}/` (4-frame strips, 256×320). Synced to `public/specialists/`.

| Pack | AFSC mapping | Bay station (nose-left) |
|---|---|---|
| crew_chief | Crew codes | Nose / gear (~x108, face right) |
| avionics | Fighter avionics | Cockpit AV (~x148) / aft AV if zone engine/tail |
| egress | 2A6X3 | Canopy / seat (~x162) |
| fuels | 2A6X4 | Mid fuel / wing (~x220–248) |
| ndi | 2A7X2 | Wing / engine / tail NDI |
| (pending) electrical | 2A6X6 | Left gen / engine (~x318) until pack arrives |
| (pending) hydraulics | 2A6X5 | Stub station between fuel and gen (~x264, face left) |
| (pending) propulsion | 2A6X1 | Stub station forward of gen (~x292, face left) |

## Code landed
- `specialist-packs.ts`, `specialist-stations.ts`, `specialist-load.ts`
- SortieScene loads packs; specialists stand at station X; crew chief uses pack when present
- Instrument tape header, docked radio plate, bay aperture, console grooves
- Recover/debrief scenes preload specialist packs; crew chief parks at nose on recover bay

## Still open for Freebuff
1. Electrical pack; hydraulics / propulsion sprites (bay station stubs already exist: `stationForHydraulics()` ~x264, `stationForPropulsion()` ~x292, both face left, ordered fuels < hydraulics < propulsion < electrical)
2. Manual play: teaser → recover → hangar inspect → specialist walk-on at gen station
3. Optional hangar floor props tied to active shop (tool carts at station X)

## Product locks
Mackey F-15EX-only playable. Training fiction only.
