---
name: gas-code-advanced-type-systems
description: Use for /gas-code-advanced-type-systems. Use when a bug class should be unrepresentable, and you are choosing types, effects, or a proof-carrying signature rather than another runtime check.
---

# Advanced type systems

A type system moves a class of errors to compile time. The design is which class, and what the programmer must then write. Parametricity, ownership, effects, and refinement are different tools. Add one. A type that nobody can inhabit will be bypassed with a cast, and the cast is the bug.

## Measure first

1. Name the bug that should become a type error: a null, a unit mix-up, an effect in a pure function, a use after move, an unvalidated string at a sink.
2. Show a snippet that is illegal after the change and the message the compiler produces. If the message is incomprehensible, the type is not done.
3. Show a snippet that is legal and is the intended use. A type only the author can construct is a private language.
4. Count the casts, `any`, and escape hatches the change added. Each one is a hole in the claim.
5. If the property is a theorem rather than a type the compiler already has, it belongs in `gas-code-lean-proofs` or `gas-code-coq-rocq`, not in a comment.

## Techniques

- **Newtypes.** A distinct type for an identifier, a currency, or a validated email. Construction is the only validation site.
- **Algebraic data.** A sum type for a state machine so a field cannot appear in the wrong state. Exhaustiveness is the test.
- **Ownership and borrowing.** Rust's model, or an equivalent discipline, for use-after-free and data races in safe code. Unsafe is a hole. Audit it (`gas-code-sanitizers`).
- **Effects and capabilities.** A function type that does not mention IO cannot perform it, in a language that actually enforces that. A naming convention is not an effect system.
- **Refinement or contracts.** A predicate on a value (non-empty, positive, normalized). The checker is either static, a runtime check at the boundary, or a proof. Say which.
- **Parametricity.** A polymorphic function that cannot inspect the type parameter cannot branch on it. Use that as a design, not as a surprise.

## Worked pass

```text
before: parse(s: str) -> UserId    # returns a stringly id, callers re-validate
after:  parse(s: str) -> Result[UserId, ParseError]
illegal: query(user_supplied_str)   # query wants UserId
legal:   match parse(s): UserId -> query
```

The illegal line must fail the build. Add one test that the legal line still accepts a known-good value and rejects the empty string. Do not add a `UserId.trust(str)` without an owner and a comment that names the already-validated boundary.

## Pitfalls

- A wrapper type with an implicit conversion back to the raw type. You undid the type.
- Casts at every call site so the build stays green.
- An effect system that is a comment, plus a runtime that still does IO.
- Encoding a theorem the compiler will not check, and calling it a type.
- A type so heavy the next change uses `Object` or `any`.

## Pair with

`gas-code-formal-methods-selection`, `gas-code-sanitizers`, `gas-code-compiler-techniques`

## Checklist

- [ ] The bug class that is now a type error is named
- [ ] An illegal snippet fails the build
- [ ] A legal snippet is the documented use
- [ ] Casts and escape hatches are counted
- [ ] Runtime checks remain at the boundary the type does not cover

## Sources

- [Pierce, Types and Programming Languages](https://www.cis.upenn.edu/~bcpierce/tapl/). The book site. Parametric polymorphism, sums, and what a type system proves.
- [Harper, Practical Foundations for Programming Languages](https://www.cs.cmu.edu/~rwh/pfpl/). The book, online from the author. Judgments and progress and preservation.
- [Rust reference, behavior considered undefined](https://doc.rust-lang.org/reference/behavior-considered-undefined.html). The boundary of the safe type system.
- [TypeScript handbook, narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html). What the checker narrows, and what it does not. Types are erased at runtime.
