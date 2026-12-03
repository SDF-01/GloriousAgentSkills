# Verification

Produce evidence with tests, sanitizers, solvers, or a proof assistant.

Open one skill. Do not load the rest of this sub-pack unless that skill names it.

These skills sit beside the short skills in `packs/domains/coding/skills/`. They do not replace `language-optimization` or the language cards. Algorithm selection that is not specific to a structure in this pack stays in `packs/domains/algorithms/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-code-formal-methods-selection` | Use when a component needs stronger evidence than tests, and you must pick a method that fits the property and the team |
| `gas-code-tla-plus` | Use when a concurrent or distributed design needs an invariant checked on a model before you write more code |
| `gas-code-dafny-verification` | Use when a sequential algorithm has a stated precondition and postcondition and you want the verifier to prove them |
| `gas-code-lean-proofs` | Use when a mathematical statement or a pure algorithm should be a theorem in Lean, checked by the kernel |
| `gas-code-coq-rocq` | Use when a development already uses Rocq (formerly Coq), or a extracted functional program needs a machine-checked proof |
| `gas-code-smt-solvers` | Use when a finite check, a path condition, or a program verifier reduces to a formula in a theory the solver supports |
| `gas-code-property-based-testing` | Use when a function should satisfy a property for many inputs and you can state that property without naming each input |
| `gas-code-fuzzing` | Use when a parser, decoder, or API should not crash, hang, or violate an assertion on hostile or accidental inputs |
| `gas-code-mutation-testing` | Use when the tests pass and you want to know whether they would fail if the code were wrong |
| `gas-code-sanitizers` | Use when C, C++, or Rust unsafe code should fail immediately on memory errors, races, undefined behavior, or leaks |
| `gas-code-static-analysis` | Use when a bug class should be ruled out on all paths, or reported from the source, without executing each path |
| `gas-code-differential-testing` | Use when two implementations, or an old and a new one, should agree on inputs you can generate |
