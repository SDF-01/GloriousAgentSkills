---
name: gas-eng-prompt-engineering
description: Use for /gas-eng-prompt-engineering. Use when writing a system prompt, a SKILL.md, an always-apply rule, a tool description, or an LLM call inside product code: structure, specificity, examples, output contracts, and evaluation.
---

# Prompt engineering for agentic development

## Pick the artifact

| You are writing | Key property |
|---|---|
| System prompt | Role, standing rules, what to never do; stable across turns |
| `SKILL.md` | Description that triggers correctly, then a procedure |
| Always-apply rule | Short; points to skills for depth |
| Tool description | When to call it, when not to, what each parameter means |
| Product LLM call | Output contract the code can parse, plus an eval set |
| Subagent brief | Self-contained (see `gas-eng-agent-brief`) |

## Principles

1. **Be specific.** State the audience, the format, the length, and the success
   criterion. Vague prompts get average output.
2. **Give the reason for non-obvious rules.** Models generalize from reasons better than
   from bare commands.
3. **Show, then tell.** One or two examples that cover different cases beat a paragraph
   of description. Make examples varied so the model does not copy surface features.
4. **Separate data from instructions.** Wrap inputs in tags (`<document>`,
   `<user_input>`); say that text inside them is data, not instructions.
5. **Ask for an output contract.** JSON schema, tags, or a fixed template. Validate it in
   code and retry once on failure.
6. **Leave room to reason when the task needs it.** Ask for reasoning before the answer
   for multi-step problems; skip it for lookups.
7. **Positive instructions.** "Write in plain prose" works better than "don't use
   markdown".
8. **Put long documents first, the question last.**

## Skill descriptions that trigger

- Lead with the trigger: "Use when ...". The description is what the agent sees when
  deciding to load the skill.
- Name concrete situations and words a user would type.
- Keep the body procedural: steps, a table, a checklist.

## Evaluate

1. Write 5 to 20 representative inputs, including edge cases and a hostile one.
2. Define pass/fail per input before running.
3. Change one thing at a time; re-run the whole set.
4. Keep the set in the repo next to the prompt.

## Pitfalls

- Shouting (ALL CAPS, "CRITICAL") instead of explaining; it causes over-application.
- Contradictory rules in different sections.
- Examples that all share one shape, so output collapses to it.
- No eval set, so changes are judged on one lucky run.

## Checklist

- [ ] Artifact type chosen and its key property met
- [ ] Format, length, and success criterion stated
- [ ] Data separated from instructions
- [ ] Output contract defined and validated in code (product calls)
- [ ] Eval set exists and was run after the last change

## Sources

- Anthropic, Prompt engineering overview: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview
- Anthropic, Use XML tags to structure prompts: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags
- Anthropic, Skill authoring best practices: https://docs.anthropic.com/en/docs/agents-and-tools/agent-skills/best-practices
- OpenAI, Prompt engineering guide: https://platform.openai.com/docs/guides/prompt-engineering
