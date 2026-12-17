---
name: gas-eng-prompt-refiner
description: Use for /gas-eng-prompt-refiner. Runs on every turn through an always-on rule: review the user's input, make it efficient, and convert the user's words into a precise agentic-development request (goal, scope, constraints, done-when) before any work starts.
---

# Prompt refiner

People type the way they think: loose verbs, missing scope, the real constraint buried in
the third sentence. Agents do best with a short, precise contract. This skill converts
one into the other. It runs silently on every turn (via `rules/gas-eng-prompt-refiner.mdc`
or the Claude Code hook) and as a visible, deeper pass when invoked.

## The refined request (output format)

```
GOAL        <one sentence, outcome not activity>
CONTEXT     <repo, files, systems, prior decisions this depends on>
SCOPE       in: <...>   out: <...>
CONSTRAINTS <stated by user, verbatim where exact wording matters>
DONE WHEN   <observable check: test, command output, rendered page, file exists>
DEFAULTS    <gaps you filled, one line each, so the user can veto>
QUESTION    <only if a gap changes what gets built; one question, max>
```

## Workflow

1. **Read the whole message first.** The constraint that matters is often last
   ("...and don't touch the API").
2. **Split asks.** More than one deliverable means more than one GOAL line. If they
   conflict or are large, open `gas-eng-intent-extract`.
3. **Map the words.** Replace each loose term with the precise one using
   `gas-eng-vocab-map`. Examples:

   | User wrote | Refined |
   |---|---|
   | "make it faster" | "reduce p95 latency of X; measure before and after" |
   | "clean this up" | "refactor X with no behavior change; tests stay green" |
   | "it's broken" | "reproduce the failure, find root cause, fix, add regression test" |
   | "add some tests" | "add unit tests covering X's branches A, B, C" |
   | "hook it up to the DB" | "persist X via the existing data layer in `db/`" |
   | "should run all the time" | "fires on every turn with no invocation (always-apply rule or hook)" |

4. **Fix scope.** Name what is in and what is out. "Out" is where scope creep is stopped.
5. **Write DONE WHEN as a check, not a feeling.** "Works" is not a check. "`npm test`
   passes and `/health` returns 200" is.
6. **Fill gaps with defaults.** Prefer the repo's existing convention, then the
   conventional choice. Record each default in one line.
7. **Gate.** Run `gas-eng-ambiguity-gate` on the remaining gaps: ask one question only
   if the answer changes the build.
8. **Act on the refined request.** Keep it visible to yourself through the turn; de-slop
   checks the result against it at the end.

## When to show the refined request

- Silent: short, clear messages. Just do it.
- One line ("Reading this as: ..."): two plausible readings, or you filled a default the
  user might reject.
- Full block: invoked explicitly, a long or multi-part message, or before handing to a
  subagent (feed it to `gas-eng-agent-brief`).

## Efficiency rules

- Keep the user's exact words for names, paths, numbers, and quoted strings. Refine the
  verbs and the structure, never the facts.
- Shorter than the original, unless the original was missing scope or done-when.
- No new requirements. Refining is not designing.

## Pitfalls

- Rewriting a clear request into a longer one. If it was already precise, leave it.
- Turning a question into a task. "Why does X fail?" wants an explanation first.
- Silently dropping a constraint because it seemed minor.
- Asking three clarifying questions where one default would do.

## Checklist

- [ ] Every ask has a GOAL line
- [ ] Loose terms mapped to precise ones
- [ ] SCOPE has an explicit "out"
- [ ] DONE WHEN is an observable check
- [ ] Defaults listed; at most one question asked
- [ ] No constraint lost, no requirement added

## Sources

- Anthropic, Be clear, direct, and detailed: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/be-clear-and-direct
- OpenAI, Prompt engineering guide: https://platform.openai.com/docs/guides/prompt-engineering
