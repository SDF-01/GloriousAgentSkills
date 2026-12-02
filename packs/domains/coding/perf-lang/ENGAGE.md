# Language and GPU performance sub-pack

Use after `gas-code-perf-loop` has a baseline and a profile. Pick the one skill for the runtime the hot path runs in. Pair with the matching `language-*` skill in `../skills/` for general idioms.

| Skill | Use when |
|---|---|
| `gas-code-perf-python` | CPython: vectorize, compile hot loops with Numba, Cython, or PyO3 |
| `gas-code-perf-rust` | Rust: release profiles, Criterion, clones, bounds checks, LTO |
| `gas-code-perf-cpp` | C++: containers, copies, allocation, toolchain, sanitizers |
| `gas-code-perf-go` | Go: pprof, benchstat, escape analysis, GOGC and GOMEMLIMIT, PGO |
| `gas-code-perf-js-ts` | Node.js, Bun, Deno, or browser main thread: V8 shapes, workers, Wasm |
| `gas-code-perf-jvm` | Java, Kotlin, Scala: JMH, JFR, async-profiler, GC choice |
| `gas-code-perf-dotnet` | C# and .NET: BenchmarkDotNet, Span, pooling, GC modes |
| `gas-code-gpu-cuda-kernels` | Writing or tuning CUDA kernels with Nsight |
| `gas-code-gpu-triton-kernels` | Custom fused PyTorch kernels in Triton or via torch.compile |
| `gas-code-sql-query-tuning` | A slow query: EXPLAIN ANALYZE, indexes, statistics, N+1 |

Vision-model latency stays in `packs/domains/computer-vision/ENGAGE.md` (`gas-cv-performance`).
