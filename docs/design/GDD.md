# AIRPOWER GDD (one page)

**Status:** in progress · Mackey F-15EX / Kadena vertical slice  
**Platform:** Phaser 3 + Vite browser (iPad landscape 1194×834) · Unity release later  
**Audience:** beginners with no MX background · training fiction only

## Vision

You are the person who turns a writeup into a ready jet. Read the problem, find the area, call the right teammate, earn exceptional release, then fly the next sortie.

## Core loop

Fly (optional teaser) → Recover with a clear FAULT → Hangar job card + reading check → Inspect / Expediter / specialty → ER → Launch / raid → Next hangar writeup.

## Design pillars

1. **Clarity over jargon.** Spell systems out. Discovery sources use fixed labels.
2. **Cabinet diegesis.** Pixel hangar and arcade flight; no web dashboard.
3. **Safe fiction.** Illustrative work only; SME gate before claiming validated content.
4. **Airframe honesty.** Left and right sides differ; ZZ markings never mirrored.

## Feature index

| Feature | Status | Note |
| --- | --- | --- |
| Mackey generator opener | implemented | Code 3 left generator; inspect before AGE |
| Reading check | implemented | Symbol meaning + finding vs authored decoy |
| Hangar Expediter HUD | in progress | Job-aware troubleshoot detail; base from session |
| Pro Super ER / canopy | implemented | Walkaround before release |
| Arcade raid flight | implemented | Separate from maint points |
| Hand hangar job pool | implemented | Prefer authored F-15EX slice over generated stamps |
| True port-side ZZ art | designed | Client left-side photo; gun port must stay starboard-only |
| Unity content bridge | idea | Same schema fields in ScriptableObjects later |

## Schema

Authoritative field list and asset rules: [SCHEMA.md](SCHEMA.md).

## Proof

- Scoring: `src/rules/scoring.ts`
- Playable lock: `isAirframePlayable` in `src/content/bases.ts`
- Onboard: `0. Start here/agent-onboard.json`
