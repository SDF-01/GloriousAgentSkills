---
name: gas-code-formal-methods-selection
description: Use for /gas-code-formal-methods-selection. Use when a component needs stronger evidence than tests, and you must pick a method that fits the property and the team.
---

# Choosing a formal method

Formal methods are not one tool. A state machine wants a model checker. A pure function wants a property test or a proof. A loop invariant in a systems language wants a verifier. Pick from the property and from what the team will still run in a year. A method nobody can edit is a dead artifact.

## Measure first

1. Write the property in one sentence, with the objects it talks about. "The lock is never held by two owners" is a property. "The code is correct" is not.
2. Write the cost of being wrong. A UI theme and a replicated log do not deserve the same method.
3. Match the property to a method: executable model (`gas-code-tla-plus`), SMT-backed code (`gas-code-dafny-verification`, `gas-code-smt-solvers`), a proof assistant (`gas-code-lean-proofs`, `gas-code-coq-rocq`), tests that generate cases (`gas-code-property-based-testing`, `gas-code-fuzzing`), or an abstract interpreter (`gas-code-static-analysis`).
4. Time-box a pilot on the real artifact, not on a tutorial. The pilot ends with a failed proof, a found bug, or a stated gap.
5. Keep the check in CI if it is supposed to remain true (`gas-code-ci-speed` does not justify deleting it).

## Techniques

- **Model before code.** TLA+ or an equivalent is for the protocol: what the messages mean. It does not prove the C parser.
- **Verify the code you ship.** Dafny, Frama-C, or a proof of the algorithm proves a source. It does not prove the compiler, the hardware, or the unverified glue around it. State that boundary.
- **Test what you will not prove.** Properties at the boundary, fuzzing for parsers, sanitizers for memory. A proof of a spec that the parser does not implement is a different program.
- **One property.** Prove or test the property you wrote. A tool that can do everything will be used for nothing.
- **Who edits it.** If only one person can update the proof, the next feature will delete it. Prefer a method the owners can rerun.
- **Publish the assumption.** A proof under "the network does not duplicate" is false in production if the network duplicates. Write the assumption next to the claim.

## Worked pass

```text
property: a confirmed write is visible to every later read, or the write did not commit
cost: a silent lost write
pilot: a PlusCal model of the log, checked for that invariant, 8 steps
result: a counterexample when a leader reboots mid-append
```

That counterexample is the decision. Fix the model, then the code, then pick `gas-code-jepsen-testing` or a proof of the implementation if the cost still justifies it.

## Pitfalls

- Buying a tool because it is famous, then searching for a property it can say.
- A proof of a simplified algorithm that is not the one in the repo.
- Model checking with bounds so small the bug's trace does not fit, and calling that a proof.
- Ignoring the unverified parser, build, and runtime around a verified core.
- A 200-page method and no bug and no theorem. The pilot failed. Say so.

## Pair with

`gas-code-tla-plus`, `gas-code-property-based-testing`, `gas-code-dafny-verification`

## Checklist

- [ ] The property is one sentence
- [ ] The cost of being wrong is stated
- [ ] The method matches the artifact (model, code, or tests)
- [ ] The trust boundary is written: what is not proved
- [ ] A pilot produced a counterexample, a theorem, or a stated gap

## Sources

- [Woodcock, Larsen, Bicarregui, Fitzgerald, Formal Methods: Practice and Experience](https://doi.org/10.1145/1592434.1592436). ACM Computing Surveys 2009. A survey of where formal methods have actually been used.
- [Lamport, Specifying Systems](https://lamport.azurewebsites.net/tla/book.html). The TLA+ book. Use it when the artifact is a spec, not a loop.
- [Newcombe et al., How Amazon Web Services Uses Formal Methods](https://doi.org/10.1145/2699417). CACM 2015. What a model found that testing had not.
- [Jhala and Majumdar, Software Model Checking](https://doi.org/10.1145/1592434.1592435). ACM Computing Surveys 2009. When the thing you have is code rather than a spec.
