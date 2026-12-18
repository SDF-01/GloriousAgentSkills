---
name: gas-eng-de-slop
description: Use for /gas-eng-de-slop. Runs before every delivery through an always-on rule: check any result (reply, code, docs, commit, UI copy, tests, data) for slop, meaning unrequested scope, filler, inflated words, unverified claims, and padded shape, and fix it before handing it back.
---

# De-slop

Slop is the gap between what output looks like and what it says. Readers learn to skim
it, and then they skim the parts that matter too. This pass removes it before delivery,
in every form factor.

## The seven checks

Run them on whatever you are about to deliver. Fix, do not just flag.

1. **Asked for?** Compare against the refined request from `gas-eng-prompt-refiner`.
   Remove unrequested files, features, refactors, config, "while I was there" changes,
   and offers of more work nobody asked for.
2. **Filler.** Remove openers ("Great question!", "Certainly!", "Let me..."), restating
   the question, empty hedges ("It's worth noting that"), and closing summaries that
   repeat the body.
3. **Inflated words.** Replace or delete: robust, seamless, comprehensive, leverage,
   utilize, delve, elevate, empower, streamline, cutting-edge, state-of-the-art,
   world-class, game-changer, best-in-class, unlock, supercharge, effortless, blazing.
   Say the specific property instead ("handles empty input", "200 ms faster").
4. **Claims.** "Done", "fixed", "works", "tested", "faster", and every number need
   evidence you observed in this session. Otherwise say what was and was not verified.
5. **Code.** No narrating comments, dead code, swallowed errors, speculative
   abstraction, duplicated helpers, or new dependencies the stdlib covers.
6. **Shape.** Length matches the question. Prose for reasoning; lists only for parallel
   items; tables only for items compared on the same fields; headers only when the
   reader will navigate. No emoji decoration.
7. **Punctuation and tells.** No U+2014 em dash in user-facing text. No "It's not X, it's
   Y" constructions, no rule-of-three adjective stacks, no rhetorical questions answered
   in the next sentence.

## Form-factor escalation

| Output | Open |
|---|---|
| Reply or report over a screen long | `gas-eng-de-slop-prose` |
| Code diff | `gas-eng-de-slop-code` |
| Docs, comments, commits, PRs | `gas-eng-de-slop-docs` |
| UI text | `gas-eng-de-slop-ui` |
| Tests | `gas-eng-de-slop-tests` |
| Charts, tables, metrics | `gas-eng-de-slop-data` |
| Anything being published | `gas-eng-de-slop-scan` |

## What de-slop is not

- Not shortening for its own sake. A needed caveat, a reason, or a failing test result
  is information; keep it.
- Not stripping personality. Plain and direct is the target, not curt.
- Not hiding bad news. Failures and skipped steps get stated plainly, near the top.

## Checklist

- [ ] Result compared with the refined request; extras removed
- [ ] Filler and inflated words removed
- [ ] Every claim backed by something observed, or labeled unverified
- [ ] Shape fits the content
- [ ] No em dash or stock AI constructions in user-facing text

## Sources

- Wikipedia, Signs of AI writing (editor field guide): https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- George Orwell, Politics and the English Language (six rules): https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/
- Simon Willison, Slop is the new name for unwanted AI-generated content: https://simonwillison.net/2024/May/8/slop/
