---
name: gas-code-perf-dotnet
description: Use for /gas-code-perf-dotnet. Use when a .NET profile shows CPU in your method, the allocator, or the JIT, and you need the runtime's own tools.
---

# .NET performance

.NET is fast when the hot path does not allocate, the JIT has seen the code, and async continuations are not the hidden cost. Start with `dotnet-counters` and a trace. Do not rewrite to spans because a blog did. Rewrite the method the trace names.

## Measure first

1. `dotnet-counters` for CPU, GC heap size, and allocation rate under the load. A high allocation rate with a busy GC is `gas-code-allocation-reduction` in this runtime.
2. Collect a `dotnet-trace` or a PerfView CPU sample. Name the method.
3. If the method is not your code, look at the caller. Framework time is often your LINQ or your formatting.
4. BenchmarkDotNet the method in isolation, in Release, with the tiered JIT warmed up. In-process `Stopwatch` around a cold method measures the JIT.
5. Re-collect the counter that moved.

## Techniques

- **Span and slice when you already have the bytes.** `Span<T>` and `Memory<T>` remove a copy and an allocation. They do not make a slow algorithm fast.
- **Avoid LINQ on the hot path.** The profile will show `Enumerable` iterators and allocations. A loop allocates nothing. Measure before you ban LINQ everywhere.
- **Struct versus class.** A small struct copied once can beat a class. A large struct copied through an interface boxes or copies. Look at the IL or the disassembly if the profile is surprising.
- **ValueTask and async.** An async state machine on a path that is usually synchronous allocates or at least complicates the stack. Use it when you measured a wait (`gas-code-async-io`).
- **Pooling.** `ArrayPool<T>.Shared` for large buffers you can return in a finally. Forgetting to return is a leak (`gas-code-memory-profiling`).
- **Tiered compilation.** The first calls are not the steady state. BenchmarkDotNet handles warmup. A single request in a test does not.

## Worked pass

```bash
dotnet-counters monitor --process-id <pid> System.Runtime
dotnet-trace collect --process-id <pid> --profile cpu-sampling --duration 00:00:20
```

Open the trace in PerfView or the Visual Studio profiler. The inclusive time of your method is the target. If `GC` frames dominate, the allocators are the callers of `new`. Fix the hottest caller.

## Pitfalls

- Benchmarking Debug, or benchmarking with the debugger attached.
- A `Span` stored past the stack frame it points at. That is a lifetime bug.
- String interpolation in a log that is disabled but still allocates the string. Guard it or use a logger that takes the template.
- Comparing .NET Framework and .NET numbers as if they were the same runtime.
- Server GC versus workstation GC changed in the same edit as the code. You will not know which won.

## Pair with

`gas-code-allocation-reduction`, `gas-code-benchmarking`, `gas-code-memory-profiling`

## Checklist

- [ ] Counters name allocation rate or CPU before the edit
- [ ] A trace names the method
- [ ] BenchmarkDotNet is Release and warmed up
- [ ] Pooled buffers are returned on every path
- [ ] The same counter is re-read after the change

## Sources

- [.NET diagnostics](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/). dotnet-counters, dotnet-trace, and dumps.
- [BenchmarkDotNet](https://benchmarkdotnet.org/articles/overview.html). The harness that warms up the JIT and reports allocations.
- [PerfView](https://github.com/microsoft/perfview). CPU and GC analysis for ETW traces.
- [Runtime libraries performance guidelines](https://learn.microsoft.com/en-us/dotnet/standard/native-interop/best-practices). Marshalling and copy costs when you cross into native code. Stay on the managed side unless this page describes your call.
