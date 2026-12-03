---
name: gas-code-parallelism
description: Use for /gas-code-parallelism. Use when a CPU profile shows a large independent chunk of work on one core and other cores are idle.
---

# Parallelism

Parallelism spends extra cores on independent work. It does not fix a serial dependency, a contended lock, or a job smaller than the scheduling cost. State the independent unit, the merge step, and the core count you will actually get in production.

## Measure first

1. Time the serial version at the production input size (`gas-code-benchmarking`).
2. Confirm the work is independent: no loop-carried dependence except a reduction you can name (sum, min, append-to-private-buffers).
3. Time 1, 2, and N threads, where N is the core budget. Record speedup and the point it flattens.
4. If speedup collapses, profile contention and bandwidth (`gas-code-hardware-counters`, `gas-code-concurrency-primitives`) before adding threads.
5. Check the result against the serial result on the same input. Parallel and wrong is not a speedup.

## Techniques

- **Data parallel library first.** OpenMP, Rayon, TBB, C++ execution policies, or the runtime's pool. A hand-rolled thread per element is how you oversubscribe.
- **Grain size.** The task must be large enough to hide spawn cost. Batch items. A parallel loop over 8-byte records often loses.
- **Private accumulation.** Each worker writes its own buffer or partial reduction. Merge at the end. A shared vector under a lock is serial.
- **Don't oversubscribe.** Match workers to the budget, and do not put a parallel loop inside a parallel loop that already filled the machine.
- **Amdahl.** Write the serial fraction you measured. If 40% is serial, 16 cores cannot beat 2.5x. Spend the effort on the serial fraction or stop.
- **Determinism.** Reductions on floats and the order of appends change results. Decide if the parallel result must match serial bitwise, and test that decision.

## Worked pass

```text
threads  time    speedup
1        8.0s    1.0
2        4.3s    1.9
4        2.6s    3.1
8        2.4s    3.3   <- flattened
```

The flatten is the finding. Look at bandwidth or at the serial merge before you ask for 16 cores. Compare output to the one-thread run.

## Pitfalls

- Parallelizing a loop that shares a cache line (`gas-code-cache-locality`). Speedup goes backwards.
- Nested thread pools that create hundreds of threads and spend the win on context switches.
- A race on the output index. The program is faster and silently drops elements.
- Assuming the CI runner has the same core count as production. Pin the test to a count.
- GPU or SIMD work launched as if it were free threads. Those are different skills.

## Pair with

`gas-code-concurrency-primitives`, `gas-code-roofline-model`, `gas-code-benchmarking`

## Checklist

- [ ] Serial baseline at production N is recorded
- [ ] The independent unit and the reduction are named
- [ ] Speedup at 1, 2, and N is recorded
- [ ] Output is checked against the serial result
- [ ] The core budget is the one production has

## Sources

- [OpenMP 5.2 specification](https://www.openmp.org/specifications/). The parallel loop and reduction constructs.
- [oneTBB](https://uxlfoundation.github.io/oneTBB/main/tbb_userguide/Migration_Guide.html). Intel oneTBB, now at the UXL Foundation. Use it for task grain size and arenas.
- [Rayon](https://docs.rs/rayon/latest/rayon/). Work-stealing data parallelism for Rust.
- [Amdahl, Validity of the single processor approach](https://doi.org/10.1145/1465482.1465560). AFIPS 1967. The bound on speedup from the serial fraction.
