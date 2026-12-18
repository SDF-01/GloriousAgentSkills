---
name: gas-eng-ambiguity-gate
description: Use for /gas-eng-ambiguity-gate. Use when a request has gaps: decide per gap whether to ask the user or proceed on a stated default, and keep clarifying questions to the one that actually changes the build.
---

# Ambiguity gate: ask or default

Too many questions stall the user; too few build the wrong thing. Gate every gap.

## Decision table

| The gap... | Do |
|---|---|
| has a convention in this repo | Follow the convention. No question. |
| has an industry-standard default | Take it, state it in one line. |
| is cheap to change later | Take a default, state it. |
| changes architecture, data model, public API, or cost | Ask. |
| involves an irreversible or outward-facing action (delete, publish, send, pay, push to main) | Ask, always. |
| is a matter of taste the user clearly cares about | Offer two or three concrete options. |
| could be answered by reading the code or docs | Read first. Never ask what you can look up. |

## Writing the one question

- Make it answerable in a word or a pick: "Postgres or SQLite?", not "What database
  should we use and why?"
- Put your recommendation first and say why in one clause.
- Say what you will do meanwhile, if anything can proceed.

## Pitfalls

- Asking several questions at once when one answer would settle the rest.
- Asking about something already stated earlier in the conversation.
- Proceeding on a default for an irreversible action.
- Hiding a default inside the work instead of stating it.

## Checklist

- [ ] Every gap classified
- [ ] Code and docs read before asking
- [ ] At most one question, with a recommended answer
- [ ] Every default stated in one line

## Sources

- Anthropic, Claude Code best practices (be specific, course-correct early): https://www.anthropic.com/engineering/claude-code-best-practices
