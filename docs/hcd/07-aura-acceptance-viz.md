# Aura acceptance: animated Paper2D bay

Training fiction. Port alongside [../aura-handoff/acceptance.md](../aura-handoff/acceptance.md).

## Layer stack

- [ ] Z-order matches `bay-stage-contract.json` `layerOrder`
- [ ] Hangar shell swaps for fighter / heavy / heli
- [ ] Hero fuselage uses transparent PNG; no baked hangar

## Rigged flipbooks

- [ ] Aircraft parts support closed/open for canopy and `panel_{zone}`
- [ ] Crew supports idle, walk, inspect, tablet, tool, celebrate
- [ ] GSE supports offscreen, arrive, work, depart for checklist keys
- [ ] Markers use unchecked → found → working → verified

## Action binding

- [ ] `zoneKnown` sets marker found and focuses hotspot
- [ ] Equipment node plays GSE arrive then work at zone
- [ ] Task node walks crew to zone and opens matching panel
- [ ] Parallel ready spawns or activates crew lane B
- [ ] Job cleared sets marker verified and holds frame into AAR
- [ ] Wrong call triggers interrupt without full arrive replay

## Timing and accessibility

- [ ] Walk / action / arrive budgets within contract ms ranges
- [ ] Reduced motion snaps to stills
- [ ] Player can open menu during anim without soft-lock

## Safety

- [ ] Panel overlays are not clickable
- [ ] Anim captions contain no banned procedural terms
- [ ] Training banner visible on bay screens
- [ ] Mission connect never changes maintenance score

## Progressive complexity

- [ ] Practice job omits far GSE clutter
- [ ] Red X parallel enables lane B only when rules say parallel

## Contract freshness

- [ ] `npm run export:aura` regenerates `logic-contract.json`, `sme-review.csv`, and `bay-stage-contract.json`
