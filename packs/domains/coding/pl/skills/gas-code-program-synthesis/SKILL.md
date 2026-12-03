---
name: gas-code-program-synthesis
description: Use for /gas-code-program-synthesis. Use when a spec, examples, or a sketch should generate a program, and you need a checker because the generator is not a proof.
---

# Program synthesis

Synthesis searches for a program that meets a spec. The spec is the hard part. Examples under-specify. A verifier or a test suite is the acceptance check. A language model that emits code is a proposal generator. It is not a synthesizer until something independent accepts or rejects the proposal.

## Measure first

1. Write the spec: input-output examples, a logical formula, a grammar, or a reference implementation.
2. Write the search space: the grammar or the sketch holes. An unbounded space is not a plan.
3. Every candidate runs through an independent checker: the tests, an SMT query (`gas-code-smt-solvers`), or a differential check (`gas-code-differential-testing`).
4. Record reject reasons. If the checker never rejects, it is not a checker.
5. A synthesized program that passes is still code. Review it. Put it in the repo as source, not as a one-time paste you cannot regenerate.

## Techniques

- **Examples plus a grammar.** Programming-by-example (FlashFill style) needs the grammar of the string language and a ranking, because many programs fit two examples. Add a third example that distinguishes them.
- **Sketch.** Holes filled by a solver, with a specification that is executed. The sketch is the artifact you review.
- **SyGuS.** Syntax-guided synthesis: a grammar and a formula in SMT-LIB. The solution is a term. Verify it in the solver, then read it.
- **CEGIS.** Counterexample-guided inductive synthesis alternates a proposal and a checker. Keep the counterexamples. They are the test suite.
- **Models as proposers.** Treat generated code as an untrusted proposal. The checker is yours. A prompt is not a spec.
- **Regenerate.** Pin the synthesizer version and the spec so a later person can re-run the search (`gas-code-reproducible-research`).

## Worked pass

```text
spec: examples ("a,b" -> ["a","b"], "" -> [], "a," -> ["a",""])
grammar: split, literals, indices
checker: property test on random strings, plus the examples
reject: a program that drops empty fields fails the third example
```

The third example is what makes the spec a spec. Without it, a pretty program that drops empty fields looks correct. Commit the examples and the checker next to the generated source.

## Pitfalls

- Two examples and a claim that the program is unique.
- A checker that imports the candidate and compares it to itself.
- A language-model paste with no test and no grammar.
- A synthesizer timeout reported as "no program exists".
- Generated code you cannot regenerate or diff.

## Pair with

`gas-code-smt-solvers`, `gas-code-property-based-testing`, `gas-code-differential-testing`

## Checklist

- [ ] The spec is independent of the candidate
- [ ] The search space or grammar is stated
- [ ] A checker rejects at least one known-bad program
- [ ] The accepted program is reviewed as source
- [ ] The synthesizer version and the spec are pinned

## Sources

- [Gulwani, Automating String Processing in Spreadsheets Using Input-Output Examples](https://doi.org/10.1145/1926385.1926423). POPL 2011. FlashFill. Examples are not a unique spec.
- [Solar-Lezama, Program Synthesis by Sketching](https://people.csail.mit.edu/asolar/papers/thesis.pdf). The thesis. Holes, a spec, and a solver.
- [SyGuS](https://sygus.org/). The syntax-guided synthesis competition and the language.
- [Alur et al., Syntax-guided synthesis](https://doi.org/10.1109/FMCAD.2013.6679385). FMCAD 2013. The problem statement.
