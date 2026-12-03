---
name: language-optimization
description: Speed up language hot paths: complexity, allocation, I/O, concurrency. Use when code is correct but slow.
---
## Method

1. **Measure.** Name the metric (latency p95, throughput, allocs, CPU). Prefer a benchmark or profiler over gut feel.
2. **Locate.** Find the hot function or query. Do not rewrite cold code.
3. **Choose the algorithm** (`packs/domains/algorithms/ENGAGE.md`) before micro-tuning syntax.
4. **Then language tactics:**

| Concern | Prefer |
|---|---|
| CPU loop | Contiguous data, fewer branches, avoid work in the inner loop |
| Allocations | Reuse buffers; reserve capacity; avoid per-iteration heap |
| I/O | Batch, async/pipeline, or mmap when the language supports it |
| Concurrency | Share-nothing or clear ownership; avoid locks in the hot path |
| SQL | Indexes matching predicates; avoid N+1; project needed columns |

5. **Re-measure.** Keep the change only if the metric moves enough to matter.

## Pair with

One `language-*` skill in this domain, one `/gas-code-` skill from a coding sub-pack, or one specialist-catalog `*-pro` skill via `packs/domains/claude-templates/ENGAGE.md`.
