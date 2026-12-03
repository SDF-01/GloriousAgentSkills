---
name: gas-code-compiler-techniques
description: Use for /gas-code-compiler-techniques. Use when you are writing or changing a compiler pass, an IR, or a language tool, and the pass needs a correctness argument and a measurement.
---

# Compiler techniques

A compiler pass rewrites a program. It needs an IR, a notion of when two programs are equivalent, and a test that the rewrite preserves that equivalence. Optimization passes also need a benchmark (`gas-code-compiler-optimization` is the user of a compiler, not the author of one). Do not add a pass you cannot turn off.

## Measure first

1. Write the IR and the invariant (SSA, types, dominance, a stack discipline). A pass that breaks the invariant is wrong even if one test passes.
2. State the equivalence: same observable behavior, or a listed allowed change (evaluation order, extra allocations).
3. Differential-test the pass off and on (`gas-code-differential-testing`) on a corpus, including the program that used to miscompile.
4. If the pass claims a speedup, measure the generated code with `gas-code-benchmarking`, not the compile time alone. Compile time is `gas-code-build-speed`.
5. Keep a dump of the IR before and after. A pass you cannot print is a pass you cannot review.

## Techniques

- **SSA.** Static single assignment makes def-use explicit. Cytron et al. is the construction. Do not invent a half-SSA. Phi nodes are part of the IR, not an inconvenience.
- **One pass, one job.** A pass that also "cleans up" a second problem is two passes. Split them so a bisect can disable one.
- **Analyses before transforms.** A dataflow or a type analysis produces a fact. The transform consumes the fact. Recompute or invalidate the fact if a later pass breaks it.
- **Shrink the test.** A miscompilation reduced to a few IR instructions is the bug report. Csmith-style fuzzing (`gas-code-fuzzing`) finds the seed. Reduction finds the test.
- **Interpret the IR.** An interpreter for the IR catches a pass that the native backend hides. It is the reference in the differential test.
- **Turn it off.** A flag defaults to off until the corpus is clean. Then default it on.

## Worked pass

```text
pass: constant fold on the SSA IR
invariant: types unchanged, dominance preserved
check: interpreter(before) == interpreter(after) on tests/ir
dump: -print-ir=fold
```

When a test disagrees, the dump is the review. Do not debug from the final assembly until the IR interpreter agrees. Assembly bugs are a different pass.

## Pitfalls

- A pass with no interpreter and no equivalence statement.
- Undef or poison treated as a normal value. You will miscompile. Read the IR's rules.
- A "benign" reordering of atomics or volatile accesses.
- Tests that only round-trip pretty-printed source and never execute it.
- An optimization benchmarked on compile time and never on the generated code.

## Pair with

`gas-code-differential-testing`, `gas-code-compiler-optimization`, `gas-code-fuzzing`

## Checklist

- [ ] The IR invariant is written
- [ ] Equivalence is defined
- [ ] A differential test covers the pass off and on
- [ ] IR dumps exist for a failure
- [ ] The pass can be disabled

## Sources

- [LLVM language reference](https://llvm.org/docs/LangRef.html). A real IR: SSA, poison, and what a pass may assume.
- [Cytron, Ferrante, Rosen, Wegman, Zadeck, Efficiently Computing Static Single Assignment Form](https://doi.org/10.1145/115372.115320). ACM TOPLAS 1991. SSA construction.
- [Cooper and Torczon, Engineering a Compiler](https://www.cs.princeton.edu/~appel/modern/). The engineering textbook: IRs, dataflow, and passes.
- [Appel, Modern Compiler Implementation](https://www.cs.princeton.edu/~appel/modern/). A complete compiler with a stated IR. Use it as the engineering companion to the LLVM reference.
