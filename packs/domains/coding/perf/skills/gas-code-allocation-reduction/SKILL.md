---
name: gas-code-allocation-reduction
description: Use for /gas-code-allocation-reduction. Use when a profile shows allocation or GC time in the hot path, not when the program is merely large.
---

# Allocation reduction

Heap traffic is a speed problem when the allocator or the collector sits on the critical path. Cutting allocations that do not show up in a profile is churn with no payoff. Reuse, reserve, and stack or arena storage are the usual moves, in that order, after you know the rate.

## Measure first

1. Record allocations per operation and bytes per operation, plus the time spent in the allocator or collector. A single "memory" number is not enough.
2. Attribute the hot sites. Use a sampling allocator profiler (tcmalloc heap profile, Memory Profiler, async-profiler alloc, Instruments Allocations, or `perf` with a userspace allocator) so you name functions, not just a total.
3. Separate short-lived garbage from retained memory. A sawtooth that returns to baseline is GC pressure. A rising baseline is a leak or a cache, and it is a different skill (`gas-code-memory-profiling`).
4. Change one site. Re-measure the same op count. Keep the change only if allocs per op or pause time moved enough to matter.

## Techniques

- **Reserve.** Call `reserve`, `ensureCapacity`, or the language equivalent before a loop that appends a known count. Geometric growth is fine for cold paths. It is waste on a hot one you already sized.
- **Reuse buffers.** Keep a scratch buffer on the caller or in a pool keyed by thread. Reset length. Do not free and reallocate the same shape every iteration.
- **Stop boxing.** A hot `interface{}`, `Object`, `Option` heap wrapper, or string built for a log line that is disabled still allocates. Pass scalars and write into a caller buffer.
- **Arena or region.** When many objects die together, allocate them in a bump region and free the region. Do this only where lifetimes are obvious. An arena that outlives the request retains everything.
- **Small-string and small-vector.** SSO and inline storage remove the heap for the common short case. Measure the cutoff. A huge inline buffer blows the stack and the cache.
- **Batch.** One allocation of N slots beats N allocations. Build the batch outside the per-item loop.

## Worked pass

```text
# Go: allocs/op is the metric, not just ns/op
go test -bench=BenchmarkParse -benchmem -count=10 ./pkg/parse
# Python: which lines allocate
python -m memray run -o before.bin bench.py && memray stats before.bin
```

Read `B/op` and `allocs/op` (Go) or the top allocating stacks (memray, py-spy, or Scalene). Change the hottest site only, then run the same command again.

## Pitfalls

- Pooling objects that are cheaper to allocate than to lock and reset. A pool with a mutex on a tiny object can lose.
- Clearing a buffer by allocating a new one and dropping the old one.
- Holding a reused buffer across a call that stores it. The next iteration overwrites the caller's data.
- Treating a GC percentage from an idle process as the production rate. Measure under the real allocation rate.
- Rewriting cold startup code that runs once.

## Pair with

`gas-code-memory-profiling`, `gas-code-benchmarking`, `gas-code-cache-locality`

## Checklist

- [ ] Allocations per op and allocator or GC time are recorded before the edit
- [ ] The hot site is a named function, not a guess
- [ ] Short-lived traffic is distinguished from retained memory
- [ ] The buffer or arena lifetime is stated
- [ ] The same benchmark shows the metric moved

## Sources

- [Go testing: memory benchmarks](https://pkg.go.dev/testing#hdr-Benchmarks). benchmem reports allocs/op and bytes/op next to ns/op.
- [tcmalloc heap profiler](https://github.com/google/tcmalloc). Sampling heap profiles that attribute bytes to call stacks.
- [memray](https://bloomberg.github.io/memray/). Bloomberg's Python memory profiler, including allocation stacks.
- [Drepper, What Every Programmer Should Know About Memory](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf). Allocator and cache behavior that makes fewer, denser allocations faster.
