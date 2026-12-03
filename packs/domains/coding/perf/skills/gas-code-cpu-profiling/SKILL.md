---
name: gas-code-cpu-profiling
description: Use for /gas-code-cpu-profiling. Use when a CPU is busy and you need the functions responsible before you edit them.
---

# CPU profiling

A CPU profile is a histogram of stacks while the processor was running your code. Start there when utilization is high. Start with off-CPU or tracing when utilization is low and the wall clock is still bad. Optimize the widest stack that your change can actually shrink.

## Measure first

1. Confirm the core is busy: `top`, `pidstat`, or the runtime's own CPU number. Note whether you are looking at one hot thread or a pool.
2. Take a sampling profile of 10 to 30 seconds under the real load, or under a benchmark that reproduces it. A one-second profile of startup is a different question.
3. Read self time and cumulative time. Cumulative time points at a caller. Self time points at the function itself.
4. Write one sentence: "N% of samples are in function F doing W." If you cannot, you do not have a target yet.
5. Change that target. Profile again. The stack should shrink. A benchmark (`gas-code-benchmarking`) says whether the wall clock followed.

## Techniques

- **Sampling, not instrumentation, first.** A sampling profiler (`perf`, `py-spy`, async-profiler, Instruments) barely perturbs the program. An instrumented tracer can become the bottleneck.
- **Dwarf or frame pointers.** Broken stacks blame the wrong function. On Linux, build with frame pointers or a working unwind, or use a profiler that understands the runtime (Java, Go, Python).
- **On-CPU versus off-CPU.** `perf record -g` sees running code. Wall-clock pain in locks and I/O needs off-CPU events or a runtime block profile.
- **Differential.** Compare two profiles. A function that was 2% and is now 30% is the regression. A function that is 30% in both is the baseline, not the bug you just added.
- **Do not chase the runtime.** Allocators, GC, and the profiler itself appear in stacks. Attribute them to the caller that forced the work, then decide if that caller is yours.
- **One change.** Rewriting three frames at once makes the next profile unreadable.

## Worked pass

```bash
perf record -g -F 199 -- ./bench
perf report --stdio --no-children | head -40
# or a flame graph from the same data
perf script | stackcollapse-perf.pl | flamegraph.pl > flame.svg
```

Pick the widest frame you own. If it is a library, look at how you call it before you fork the library. Languages: `py-spy top`, `go tool pprof`, `async-profiler`, `dotnet-trace`, Instruments Time Profiler. Use the one that understands that runtime (`gas-code-perf-python`, `gas-code-perf-go`, `gas-code-perf-jvm`, `gas-code-perf-dotnet`).

## Pitfalls

- A CPU profile of an idle server. You will optimize whatever woke up once.
- Trusting a profile taken under a debugger or a debug build.
- Inlining hiding the real function. Look at the caller and at a build with enough symbols.
- Optimizing a 4% frame while a 40% frame sits above it.
- Sampling so rarely that the top is noise. Raise the duration before you raise the frequency into overhead.

## Pair with

`gas-code-benchmarking`, `gas-code-perf-loop`, `gas-code-hardware-counters`

## Checklist

- [ ] CPU was busy during the capture
- [ ] The capture is long enough to be stable
- [ ] One function and its share of samples are written down
- [ ] Symbols and stacks are readable
- [ ] A second profile shows that share dropped

## Sources

- [perf](https://perf.wiki.kernel.org/index.php/Main_Page). The Linux profiler wiki: record, report, and events.
- [Brendan Gregg, Linux perf examples](https://www.brendangregg.com/perf.html). A worked map of perf commands and flame graphs.
- [pprof](https://github.com/google/pprof). The profile viewer used by Go and many other runtimes.
- [Gregg, Systems Performance, 2nd ed.](https://www.brendangregg.com/systems-performance-2nd-edition-book.html). Method: measure, then drill into the hot stack, then change one thing.
