---
name: gas-code-smt-solvers
description: Use for /gas-code-smt-solvers. Use when a finite check, a path condition, or a program verifier reduces to a formula in a theory the solver supports.
---

# SMT solvers

An SMT solver decides a formula in a theory: bitvectors, linear arithmetic, arrays, uninterpreted functions. The answer is sat, unsat, or unknown. Unsat of a negation is a proof of the property only if the encoding is faithful. Unknown and timeout are not unsat. Z3 and cvc5 are solvers. They are not a specification.

## Measure first

1. Write the property in English, then the formula. One quantifier alternation you did not mean will turn a check into a timeout.
2. Name the theory: `QF_BV`, `QF_LIA`, arrays, or whatever the SMT-LIB logic is. Do not mix a theory the solver handles with one you hope it handles.
3. Run with a timeout. Record sat, unsat, or unknown. For sat, keep the model. For unsat, keep the version of the solver.
4. Check the model against the program. A model that does not correspond to a real input is an encoding bug.
5. Pin the solver version. A result you cannot replay is not evidence.

## Techniques

- **Encode the negation.** Ask whether the bad state is reachable. Unsat means no model of the bad state, inside the encoding.
- **Bitvectors for machine integers.** Linear integer arithmetic does not wrap. If the code wraps, use bitvectors or you proved a different program.
- **Keep formulas small.** A whole-program dump that times out is not a verifier. Verify the path or the function the change touched.
- **Read unknown.** Increase the timeout once. If it stays unknown, change the encoding or the invariant. Do not report unknown as success.
- **Use the solver through a verifier when you have one.** Dafny (`gas-code-dafny-verification`) and similar tools generate the formula and the frame condition. Hand-written SMT is for a finite lemma or a puzzle the verifier cannot see.
- **Replay in CI.** The `.smt2` file and the solver flag belong in the repo if the claim depends on them.

## Worked pass

```bash
z3 -smt2 property.smt2
# (check-sat) -> unsat
```

If the file says `(check-sat)` and the answer is `sat`, print the model (`(get-model)`) and turn it into a test. If the answer is `unknown`, you have no result. Pin the Z3 version in the script comment and in CI.

## Pitfalls

- Proving unsat of the wrong formula, such as a missing constraint that makes the bad state trivially impossible.
- Using reals for a program that uses floats (`gas-code-numerical-stability`). Real arithmetic is not IEEE-754.
- A timeout flipped to sat by a solver bug you did not version-pin.
- Quantifiers with no pattern or trigger, so the solver loops, and a blog tells you to add `assert` until it stops.
- Trusting a model you did not translate back to an input.

## Pair with

`gas-code-dafny-verification`, `gas-code-formal-methods-selection`, `gas-code-static-analysis`

## Checklist

- [ ] The SMT-LIB logic is named
- [ ] sat, unsat, or unknown is recorded with a timeout
- [ ] A sat model is turned into a test or an explanation
- [ ] Integers versus bitvectors match the code
- [ ] The solver version and the formula are replayable

## Sources

- [SMT-LIB](https://smt-lib.org/). The language and the logics. Use it to name what you asked.
- [Z3 guide](https://microsoft.github.io/z3guide/). The solver most verifiers call, and how to read a model.
- [cvc5](https://cvc5.github.io/). An SMT solver with a documented set of theories. Use it when you need a second implementation.
- [de Moura and Bjørner, Z3: An Efficient SMT Solver](https://doi.org/10.1007/978-3-540-78800-3_24). TACAS 2008. What Z3 is.
