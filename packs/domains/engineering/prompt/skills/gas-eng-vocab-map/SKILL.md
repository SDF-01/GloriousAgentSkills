---
name: gas-eng-vocab-map
description: Use for /gas-eng-vocab-map. Use when the user's words are loose, casual, or non-technical: map each phrase to the precise agentic-development term and the concrete action and verification it implies.
---

# Vocabulary map: plain words to agentic-development terms

The refiner uses this table to turn casual phrasing into terms that name a specific
action and a specific check. Pick the row by what the user means in context, not by the
literal word.

## Change verbs

| User says | Precise term | Action | Verify by |
|---|---|---|---|
| fix it, it's broken, doesn't work | defect fix | reproduce, root-cause, patch, regression test | failing test now passes |
| clean up, tidy, make nicer (code) | refactor | restructure with no behavior change | full test suite unchanged |
| make it faster, it's slow | performance optimization | profile, change the hot path, re-measure | before/after numbers |
| hook up, wire in, connect | integration | connect A to B at a named interface | end-to-end call succeeds |
| add a thing, build a thing | feature | implement to a written acceptance criterion | criterion demonstrated |
| update, bump | dependency upgrade | change version, read changelog, fix breaks | build and tests pass |
| get rid of, kill | removal / deprecation | delete plus all references and docs | grep finds no references |
| make it look better | visual polish | change tokens, spacing, hierarchy in the design system | screenshot before/after |
| make it safer | hardening | threat-model the surface, fix named risks | specific attack no longer works |
| set it up | scaffold / bootstrap | create structure, config, and a first passing run | the run passes |
| ship it, push it | release | commit, push, PR, deploy per the repo's flow | CI green, deploy healthy |

## Scope and timing words

| User says | Precise term |
|---|---|
| runs all the time, automatically, without asking | always-on: an always-apply rule, a hook, or a scheduled job |
| every time X happens | event hook / trigger on X |
| for now, quick and dirty | spike / prototype; mark as throwaway |
| at some point, later, eventually | deferred: record, do not start |
| everywhere, all of them | global scope: list the actual set before changing it |
| like X (another product) | reference pattern: the mechanism, not the branding |
| skill, plugin, command | `SKILL.md` skill, plugin package, slash command: confirm which |

## Quality words

| User says | Ask yourself |
|---|---|
| robust | which failure modes must it survive? |
| scalable | what load, measured how? |
| clean | which concrete smell is being removed? |
| simple | fewer concepts for whom: the user or the maintainer? |
| efficient | cheaper in what: time, tokens, memory, money? |

If the answer is unknown and changes the build, it is the one question for
`gas-eng-ambiguity-gate`.

## Pitfalls

- Mapping by keyword instead of meaning ("clean" in a UI context is visual polish, not refactor).
- Inflating a small ask into a big term ("change the color" is not a redesign).
- Replacing the user's proper nouns. Names, paths, and numbers stay verbatim.

## Checklist

- [ ] Each loose verb mapped to a term with an action and a check
- [ ] Timing words resolved (now, deferred, always-on)
- [ ] Quality words turned into a measurable property or a question

## Sources

- Martin Fowler, Refactoring (definition of behavior-preserving change): https://refactoring.com/
- Anthropic, Be clear, direct, and detailed: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/be-clear-and-direct
