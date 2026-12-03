---
name: gas-code-dafny-verification
description: Use for /gas-code-dafny-verification. Use when a sequential algorithm has a stated precondition and postcondition and you want the verifier to prove them.
---

# Dafny verification

Dafny checks annotations with an SMT solver. A green program is a proof of those annotations, not of the English you meant. Write the postcondition first. Then write the code. A missing invariant is a failing proof, which is the tool working.

## Measure first

1. Write the postcondition as a predicate a caller can use. Include what the method does not change (`reads`, `modifies`).
2. State preconditions that the caller must prove. Do not hide them as assumptions inside the method.
3. Run the verifier. A timeout is not a proof. Split the lemma or write the invariant the solver cannot guess.
4. Prove one method before you annotate the file. A file of unproved assumptions is a comment.
5. Keep the verification in the build. A proof that is not rechecked will rot.

## Techniques

- **Postcondition first.** The specification is the artifact. The code is one witness. If you cannot write the postcondition, you are not ready for Dafny.
- **Loop invariants.** The solver does not invent a non-trivial invariant. Write what is true at the head of the loop, including the bounds.
- **Termination.** A `decreases` clause for a recursive function or a loop the verifier will not guess. A non-terminating loop is not a proof of a postcondition.
- **Lemmas.** A fact the solver cannot see becomes a lemma with its own proof. Do not `assume` it.
- **Ghost code.** Ghost variables can name a quantity the proof needs. They must not affect compiled behavior. Do not use them to paper over a missing runtime check.
- **The compiled language.** Dafny compiles to another language. The proof is about the Dafny. The runtime of the target is outside the proof. Say so.

## Worked pass

```text
method Find(a: seq<int>, key: int) returns (idx: int)
  ensures idx == -1 || (0 <= idx < |a| && a[idx] == key)
  ensures idx == -1 ==> forall i :: 0 <= i < |a| ==> a[i] != key
```

That pair of ensures is the spec. A method that returns 0 on an empty sequence fails it. Fix the code or admit you meant a different spec. Do not weaken the ensures until the failure is understood.

## Pitfalls

- `assume` to get a green check. You compiled an assumption.
- A postcondition that does not mention the result.
- Timeouts treated as success because the IDE stayed quiet.
- Verifying a rewritten algorithm and shipping the old one.
- A modifies clause so wide the caller cannot use the method.

## Pair with

`gas-code-smt-solvers`, `gas-code-formal-methods-selection`, `gas-code-lean-proofs`

## Checklist

- [ ] Preconditions and postconditions are written before the proof is declared done
- [ ] Loop invariants and decreases clauses are present where the verifier needs them
- [ ] There is no assume left on the path you claim
- [ ] The verifier terminates with a proof, not a timeout
- [ ] The check runs in the build

## Sources

- [Dafny reference manual](https://dafny.org/latest/DafnyRef/DafnyRef). The language: methods, ensures, invariants, and decreases.
- [Getting started with Dafny](https://dafny.org/latest/OnlineTutorial/guide). The online tutorial. Use it to learn the annotation style, then specify your code.
- [Leino, Dafny: An Automatic Program Verifier for Functional Correctness](https://dafny.org/latest/DafnyRef/DafnyRef). The paper that defines what the verifier claims.
- [Z3 guide](https://microsoft.github.io/z3guide/). The solver under Dafny. Read it when a proof fails for a quantifier reason.
