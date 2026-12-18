---
name: gas-eng-prompt-review
description: Use for /gas-eng-prompt-review. Use before shipping a prompt, skill, rule, or tool description: review it for trigger accuracy, contradictions, missing constraints, injection exposure, cost, and testability, and return severity-ranked fixes.
---

# Prompt review

## Review pass

Read the prompt as the model will: top to bottom, with no other context. Then check:

| # | Check | Fails when |
|---|---|---|
| 1 | Trigger | The description would load this skill for the wrong tasks, or miss the right ones |
| 2 | Goal | A reader cannot say in one sentence what success looks like |
| 3 | Contradictions | Two rules cannot both be followed |
| 4 | Missing constraints | An obvious failure mode is not addressed |
| 5 | Over-constraint | ALL CAPS or absolute rules that will fire in the wrong places |
| 6 | Injection | User or tool text is mixed into instructions without being marked as data |
| 7 | Output contract | Code downstream parses a format the prompt never specifies |
| 8 | Cost | Always-on text over budget (see `gas-eng-prompt-compress`) |
| 9 | Examples | Examples are uniform, wrong, or contradict the rules |
| 10 | Testability | No eval inputs exist, or pass/fail is undefined |
| 11 | Slop | The prompt itself is padded (run `gas-eng-de-slop-prose`) |

## Output

```
[severity] #check  location   problem   ->   fix
```

Severity: `block` (will produce wrong behavior), `fix` (degrades quality), `nit`.
Order by severity. Propose the replacement text for every `block`.

## Pitfalls

- Reviewing for style while missing a contradiction.
- Approving a prompt that was never run against an input.

## Checklist

- [ ] All 11 checks run
- [ ] Findings ranked by severity with concrete fixes
- [ ] At least one real input run through the revised prompt

## Sources

- Anthropic, Mitigate jailbreaks and prompt injections: https://docs.anthropic.com/en/docs/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks
- Anthropic, Define success criteria and build evaluations: https://docs.anthropic.com/en/docs/test-and-evaluate/develop-tests
