---
name: gas-code-benchmarking
description: Use for /gas-code-benchmarking. Use when a speed claim needs a repeatable measurement before and after a change.
---

# Benchmarking

A benchmark answers one question: did this change move one metric, on this machine, by enough to matter. It is not a profiler and it does not explain a flame graph. Write the metric down before you time anything.

## Measure first

1. Name one metric: time per op, throughput, bytes, or allocations per op.
2. Pin the story: CPU, governor, compiler, flags, data size, and thread count. A laptop on battery is not that story.
3. Warm up until the series is stable. JIT and caches need more warmup than a C function.
4. Report a distribution. Median and a high percentile, or a confidence interval. A single sample is an anecdote.
5. Change one factor. Re-run the same harness. Keep the change only if the intervals separate in the direction you claimed.

## Techniques

- **Time the op, not the process.** Argument parsing, file open, and printing sit outside the timed region.
- **Sink the result.** Stop the compiler deleting the work. Use `DoNotOptimize`, `black_box`, or a checksum you print.
- **Fixed input.** Same bytes and the same seed. An unseeded random input is a different benchmark each run.
- **Two sizes.** A win at N=64 that reverses at N=1e7 is a complexity story, not a constant-factor story. See `gas-code-complexity-audit`.
- **Statistical comparison.** Hyperfine, Criterion, and JMH exist so you do not invent a t-test on three samples.
- **Same binary flags.** Compare `-O2` to `-O2`. A debug build versus a release build is not a code change.

## Worked pass

```bash
hyperfine --warmup 5 --min-runs 20 --export-json before.json './bench --impl old'
# one change, same flags
hyperfine --warmup 5 --min-runs 20 --export-json after.json './bench --impl new'
```

Read mean, standard deviation, and min. If the confidence intervals overlap, you did not measure a difference. For Java, use JMH with a forked JVM instead of a loop inside `main`.

## Pitfalls

- Benchmarking a debug build, or a build with different inlining than production.
- Thermal throttling and background scans treated as a regression.
- Dead-code elimination making the "fast" version do nothing.
- Using the mean of a heavy-tailed latency sample. Use a percentile (`gas-code-tail-latency`).
- Changing the algorithm and the flags in one commit, then naming one of them as the cause.

## Pair with

`gas-code-cpu-profiling`, `gas-code-complexity-audit`, `gas-code-perf-loop`

## Checklist

- [ ] The metric, machine, and flags are written next to the numbers
- [ ] Warmup and run count are stated
- [ ] The result is consumed so the compiler cannot delete it
- [ ] Before and after use the same harness
- [ ] The change is kept only if the metric moved

## Sources

- [Hyperfine](https://github.com/sharkdp/hyperfine). CLI benchmark runner with warmup, min-runs, and export.
- [Google Benchmark user guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md). C++ microbenchmarks, DoNotOptimize, and iteration control.
- [Criterion.rs](https://bheisler.github.io/criterion.rs/book/getting_started.html). Rust harness with outlier handling and comparison.
- [JMH](https://github.com/openjdk/jmh). OpenJDK microbenchmark harness. Forks a JVM so dead code and profile pollution do not decide the result.
