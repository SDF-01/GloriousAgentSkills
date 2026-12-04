# Unreal acceptance suite (from Phaser Vitest)

Training fiction only. Port these as Unreal automated or checklist tests. Source: `tests/rules/*`, `tests/game/*`, `tests/export/*`.

## Catalog and content

- [ ] Catalog validation returns zero errors (`validateCatalog`)
- [ ] Each of the seven picker airframes has ≥ 24 jobs
- [ ] Every job has `smeReview: required`
- [ ] Every job has ≥ 2 nodes and exactly one primary
- [ ] Equipment nodes use AGE code; AGE is never on the airframe roster
- [ ] Banned procedural terms are absent from job copy (`validate.ts`)
- [ ] C-130 cargo jobs never call munitions / armament shops
- [ ] Surveillance / helicopter categories do not inject cargo-ramp copy on non-cargo jobs

## Rules and scoring

- [ ] Support task awards 1,000; final task 5,000; completion 10,000
- [ ] Wrong call keeps the player on the step (free retry; score never decreases)
- [ ] Practice / introduction never submits a score
- [ ] Completing all nodes clears the job and opens AAR

## Hangar UX

- [ ] Zone confirmation moves finding marker unchecked → found
- [ ] Active task shows working; cleared job shows verified
- [ ] Named GSE labels resolve (Dash-60, R-11, hyd mule, nitrogen, ladder, toolbox)
- [ ] POL vs Fuels and Supply vs Tool Room copy remain distinct
- [ ] Hangar kind: fighter / heavy / heli matches airframe category

## Mission connect

- [ ] F-22 optional raid available after scored clear
- [ ] KC-135 / C-17 / C-130 / UH-60 open thin connect scenes
- [ ] Mission connect never mutates maintenance score
- [ ] Practice runs never unlock mission connect

## Feedback and SME

- [ ] Feedback payload accepts jobId + note without personal name
- [ ] SME CSV lists every picker job with empty reviewer fields until signed

## Out of scope checks (must stay out)

- [ ] No RED FLAG strikes path in Unreal v1
- [ ] No full 19-MDS picker
- [ ] No live repair / weapon-loading procedure steps
