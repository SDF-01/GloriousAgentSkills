# Performance

Measure CPU, memory, I/O, latency, and throughput before changing code.

Open one skill. Do not load the rest of this sub-pack unless that skill names it.

These skills sit beside the short skills in `packs/domains/coding/skills/`. They do not replace `language-optimization` or the language cards. Algorithm selection that is not specific to a structure in this pack stays in `packs/domains/algorithms/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-code-allocation-reduction` | Use when a profile shows allocation or GC time in the hot path, not when the program is merely large |
| `gas-code-async-io` | Use when threads are blocked on network or disk and the CPU is idle, or when a latency budget cannot afford a thread per request |
| `gas-code-benchmarking` | Use when a speed claim needs a repeatable measurement before and after a change |
| `gas-code-cache-locality` | Use when counters or a cache profiler show the hot loop stalled on loads, not on arithmetic |
| `gas-code-caching-memoization` | Use when the same expensive, pure result is recomputed or refetched and a profile shows that repeated work |
| `gas-code-compiler-optimization` | Use when the hot code is already the right algorithm and you want the compiler and the layout of the binary to match production branches |
| `gas-code-complexity-audit` | Use when runtime grows faster than the input, or when a nested loop or a query is the suspect and you have not measured the slope |
| `gas-code-concurrency-primitives` | Use when threads share mutable state and you need the right primitive, ordering, and failure mode, not a faster single thread |
| `gas-code-cpu-profiling` | Use when a CPU is busy and you need the functions responsible before you edit them |
| `gas-code-hardware-counters` | Use when a CPU profile names the hot function and you need to know whether it is stalled on cache, branch, or the divider |
| `gas-code-memory-profiling` | Use when RSS or a heap grows, or when you must say what retains memory, as opposed to what allocates and dies |
| `gas-code-parallelism` | Use when a CPU profile shows a large independent chunk of work on one core and other cores are idle |
| `gas-code-perf-loop` | Use when a change is supposed to make the system faster and you need the order of work, not a bag of tricks |
| `gas-code-roofline-model` | Use when a numeric kernel should be using the machine and you need to know whether it is bound by bandwidth or by peak flops |
| `gas-code-serialization-io` | Use when a profile shows time in parse, encode, copy, or syscall around bytes, and the format is still a choice |
| `gas-code-simd-vectorization` | Use when a tight numeric loop is retiring, the roofline says you are compute-bound or close, and the compiler is not already vectorizing it |
| `gas-code-tail-latency` | Use when the user feels the slow requests, the mean looks fine, and you need a percentile with a stated load |
| `gas-code-throughput-queueing` | Use when throughput, concurrency, and latency are being traded off and the knee of the curve is the decision |
