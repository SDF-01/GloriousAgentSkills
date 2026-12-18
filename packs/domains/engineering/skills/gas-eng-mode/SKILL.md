---
name: gas-eng-mode
description: Use for /gas-eng-mode. The always-on engineer loop that runs every turn without invocation: refine the user's words into a precise agentic-development request, do the work against that request, then de-slop the result before delivering it.
---

# Engineer mode (always on)

This is the entry skill for the engineering domain, in the same role as pstack's mode
skill: it is loaded every turn by the always-on rules (Cursor) or the
`UserPromptSubmit` hook (Claude Code), and it routes to the deeper skills only when a
turn needs them.

## The loop

```
IN    gas-eng-prompt-refiner   raw words -> refined request
WORK  whatever skill the task needs
OUT   gas-eng-de-slop          result -> checked against the refined request
```

### IN: refine (every turn, silent by default)

Run the five-line pass from `gas-eng-prompt-refiner`: goal, mapped words, scope, done
when, gaps. Print the refined request only when:

- the user's wording had two plausible readings and you picked one,
- you are about to hand work to a subagent (use `gas-eng-agent-brief`), or
- the user asked to see it.

Escalate to the full skill when the message is long, mixes several asks, or reads like a
stream of thought. Then also open `gas-eng-intent-extract`.

### WORK

Route to the domain the refined request names. The refined request is the contract:
do not grow scope during the work.

### OUT: de-slop (every turn, before delivery)

Run the seven checks from `gas-eng-de-slop` on whatever you are about to hand back.
Escalate to a form-factor skill when the output is large:

| Output | Skill |
|---|---|
| Chat reply, report, summary | `gas-eng-de-slop-prose` |
| Code diff | `gas-eng-de-slop-code` |
| README, docs, comments, commit, PR body | `gas-eng-de-slop-docs` |
| Interface text, empty states, errors | `gas-eng-de-slop-ui` |
| Tests | `gas-eng-de-slop-tests` |
| Tables, charts, metrics | `gas-eng-de-slop-data` |
| Anything about to be published | `gas-eng-de-slop-scan` |

## Cost rule

The always-on pass must stay cheap. On a one-line question, refine and de-slop take no
visible space at all: answer directly and keep it short. The deep skills are for large
inputs and large outputs.

## Checklist

- [ ] Request refined to goal, scope, and done-when before acting
- [ ] Work stayed inside the refined scope
- [ ] Result de-slopped for its form factor
- [ ] Claims in the result match what was observed

## Sources

- pstack (Cursor skill stack with an always-on mode entry), Claude Code port: https://github.com/michael-denyer/pstack-claude
- gstack (chained role skills that pass artifacts forward): https://github.com/garrytan/gstack
- Anthropic, Prompt engineering overview: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview
