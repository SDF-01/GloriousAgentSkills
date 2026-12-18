---
name: gas-eng-intent-extract
description: Use for /gas-eng-intent-extract. Use when a user message is long, rambling, dictated, or bundles several asks: separate each ask, rank them, surface the unstated assumptions, and hand the result to the prompt refiner.
---

# Intent extraction

Long messages hide several requests, a priority order, and assumptions the user never
wrote down. Extract them before refining.

## Workflow

1. **List every verb aimed at the agent.** Each one is a candidate ask.
2. **Merge duplicates.** People restate the same ask in different words while thinking.
3. **Classify each ask.**

   | Type | Signal | Handling |
   |---|---|---|
   | Deliverable | "build", "add", "create", "fix" | Becomes a GOAL |
   | Constraint | "don't", "must", "only", "without" | Attach to every affected GOAL |
   | Preference | "ideally", "I like", "maybe" | Default, not requirement |
   | Context | "we use", "last time", "because" | CONTEXT line |
   | Question | "why", "how", "can it" | Answer before acting |

4. **Rank.** Explicit order beats implicit. Otherwise: blockers first, then the thing the
   user spent the most words on, then the rest.
5. **Surface unstated assumptions.** For each deliverable ask: where does it live, who
   uses it, what does it replace, what must keep working? Write the likely answer as a
   default.
6. **Hand off.** Feed the ranked list to `gas-eng-prompt-refiner`, one GOAL per
   deliverable.

## Example

> "ok so the login page is kinda slow and also the button looks off on mobile, oh and can
> we add google sign in at some point, but don't break the existing email flow"

| # | Ask | Type |
|---|---|---|
| 1 | Login page load time | Deliverable (measure first) |
| 2 | Button layout on mobile widths | Deliverable |
| 3 | Google sign-in | Deliverable, flagged "at some point": confirm if in this turn |
| C | Email sign-in flow keeps working | Constraint on 1, 2, 3 |

## Pitfalls

- Treating "at some point" as "now".
- Losing a constraint because it appeared after the asks it applies to.
- Splitting one ask into several because it was phrased twice.

## Checklist

- [ ] Every agent-directed verb accounted for
- [ ] Duplicates merged
- [ ] Constraints attached to the asks they govern
- [ ] Rank written down
- [ ] Deferred asks ("later", "at some point") flagged, not started

## Sources

- Anthropic, Prompt engineering overview: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview
