# Prompt sub-pack: prompt engineering and prompt support

Turns what a person typed into a request an agent can execute without guessing, and
covers the prompts agents write for each other. `gas-eng-prompt-refiner` runs every turn
through the always-on rule; the rest load when a turn needs them.

| Skill | Use when |
|---|---|
| `gas-eng-prompt-refiner` | Every turn (always on). Rewrite the user's input into goal, scope, constraints, and done-when in agentic-development terms. |
| `gas-eng-intent-extract` | The message is long, rambling, or holds several asks. Pull out each ask, its priority, and what the user did not say. |
| `gas-eng-vocab-map` | The user's words are loose or non-technical. Map them to the precise engineering term and the action it implies. |
| `gas-eng-ambiguity-gate` | Deciding whether to ask a clarifying question or proceed on a stated default. |
| `gas-eng-agent-brief` | Handing work to a subagent, another session, or a later turn. Write the brief it will act on. |
| `gas-eng-prompt-compress` | Context is large or a prompt is bloated. Cut tokens without losing constraints. |
| `gas-eng-prompt-engineering` | Writing a system prompt, a skill, a rule, a tool description, or an LLM call in product code. |
| `gas-eng-prompt-review` | Reviewing an existing prompt, skill, or rule for failure modes before it ships. |

Load order: `gas-eng-prompt-refiner` first, then at most one other skill from this table.
