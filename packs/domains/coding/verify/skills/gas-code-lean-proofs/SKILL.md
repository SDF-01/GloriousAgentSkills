---
name: gas-code-lean-proofs
description: Use for /gas-code-lean-proofs. Use when a mathematical statement or a pure algorithm should be a theorem in Lean, checked by the kernel.
---

# Lean proofs

Lean checks a proof term. A sorry is not a theorem. A tactic script that nobody can replay is a liability. State the theorem in the language of the library you are using (mathlib, or your own), prove it, and keep the build reproducing that check.

## Measure first

1. Write the statement. Include the hypotheses. A theorem with a hidden classical assumption or a missing side condition is a different theorem.
2. Decide whether you are proving a property of a function in this repo or a mathematical fact. Import the smallest library that already has the definitions.
3. Build. `sorry`, `admit`, and an axiom you added are listed, not hidden.
4. Replay the proof on a clean machine or in CI. A proof that needs an unpinned toolchain will bit-rot.
5. If the statement changed to make the proof easier, say that in the commit. The statement is the claim.

## Techniques

- **Statement first.** The type of the theorem is the spec. Tactics fill the term. Read the type after every tactic that might have changed the goal.
- **Library search.** mathlib likely has the lemma. A parallel formalization of the reals is not the task.
- **Small lemmas.** A 400-tactic proof is unreviewable. Name the intermediate facts.
- **No new axioms.** If you add an axiom, it is an assumption, and every downstream theorem depends on it. Prefer a hypothesis.
- **Computation.** A `native_decide` or a reduction is fine when the statement is decidable and the time is bounded. Do not use it to skip a proof you do not understand. Pin the trusted kernel path the project documents.
- **Version pin.** Lean and mathlib move together. Pin the toolchain file. A green proof on an unstated nightly is not reproducible (`gas-code-reproducible-research`).

## Worked pass

```text
theorem find_correct (a : List Int) (key : Int) :
    match find a key with
    | none => ∀ i, i < a.length → a[i]? ≠ some key
    | some i => a[i]? = some key
```

The match is the spec. Fill it with lemmas about lists, not with a rewritten `find` that returns something easier. Delete every `sorry` before you call it proved. `lake build` in CI is the check.

## Pitfalls

- A `sorry` left in a branch that is not the goal you think. Later goals can close around it.
- Proving a helper that is not the statement you showed the reader.
- Importing a theorem whose hypotheses you did not read (choice, a nonempty instance).
- An unpinned mathlib commit. Tomorrow's import fails or, worse, means something else.
- A paper proof and a Lean file that are not about the same quantifiers.

## Pair with

`gas-code-coq-rocq`, `gas-code-formal-methods-selection`, `gas-code-reproducible-research`

## Checklist

- [ ] The theorem statement includes its hypotheses
- [ ] The build lists no sorry and no extra axiom
- [ ] The toolchain or mathlib commit is pinned
- [ ] CI rebuilds the proof
- [ ] The statement matches the claim in the prose

## Sources

- [Theorem Proving in Lean 4](https://lean-lang.org/theorem_proving_in_lean4/). The language manual: terms, tactics, and what the kernel checks.
- [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/). How mathlib statements are written and searched.
- [Lean language reference](https://lean-lang.org/doc/reference/latest/). The current reference. Prefer it over a blog for syntax.
- [de Moura and Ullrich, The Lean 4 Theorem Prover and Programming Language](https://doi.org/10.1007/978-3-030-79876-5_37). CADE 2021. What Lean 4 is.
