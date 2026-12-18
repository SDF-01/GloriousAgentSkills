# Engineering domain (engineer developmental skills)

Always-on skills for the engineer's side of agentic development: turning what the
user typed into a precise engineering request, and keeping every result free of slop.

Modeled on gstack (role skills that chain, each one leaving an artifact the next one
reads) and pstack (one always-on "mode" entry skill that routes to the rest). Here the
entry skill is `gas-eng-mode`, and two `alwaysApply: true` rules keep the prompt
refiner and de-slop running on every turn without anyone typing a slash command.

## How it runs without invocation

| Runtime | What fires it |
|---|---|
| Cursor | `rules/gas-eng-prompt-refiner.mdc` and `rules/gas-eng-de-slop.mdc` are `alwaysApply: true`. Equip copies them with `--profile engineer`. |
| Claude Code | `hooks/gas-eng-always-on.js` runs on `UserPromptSubmit` and injects the same two passes as context. `hooks/claude-settings.snippet.json` shows the wiring. |
| Any other agent | Point its always-loaded instructions file (`AGENTS.md`, `GEMINI.md`) at `skills/gas-eng-mode/SKILL.md`. |

Slash commands still work for an explicit, deeper pass: `/gas-eng-prompt-refiner`,
`/gas-eng-de-slop`, and the rest below.

## Open first

1. This file
2. `gas-eng-mode` (the always-on loop: refine in, de-slop out)
3. One sub-pack router: `prompt/ENGAGE.md` or `de-slop/ENGAGE.md`
4. One or two skills from that router. Do not load the whole domain.

## Top-level skills

| Skill | When |
|---|---|
| `gas-eng-mode` | Every turn. Refine the request, do the work, de-slop the result. |

## Sub-packs

| Path | What it is | Start with |
|---|---|---|
| `prompt/ENGAGE.md` | Prompt engineering and prompt support: refine user input, extract intent, map plain words to agentic-development terms, gate ambiguity, write agent briefs, compress context, review prompts | `gas-eng-prompt-refiner` |
| `de-slop/ENGAGE.md` | Slop prevention for every form factor: chat replies, code, docs, commits and PRs, UI copy, tests, data and charts, plus a mechanical scanner | `gas-eng-de-slop` |

## The chain (gstack style)

```
user words
  -> gas-eng-prompt-refiner     writes: refined request (goal, scope, done-when)
  -> [the actual work, any other GAS skill]
  -> gas-eng-de-slop            reads: refined request, checks the result against it
  -> result
```

Each step reads what the previous step wrote. The refined request is the contract
de-slop checks against: anything in the result that the request did not ask for is a
slop candidate.

Grouped list: `docs/ENGINEERING.md`. Check the pack: `python3 packs/domains/engineering/validate_pack.py`.
