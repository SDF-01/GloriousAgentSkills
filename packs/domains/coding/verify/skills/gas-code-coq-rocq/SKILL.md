---
name: gas-code-coq-rocq
description: Use for /gas-code-coq-rocq. Use when a development already uses Rocq (formerly Coq), or a extracted functional program needs a machine-checked proof.
---

# Rocq and Coq proofs

Rocq is the current name of the Coq prover. The kernel checks a proof term. Extraction can produce OCaml, Haskell, or Scheme. The extracted program is as trustworthy as the extraction setup and the unverified runtime around it. Pin the version. A proof with Admitted is not finished.

## Measure first

1. State the lemma with its forall and its hypotheses. If you are in Software Foundations or CPDT style, the exercise statement is the spec. Do not edit the spec to match a broken proof.
2. Build with the project's documented command (`make`, dune, or `_CoqProject`). Note the Rocq or Coq version.
3. Search for `Admitted`, `Admit`, and axioms. Each one is a hole.
4. If you extract, diff the extracted interface and compile the extracted code. Run a test the proof does not cover: parsing, I/O, and the driver.
5. Rebuild from a clean checkout. A proof that needs a local opam state nobody else has is not done.

## Techniques

- **Small lemmas.** A bullet-structured proof (`-`, `+`, `*`) that names intermediate claims can be reviewed. A single unstructured script often cannot.
- **Automation with a bound.** `lia`, `ring`, and a project hint database are fine when you know the theory they decide. If a tactic solves the goal for the wrong reason, simplify the goal.
- **Extraction boundary.** Put the proved function on one side and the I/O driver on the other. Do not claim the driver is verified.
- **Universe and axiom audit.** `Print Assumptions`. Classical axioms and choice are assumptions. List them next to the theorem.
- **Name the standard library or Mathematical Components.** Do not reinvent a list library. Import the one the project already uses.
- **Pin.** An opam file or a coq-nix toolchain. Same rule as `gas-code-reproducible-research`.

## Worked pass

```text
Lemma find_ok : forall a key i,
  find a key = Some i -> nth_error a i = Some key.
```

Prove that direction and the none direction. `Admitted` on the none direction is a hole in the interesting case. `Print Assumptions find_ok` should not surprise you. Then, if you extract, compile the extracted `find` and run it on an empty list.

## Pitfalls

- Admitted left in a section that the final theorem depends on.
- A tactic that is slow enough that CI skips the file.
- Extraction with flags nobody recorded, so the OCaml does not match the proof.
- Editing a lemma statement in a dependency you do not own.
- Calling the project Coq in a file that only builds with a Rocq release, or the reverse, without saying the version. The name changed. The version pin is the fact that matters.

## Pair with

`gas-code-lean-proofs`, `gas-code-formal-methods-selection`, `gas-code-reproducible-research`

## Checklist

- [ ] The version is pinned
- [ ] Admitted and extra axioms are gone or listed as assumptions
- [ ] The proof builds from a clean tree
- [ ] Extraction, if used, is compiled and tested at the boundary
- [ ] The lemma statement matches the prose claim

## Sources

- [Rocq documentation](https://rocq-prover.org/docs). The current prover docs. Rocq is the renamed Coq.
- [Software Foundations](https://softwarefoundations.cis.upenn.edu/). Pierce and others. The pedagogical path, and a standard for finished exercises: no Admitted.
- [Certified Programming with Dependent Types](http://adam.chlipala.net/cpdt/). Chlipala. How to structure automation so a proof still checks.
- [Coq reference manual, extraction](https://coq.inria.fr/doc/v8.20/refman/addendum/extraction.html). What extraction claims for the 8.20 line. Match the version you pin. Newer Rocq docs supersede this page when you are on Rocq.
