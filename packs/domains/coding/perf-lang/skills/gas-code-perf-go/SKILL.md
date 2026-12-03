---
name: gas-code-perf-go
description: Use for /gas-code-perf-go. Use when a Go benchmark or pprof profile shows CPU, allocations, or block time in a named function.
---

# Go performance

Go tells you allocs/op, a CPU profile, and a block profile if you ask. The usual wins are fewer allocations, less copying of large values, and not sharing a mutex that the block profile says is hot. The race detector is not optional when you touch sharing. It is also not a profiler. It slows the program down.

## Measure first

1. `go test -bench -benchmem -count` for the op. Read ns/op and allocs/op.
2. CPU profile: `go test -bench -cpuprofile` and `go tool pprof`. Name the function by flat time.
3. If the goroutine is parked, use a block or mutex profile. A CPU profile of a waiting server is empty in the wrong way.
4. Escape analysis (`go build -gcflags=-m`) when a variable you meant to keep on the stack is allocating.
5. Re-bench with the same count. Run `go test -race` on the package you touched. Do not quote -race timings.

## Techniques

- **Slice reuse.** Pass a `[]byte` into the marshal or append path and reset the length. A fresh slice per call is the allocs/op number.
- **Don't box.** An interface that holds a scalar allocates. A `fmt` call in a hot loop allocates. Keep them out of the profiled function.
- **Value size.** Copying a large struct by value shows up as CPU. Pass a pointer if the lifetime is the call. Do not stash that pointer in a longer-lived object by accident.
- **Map growth.** A map that grows in the hot path reallocates. Size it when you can. A map is also not a dense array (`gas-code-cache-locality`).
- **Timer and ticker leaks.** A `time.After` in a loop allocates and can pin the timer. Use a reusable timer.
- **GOMAXPROCS.** Set it from the budget, not from a wish. Past the knee you are in `gas-code-throughput-queueing`.

## Worked pass

```bash
go test -bench=BenchmarkDecode -benchmem -count=8 -cpuprofile=cpu.out .
go tool pprof -top cpu.out
go test -race ./pkg/decode
```

`flat` in pprof is the function. `cum` is the function plus callees. If `allocs/op` is the regression, `pprof -alloc_space` or `-alloc_objects` names the site. Fix that site and re-run the same bench line.

## Pitfalls

- Reading ns/op from a single noisy run. Use `-count`.
- Leaving `-race` on in the numbers you publish.
- A pool (`sync.Pool`) that retains the high-water mark and looks like a leak across requests. It is a cache. Bound what you put in it.
- String concatenation in a loop. `strings.Builder` exists. Measure it anyway.
- Parallel benchmarks (`b.RunParallel`) that share a map without a lock and pass because the race detector was off.

## Pair with

`gas-code-allocation-reduction`, `gas-code-benchmarking`, `gas-code-concurrency-primitives`

## Checklist

- [ ] benchmem numbers exist before the edit
- [ ] A pprof view names the function
- [ ] Escape or alloc site is identified if allocs/op is the metric
- [ ] The race detector passes on the changed package
- [ ] The same bench line is the after number

## Sources

- [Go diagnostics](https://go.dev/doc/diagnostics). CPU, memory, block, and mutex profiles.
- [testing benchmarks](https://pkg.go.dev/testing#hdr-Benchmarks). benchmem, bytes, and parallel benchmarks.
- [Go blog: Profiling Go Programs](https://go.dev/blog/pprof). The original pprof walkthrough. The flags still start here.
- [Data race detector](https://go.dev/doc/articles/race_detector). Run it when the change shares state. Do not use it as a timer.
