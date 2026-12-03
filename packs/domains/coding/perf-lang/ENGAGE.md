# Language and accelerator performance

Apply a language or GPU tactic only after a profile names the hot spot.

Open one skill. Do not load the rest of this sub-pack unless that skill names it.

These skills sit beside the short skills in `packs/domains/coding/skills/`. They do not replace `language-optimization` or the language cards. Algorithm selection that is not specific to a structure in this pack stays in `packs/domains/algorithms/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-code-gpu-cuda-kernels` | Use when a numeric kernel is already on an NVIDIA GPU and Nsight says whether it is latency, bandwidth, or compute bound |
| `gas-code-gpu-triton-kernels` | Use when a PyTorch hotspot is a memory-bound pointwise or reduction kernel and you want a custom kernel without writing CUDA by hand |
| `gas-code-perf-cpp` | Use when a C++ profile names a hot function and the next edit is the language, the standard library, or the build flags |
| `gas-code-perf-dotnet` | Use when a .NET profile shows CPU in your method, the allocator, or the JIT, and you need the runtime's own tools |
| `gas-code-perf-go` | Use when a Go benchmark or pprof profile shows CPU, allocations, or block time in a named function |
| `gas-code-perf-js-ts` | Use when a Node or browser CPU profile shows time in your function, in GC, or in a deopt, and the hot path is JavaScript |
| `gas-code-perf-jvm` | Use when a Java or Kotlin service is CPU-busy, allocating, or pausing, and you need JFR or async-profiler rather than a guess about the GC |
| `gas-code-perf-python` | Use when a Python profile shows time in your function or in the interpreter, and you must decide between less Python, a better algorithm, or a native kernel |
| `gas-code-perf-rust` | Use when a Rust profile or a criterion benchmark names a hot function, a clone, or a lock |
| `gas-code-sql-query-tuning` | Use when a statement is slow and you have its plan, its rows, and the indexes that plan used |
