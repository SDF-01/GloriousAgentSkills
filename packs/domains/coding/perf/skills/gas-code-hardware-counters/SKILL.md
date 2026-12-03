---
name: gas-code-hardware-counters
description: Use for /gas-code-hardware-counters. Use when a CPU profile names the hot function and you need to know whether it is stalled on cache, branch, or the divider.
---

# Hardware performance counters

Counters count microarchitectural events. They do not name a line of code until you sample on the event. Use the top-down method: front-end bound, back-end bound, bad speculation, or retiring. Drill into the category that is actually large. Collecting fifty events in one run multiplexes them until none of the counts are trustworthy.

## Measure first

1. Start from a CPU profile so you know which process and which function matter (`gas-code-cpu-profiling`).
2. Read a small top-down set: cycles, slots or the vendor's top-down events, cache misses, branch misses. One group that fits in the PMU without multiplexing.
3. Sample on the dominant event (`perf record -e <event>`) so the stacks belong to that stall, not to retired instructions.
4. Write the category: "this loop is backend memory-bound" or "frontend instruction-cache-bound" or "retiring, so the algorithm or SIMD is next".
5. Change that one thing. Re-collect the same events. A layout change that does not move the miss counter did not work.

## Techniques

- **Top-down.** Yasin's method, as implemented in VTune and in `perf stat` top-down groups, stops you from staring at a counter that is not the bottleneck.
- **Misses, not just references.** A high reference count with a tiny miss rate is a loop that hits L1. Leave it alone unless it is retiring and you can do less work.
- **Branch misses.** A miss rate that is high on a data-dependent branch is a guess problem. Sort, split the loop, or make the branch invariant. Do not sprinkle `__builtin_expect` on a 50/50 branch.
- **Store and load mix.** A loop that is store-bound needs fewer stores, not a faster divide. Look at the store buffer and write-back events your CPU documents.
- **Multiplexing.** If `perf stat` says it multiplexed, split the event set and run twice. Scaled counts on a short run lie.
- **Permissions.** Production hosts often restrict counters. Note when you are looking at a cloud VM that virtualizes or hides PMUs. A zero is not a perfect cache.

## Worked pass

```bash
perf stat -d -d ./bench
perf record -g -e LLC-load-misses ./bench
perf report
```

`-d -d` adds a cache hierarchy summary. If LLC misses dominate, the next edit is layout or working set (`gas-code-cache-locality`), not a new instruction schedule. If the pipeline is retiring a high fraction of slots, you need less work or wider work (`gas-code-simd-vectorization`), not a prefetch.

## Pitfalls

- Comparing raw miss counts across different CPUs or different event names that do not mean the same thing.
- Trusting a counter on a VM that does not virtualize the PMU. Check the platform doc.
- Optimizing retired-instruction count downward by adding stalls. Instructions retired can fall while wall time rises.
- Reading a ratio with a tiny denominator. A 100% miss rate on 20 references is noise.
- Using counters to skip the functional test. A fast wrong result still fails.

## Pair with

`gas-code-cpu-profiling`, `gas-code-cache-locality`, `gas-code-roofline-model`

## Checklist

- [ ] The hot function comes from a CPU profile
- [ ] A top-down category is named from a small event set
- [ ] Sampling on that event shows stacks in your function
- [ ] Multiplexing is avoided or called out
- [ ] The same events are re-collected after one change

## Sources

- [perf-stat(1)](https://man7.org/linux/man-pages/man1/perf-stat.1.html). Counting events, including the top-down groups perf knows.
- [Intel VTune top-down](https://perf.wiki.kernel.org/index.php/Tutorial). The cookbook version of the top-down method.
- [Yasin, A Top-Down method for performance analysis and counters architecture](https://doi.org/10.1109/ISPASS.2014.6844459). ISPASS 2014. The paper behind the method VTune implements.
- [Linux kernel perf wiki](https://perf.wiki.kernel.org/index.php/Tutorial). How events are named and why a short multiplexed run is not a measurement.
