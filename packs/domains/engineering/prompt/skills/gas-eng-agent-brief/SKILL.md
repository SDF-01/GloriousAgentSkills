---
name: gas-eng-agent-brief
description: Use for /gas-eng-agent-brief. Use when handing work to a subagent, a parallel session, a scheduled run, or a future turn: write the self-contained brief the receiving agent will act on, since it sees nothing else.
---

# Agent brief

A subagent knows only what the brief says. Every missing fact becomes a guess, and the
guess comes back in the same confident tone as real findings. Write the brief like you
are handing work to a capable peer who just walked in.

## Template

```
GOAL         <one sentence; the outcome>
WHY          <what the result will be used for; changes how they prioritize>
WHERE        <repo, paths, URLs, branch; absolute where it matters>
KNOWN        <what you already ruled out or confirmed, so they do not redo it>
CONSTRAINTS  <do not touch X; read-only; no network; time box>
DELIVERABLE  <exact shape: file at path, list of findings with file:line, diff, yes/no>
DONE WHEN    <the check that ends their work>
```

## Rules

1. **Self-contained.** No "as discussed", "the bug above", "based on the findings".
   Restate the fact.
2. **Synthesize, do not forward.** Give your conclusion and the evidence it rests on, not
   a pile of raw logs.
3. **Scope narrow.** One question or one change per brief. Split independent work into
   separate briefs.
4. **Give the code, not your hypothesis, when you want an independent review.** A
   reviewer handed your theory tends to confirm it.
5. **Name the return format.** Structured returns (tables, file:line lists) are easy to
   verify; prose summaries are not.
6. **Treat the return as a report, not proof.** Check the diff or the cited lines before
   telling the user it is done.

## Pitfalls

- Briefs that depend on conversation context the subagent cannot see.
- Asking for "everything relevant" and getting a dump.
- Parallel briefs that edit the same files.

## Checklist

- [ ] Every template field filled or deliberately empty
- [ ] No references to unseen context
- [ ] Deliverable shape and done-when explicit
- [ ] Independent work split into separate briefs

## Sources

- Anthropic, How we built our multi-agent research system: https://www.anthropic.com/engineering/built-multi-agent-research-system
- Anthropic, Claude Code subagents: https://docs.anthropic.com/en/docs/claude-code/sub-agents
