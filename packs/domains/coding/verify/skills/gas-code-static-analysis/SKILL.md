---
name: gas-code-static-analysis
description: Use for /gas-code-static-analysis. Use when a bug class should be ruled out on all paths, or reported from the source, without executing each path.
---

# Static analysis and abstract interpretation

A static analyzer over-approximates program states. If it says a bad state is unreachable, that is true of the model. If it warns, the warning may be a false positive. Abstract interpretation is the theory behind the sound tools (Astrée, the value analysis of Frama-C, and parts of compilers). Linters and grep-like tools are useful and are not that. Do not call a linter a proof.

## Measure first

1. Name the bug class: null dereference, uninitialized read, a tainted sink, an integer overflow, a data race the analysis models.
2. Pick a tool that claims that class. Read what it does not model (reflection, inline asm, a relaxed memory model).
3. Run it on a clean tree. Triage one warning class before you turn on ten. A wall of warnings will be ignored.
4. For a sound analyzer, record the hypotheses (no aliasing the tool cannot see, a main that initializes globals). A proof under a false hypothesis is not a proof.
5. Gate new warnings in CI. A baseline of old warnings needs an owner or it is noise.

## Techniques

- **Linters for local mistakes.** clang-tidy, Semgrep, and the language server catch bug patterns. They miss paths. Use them. Do not cite them as sound.
- **Path-sensitive bugs.** Infer or CodeQL for a class of interprocedural bugs. Read the explanation. A suppressed issue needs a reason.
- **Abstract interpretation.** Cousot and Cousot, POPL 1977, is the framework. A tool in that family computes an over-approximation. If the bad state is not in the abstraction, it is unreachable, given the modeled language.
- **Frama-C or Astrée for C.** Use them when the cost of a missed bug justifies a sound analysis and someone can write the contracts. This is closer to `gas-code-dafny-verification` than to a linter.
- **Annotations.** A tool that needs a contract will stay silent or noisy without one. Budget the annotations for the module you care about.
- **False positives.** Fix the code, add a justified suppression, or tighten the model. Do not lower the tool to zero warnings by turning off the check that found the last real bug.

## Worked pass

```bash
clang-tidy -p build src/foo.c
# or a CodeQL query for the sink you care about
```

Read one finding end to end. If it is real, add a test that would have failed (`gas-code-sanitizers` if it is memory). If it is not real, record why, in the suppression format the tool supports, next to the line. Turning the check off globally is the last resort and it is a decision, not a default.

## Pitfalls

- Calling Semgrep or a style linter a proof of absence.
- A sound tool run on a translation unit that is not the one you ship, with different `#ifdef`s.
- Hundreds of warnings and no triage. The next real bug is invisible.
- Suppressing a whole file because one warning was hard.
- An analyzer that does not see the generated code, where the bug is.

## Pair with

`gas-code-sanitizers`, `gas-code-smt-solvers`, `gas-code-formal-methods-selection`

## Checklist

- [ ] The bug class and the tool's claim (pattern, path-sensitive, or sound) are stated
- [ ] Hypotheses of a sound analysis are written down
- [ ] Warnings are triaged, not globally disabled
- [ ] A real finding has a test or a fix
- [ ] CI runs the same configuration

## Sources

- [Cousot and Cousot, Abstract Interpretation](https://doi.org/10.1145/512950.512973). POPL 1977. The framework sound analyzers implement.
- [clang-tidy](https://clang.llvm.org/extra/clang-tidy/). A linter. Useful, and not a proof of absence.
- [Frama-C](https://frama-c.com/). Value analysis and deductive verification for C. Read the manual for what the value analysis assumes.
- [Infer](https://fbinfer.com/). Interprocedural analysis for a set of bug classes. Read which classes the version you run covers.
