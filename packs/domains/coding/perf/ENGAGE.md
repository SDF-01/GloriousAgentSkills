# Performance method sub-pack

Use when code is correct but too slow, too memory hungry, or too jittery. Every skill here assumes a measured baseline. No baseline, start at `gas-code-perf-loop`.

Language-specific tuning is `../perf-lang/ENGAGE.md`. Build and CI speed is `../build/ENGAGE.md`. Algorithm choice for a known problem class is `packs/domains/algorithms/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-code-perf-loop` | One full cycle: metric, baseline, profile, one change, re-measure, keep or revert |
| `gas-code-benchmarking` | You need numbers you can trust and a fair A/B comparison |
| `gas-code-cpu-profiling` | Finding which functions burn CPU, flame graphs, on-CPU versus off-CPU |
| `gas-code-memory-profiling` | Memory grows, peaks too high, or GC dominates |
| `gas-code-complexity-audit` | A slow path may hide an accidental quadratic |
| `gas-code-caching-memoization` | The same expensive result is computed or fetched repeatedly |
| `gas-code-cache-locality` | Memory-bound loops, data layout, false sharing |
| `gas-code-simd-vectorization` | CPU-bound numeric or byte loops that could use SIMD |
| `gas-code-parallelism` | CPU-bound work that should use more cores |
| `gas-code-concurrency-primitives` | Shared mutable state: locks, atomics, channels, lock-free |
| `gas-code-async-io` | The program mostly waits on network, disk, or databases |
| `gas-code-tail-latency` | p99 is bad while averages look fine |
| `gas-code-throughput-queueing` | Capacity planning, Little's law, finding the bottleneck resource |
| `gas-code-allocation-reduction` | Profiles show heavy allocation or GC time |
| `gas-code-compiler-optimization` | Free speed from flags, LTO, PGO, BOLT, and reading assembly |
| `gas-code-serialization-io` | Time goes to parsing, encoding, or many small writes |
| `gas-code-hardware-counters` | Why a hot spot is slow: IPC, cache misses, branch misses, top-down |
| `gas-code-roofline-model` | Is a numeric kernel compute bound or memory bound |
