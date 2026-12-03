---
name: gas-code-simd-vectorization
description: Use for /gas-code-simd-vectorization. Use when a tight numeric loop is retiring, the roofline says you are compute-bound or close, and the compiler is not already vectorizing it.
---

# SIMD and vectorization

SIMD applies one instruction to several lanes. It pays when the loop is simple, the data is contiguous and aligned enough, and the trip count is large next to the vector width. If the compiler already vectorizes and the counters say you are memory-bound, hand-written intrinsics will not move the benchmark.

## Measure first

1. Confirm the loop is hot and not memory-bound (`gas-code-cpu-profiling`, `gas-code-roofline-model`).
2. Read the compiler vectorization report (`-fopt-info-vec`, `-Rpass=loop-vectorize`, or the IDE's equivalent). Note why it refused: dependence, gather, or a call in the loop.
3. Time scalar versus auto-vectorized versus a hand kernel, at the production N and at a small N. Small N often gets slower.
4. Check the result. Lane reduction order changes floats. Integer overflow and remainder lanes (the tail) must be tested.
5. Re-check the roofline point. A perfect vector kernel that reloads the same line from DRAM is still at the bandwidth roof.

## Techniques

- **Let the compiler try.** A straight loop over a contiguous array of primitives, with a visible trip count and no opaque call, is the case auto-vectorization is built for. Fix the blockage before you write intrinsics.
- **Portable wrappers.** Highway, or the language's portable SIMD (Rust `std::simd` is still a portable-SIMD story you must pin to a compiler version), keeps you off per-CPU intrinsics until a profile says one ISA matters.
- **Tail.** Process `n % lanes` with a scalar cleanup or a masked final iteration. Forgetting the tail is a wrong answer, not a small error.
- **Alignment and aliasing.** Tell the compiler the pointers do not alias (`restrict`, or separate slices) when that is true. Do not say it when it is not.
- **Integer and saturate.** Widening, saturating, and horizontal reductions have specific instructions. Match the semantics you tested, not the instruction that is one cycle faster.
- **ISA baseline.** Ship a baseline (SSE4.2, NEON, AVX2) you actually require, and a dispatch path only if you measured a higher ISA on the machines that have it.

## Worked pass

```bash
clang++ -O2 -Rpass=loop-vectorize -Rpass-missed=loop-vectorize -o bench bench.cc
perf stat -e cycles,instructions ./bench
```

If the report says the loop vectorized and IPC is already high but the roofline is on the slanted roof, stop. If the report says "unsafe dependent memory operations", that dependence is the next edit, or the reason you stay scalar.

## Pitfalls

- Intrinsics around a loop the compiler already vectorized. You will be slower and wrong in the tail.
- Gather and scatter of pointer-chasing data. The vector unit waits on misses.
- A horizontal reduction written as a chain of dependencies. Throughput collapses.
- Testing only a multiple of the lane width.
- Assuming AVX-512 is free. Frequency throttling can erase the lane win. Measure on the CPU you ship.

## Pair with

`gas-code-roofline-model`, `gas-code-compiler-optimization`, `gas-code-cache-locality`

## Checklist

- [ ] The loop is hot and not clearly bandwidth-bound
- [ ] The compiler report is recorded
- [ ] Scalar and vector results match on a tail that is not a multiple of the width
- [ ] The ISA baseline is stated
- [ ] The benchmark at production N moved

## Sources

- [GCC vectorization](https://gcc.gnu.org/projects/tree-ssa/vectorization.html). What the GCC vectorizer needs to see.
- [LLVM vectorizer remarks](https://llvm.org/docs/Vectorizers.html). How to read loop and SLP vectorizer output.
- [Intel Intrinsics Guide](https://www.agner.org/optimize/). The instruction you are about to emit, with its operation.
- [Google Highway](https://github.com/google/highway). A portable SIMD layer so the first version is not a single ISA.
