# Orientation MX vs realistic maintenance ops

Training fiction. Not a TO. Not live repair instruction.

## What the game teaches

The player is a new maintainer learning **who belongs on a fictional job and in what order**. They read a writeup, find an area on the aircraft, match a check, and call teammates. They do not become an expediter, a certifying official, or a technician following tech data.

Canonical Red X + equipment chain (game):

```text
Discrepancy → MOC log → (comprehend: symbol, finding, zone, check)
→ Pro Super (often) → AGE delivery (when needed) → specialty task(s)
→ OPS → 7-level CLEAR → AAR
```

Built in `src/content/sorties/build.ts`. Documented in `docs/maintainer-sim-current-state.md`.

## Side-by-side

| Theme | Game (orientation) | Live MX ops (repo stance) |
| --- | --- | --- |
| Authority | Fictional chain; MOC always first | DAFI 21-101 cited in sources, **not implemented** as workflow |
| Records | No AF Form / IMDS depth | Real documentation systems out of scope |
| Red X | OPS then fictional CLEAR | Real QA / signing authority not modeled as TO steps |
| Dispatch | Optional PROSUPER node | Production control is richer; one template skips dispatch |
| AGE | Delivery quiz (stand / power / air family) | Checkout and servicing procedures not shown |
| Shops | Call AFSC by task label families | No tools, torque, fault isolation, wiring |
| Comprehend | Four forced quiz gates before calls | Pedagogy; not a claim about how every unit works |
| Parallel work | Some jobs allow either-order blockers | Simplified acknowledgment of concurrent shops |
| POL vs Fuels | Vocabulary only; Fuels can be a task; R-11 is POL vehicle art | No POL refuel execute chain |
| QA | Glossary / presentation role | Not a live inspection TO |
| Supply / Tool Room | Copy distinction | Not execute nodes |
| FOM / parts custody | Banned; blocked shops say BLOCKED | Explicitly not taught (`docs/content-sources.md`) |
| Weapons | Armament/munitions labels only | No load/clear procedures |
| Failure mode | Browser: free retries | RED FLAG separate trainer: strikes / hung sortie |

## Presentation roles that are not execute nodes

| Role | Teach as | Do not animate as |
| --- | --- | --- |
| POL | R-11 refuel team; distinct from Fuels | Live refueling steps |
| Fuels | Aircraft fuel system specialty | Same as POL |
| Supply | Parts cart / panel van | Toolbox owner |
| Tool Room | Toolbox checkout | Supply van |
| QA | Verification event fiction | Clickable inspection procedure |
| Weapons load / NCO | Orientation fiction only | Load sequence |

Copy lives in `src/game/learning-copy.ts`. Product lock table: `docs/aura-handoff/design.md`.

## Safety rails that must survive a beautiful bay

Banned content substrings (jobs and facing copy): nuclear, torque, checklist, wiring, classified, battle damage, fom, 2w2, pinout, fault code (`src/content/validate.ts`).

Cabinet banners: training game, fictional writeups, not a TO, not for live maintenance.

**Implication for Master Asset Map fidelity:** open panels, ladders, and munitions carts may appear as **state feedback** that a specialty worked. They must never become clickable repair steps or captioned procedure beats. See false-affordance guard in [06-beyond-ask.md](06-beyond-ask.md).

## SME gate

Every job: `smeReview: required`. Worksheet: `docs/aura-handoff/sme-review.csv`. Do not claim validation complete without a named review record.
