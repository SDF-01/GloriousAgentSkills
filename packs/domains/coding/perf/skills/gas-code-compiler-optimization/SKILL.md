---
name: gas-code-compiler-optimization
description: Use for /gas-code-compiler-optimization. Use when the hot code is already the right algorithm and you want the compiler and the layout of the binary to match production branches.
---

# Compiler optimization: PGO, LTO, BOLT

Profile-guided optimization (PGO), link-time optimization (LTO), and BOLT reorder or specialize a binary using a profile or a whole-program view. They are flags plus a training run, not a reason to skip a profiler. A training run that does not look like production teaches the compiler the wrong branch.

## Measure first

1. Benchmark the release build you ship today. Record the flags. That is the baseline.
2. Collect a profile from a training workload that hits the same branches as production. A unit test suite is usually the wrong profile.
3. Rebuild with the profile. For PGO that is a two-build flow. For BOLT it is a post-link rewrite of a binary built with relocations the tool requires.
4. Re-run the same benchmark and a functional smoke test. Keep the flags only if the metric moves and the tests still pass.
5. Check binary size. LTO and inlining can make i-cache worse. If instruction-cache misses rose, the win is not real (`gas-code-hardware-counters`).

## Techniques

- **PGO.** Instrument or sample, run the training load, then compile with the profile. Clang: `-fprofile-generate` then `-fprofile-use`. GCC: `-fprofile-generate` then `-fprofile-use`. MSVC: `/GENPROFILE` then `/USEPROFILE`.
- **LTO or ThinLTO.** Link-time optimization inlines and dead-strips across translation units. ThinLTO is the version that still parallelizes. Clang: `-flto=thin`. Expect longer links. Cache them (`gas-code-build-speed`).
- **BOLT.** LLVM BOLT reorders functions and basic blocks from a perf profile after the linker is done. Use it when PGO still leaves i-cache misses on a large binary. The binary needs a relocation mode BOLT documents.
- **One training workload.** Write down what the training run does. If production branches differ, rebuild the profile. Do not check in a stale `.profdata` forever.
- **AutoFDO.** A sampling profile converted for the compiler is cheaper to collect than instrumentation on a production-like load. Use the tool's documented converter. Do not hand-edit the profile.
- **Keep a non-PGO build.** Debug and bisect a normal release build. PGO binaries are a poor place to start a correctness hunt.

## Worked pass

```bash
# Clang instrumentation PGO, then a release rebuild
clang++ -O2 -fprofile-generate -o bench.gen bench.cc
./bench.gen training_input
llvm-profdata merge -output=bench.profdata *.profraw
clang++ -O2 -fprofile-use=bench.profdata -flto=thin -o bench bench.cc
```

Compare `bench` to the baseline with the harness in `gas-code-benchmarking`. Then read `perf stat` for `L1-icache-load-misses` before calling the result a win.

## Pitfalls

- Training on tests that never touch the production branch. The compiler then lays out the cold path as if it were hot.
- Checking in a profile from a different compiler version and expecting it to apply.
- Turning on LTO and treating a 2x link time as free. Measure CI (`gas-code-ci-speed`).
- BOLT on a binary built without the relocations BOLT requires. The tool will refuse, or worse, you will ship a half-rewritten binary if you ignore the warning.
- Declaring victory from a microbenchmark that fits in the instruction cache either way.

## Pair with

`gas-code-benchmarking`, `gas-code-build-speed`, `gas-code-hardware-counters`

## Checklist

- [ ] Baseline flags and benchmark are recorded
- [ ] The training workload is described and looks like production
- [ ] PGO, LTO, or BOLT is named, with the exact flags
- [ ] Functional tests pass on the optimized binary
- [ ] The benchmark and i-cache misses are re-measured

## Sources

- [Clang profile-guided optimization](https://clang.llvm.org/docs/UsersManual.html#profile-guided-optimization). Instrumentation and sample-based PGO flags.
- [LLVM link time optimization](https://llvm.org/docs/LinkTimeOptimization.html). What LTO does and how ThinLTO differs.
- [BOLT](https://github.com/llvm/llvm-project/blob/main/bolt/README.md). Post-link layout optimization from a perf profile.
- [AutoFDO](https://github.com/google/autofdo). Converts sampling profiles into a compiler profile.
