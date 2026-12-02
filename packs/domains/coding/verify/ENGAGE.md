# Research-grade verification sub-pack

Use when ordinary example tests are not enough evidence. Start at `gas-code-formal-methods-selection` when someone asks for proofs or formal verification, so the tool matches the risk and the budget.

| Skill | Use when |
|---|---|
| `gas-code-formal-methods-selection` | Picking between model checking, SMT verifiers, proof assistants, and testing |
| `gas-code-property-based-testing` | Generated inputs and properties with shrinking, stateful tests |
| `gas-code-fuzzing` | Coverage-guided fuzzing of parsers and untrusted input |
| `gas-code-sanitizers` | ASan, UBSan, TSan, MSan, Miri, and race detectors in CI |
| `gas-code-differential-testing` | No oracle: compare implementations or use metamorphic relations |
| `gas-code-mutation-testing` | Does the suite actually catch bugs, not just run lines |
| `gas-code-static-analysis` | Dataflow, taint, abstract interpretation, CodeQL, Semgrep, Infer |
| `gas-code-tla-plus` | Model checking a concurrent or distributed design |
| `gas-code-dafny-verification` | Pre and postconditions and loop invariants checked by SMT (Dafny, Verus, Kani, Frama-C) |
| `gas-code-smt-solvers` | Encoding constraints, equivalence checks, symbolic execution with Z3 or cvc5 |
| `gas-code-lean-proofs` | Machine-checked proofs in Lean 4 with Mathlib |
| `gas-code-coq-rocq` | Proofs and extraction in the Rocq Prover (formerly Coq) |
