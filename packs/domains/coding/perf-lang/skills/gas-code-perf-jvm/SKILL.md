---
name: gas-code-perf-jvm
description: Use for /gas-code-perf-jvm. Use when a Java or Kotlin service is CPU-busy, allocating, or pausing, and you need JFR or async-profiler rather than a guess about the GC.
---

# JVM performance

The JVM you measure must be warmed up and running the flags you ship. A cold `main` is a JIT story. Java Flight Recorder and async-profiler tell you methods, allocations, and lock contention. Change the method they name. Tuning GC flags before you know the allocation rate is how pauses get more mysterious.

## Measure first

1. Confirm steady state: the load has been running long enough that the hot methods are compiled. Note the JDK version and the GC (`-Xlog:gc` or JFR).
2. Take a JFR recording or an async-profiler CPU sample for a real interval, not a second.
3. If the wall clock is GC, record allocation rate and the collector. The fix is usually fewer allocations (`gas-code-allocation-reduction`), not a bigger heap, unless the live set actually does not fit.
4. If the stack is a lock, use a lock or monitor profile (`gas-code-concurrency-primitives`).
5. JMH any microbenchmark. Re-record JFR after the change.

## Techniques

- **JFR first.** It is in the JDK. Start it with `jcmd <pid> JFR.start`. It covers CPU, allocation, and latencies without a third-party agent.
- **async-profiler.** It shows Java and native frames together, which JFR's method sample sometimes splits. Use it when the hot frame is in a native library or the JIT's stub.
- **Allocation profile.** A TLAB allocation sample names the `new` site. Escape analysis only removes the allocation the JIT can see. A virtual call or a stored reference defeats it.
- **Don't box.** A stream over a primitive that boxes will show `Integer.valueOf`. A loop does not. Measure. Streams outside the hot path are fine.
- **Container limits.** The JDK must see the container's CPU and memory. A heap sized to the host inside a small cgroup will be killed. Set `-XX:MaxRAMPercentage` or an explicit `-Xmx` from the limit.
- **JMH for tiny code.** Forks, warmup iterations, and `@BenchmarkMode`. A loop in `main` is not a result (`gas-code-benchmarking`).

## Worked pass

```bash
jcmd <pid> JFR.start duration=30s filename=app.jfr
jfr print --events jdk.ExecutionSample app.jfr | head
# or
asprof -d 30 -f flame.html <pid>
```

Read the execution samples. Then open `jdk.ObjectAllocationSample` if GC is the complaint. Fix the hottest site that is your code. A site inside the JDK is a clue about how you call it.

## Pitfalls

- Comparing pause times across ZGC, G1, and Parallel as if the application work were constant. Throughput and pause are a trade.
- A heap dump as the first tool for a CPU problem (`gas-code-memory-profiling` is for retention).
- Microbenchmarking with the wrong JDK than production.
- Logging a large object graph on the hot path. `toString` allocates and shows up as your code.
- Agent overhead left on in production because the debug port was convenient.

## Pair with

`gas-code-allocation-reduction`, `gas-code-benchmarking`, `gas-code-memory-profiling`

## Checklist

- [ ] JDK version, GC, and heap limit are recorded
- [ ] The process was warm during the recording
- [ ] JFR or async-profiler names a method or an allocation site
- [ ] JMH is used if the claim is about a small method
- [ ] A second recording checks the same event

## Sources

- [jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html). Start JFR and request a heap dump from the JDK.
- [JFR runtime events](https://docs.oracle.com/en/java/javase/21/jfapi/flight-recorder.html). What a recording contains and how to start one.
- [async-profiler](https://github.com/async-profiler/async-profiler). CPU, allocation, and lock profiles with Java and native frames.
- [JMH](https://github.com/openjdk/jmh). Forked JVM microbenchmarks.
