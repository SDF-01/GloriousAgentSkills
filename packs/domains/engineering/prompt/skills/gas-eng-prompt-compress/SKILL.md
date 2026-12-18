---
name: gas-eng-prompt-compress
description: Use for /gas-eng-prompt-compress. Use when a prompt, skill, rule, or context block is long: cut tokens while keeping every constraint, so always-on instructions stay cheap and agents read what matters.
---

# Prompt compression

Always-on text is paid for on every turn. A rule that is twice as long costs twice as
much forever, and long instructions dilute the ones that matter.

## Workflow

1. **List the constraints.** Every "must", "never", number, path, and name. This list is
   the invariant: the compressed version must contain all of it.
2. **Delete, in this order:**
   - motivation paragraphs the model does not need to act ("It is important that...")
   - restatements (the same rule in two sections)
   - examples beyond the first good one, unless they cover different cases
   - politeness and framing ("Please", "You are a helpful...")
   - generic advice the model already follows
3. **Restructure.** Numbered steps for procedures, a table for mappings, one line per rule.
4. **Move detail out.** Keep the always-on rule short and point to a skill for depth
   (this pack's rules do exactly that).
5. **Diff the constraints.** Re-list constraints from the compressed version and compare
   with step 1. Anything missing goes back in.

## Budget guide

| Text | Target |
|---|---|
| Always-apply rule | under 40 lines |
| Skill description (frontmatter) | one or two sentences, trigger first |
| Subagent brief | under one screen |
| Hook-injected context | under 15 lines |

## Pitfalls

- Compressing away the "why" behind a non-obvious rule, so it gets ignored as arbitrary.
  Keep one clause of reason for those.
- Abbreviations the model will misread.
- Cutting the only example of an edge case.

## Checklist

- [ ] Constraint list made before cutting
- [ ] Constraint list identical after cutting
- [ ] Within the budget for its type
- [ ] Depth moved to a linked skill, not deleted

## Sources

- Anthropic, Long context prompting tips: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/long-context-tips
- Anthropic, Skill authoring best practices (concise is key): https://docs.anthropic.com/en/docs/agents-and-tools/agent-skills/best-practices
