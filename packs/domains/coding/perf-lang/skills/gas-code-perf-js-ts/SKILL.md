---
name: gas-code-perf-js-ts
description: Use for /gas-code-perf-js-ts. Use when a Node or browser CPU profile shows time in your function, in GC, or in a deopt, and the hot path is JavaScript.
---

# JavaScript and TypeScript performance

V8 is fast on monomorphic, numeric, non-allocating code and slow on the shapes you change underneath it. Profile in the browser Performance panel or with Node's CPU profiler. Do not micro-optimize a route whose time is a database query (`gas-code-sql-query-tuning`). TypeScript types are erased. They do not make the emitted JavaScript faster.

## Measure first

1. Take a CPU profile under load. In Node, `node --cpu-prof`. In the browser, the Performance panel with screenshots off so you are not measuring the tool.
2. Note GC time. A sawtooth of allocations is `gas-code-allocation-reduction`.
3. If the function should be hot and simple but is slow, check for deopts: polymorphic calls, `arguments` leaks, or a try/catch around the whole loop in old patterns. The flag set changes by Node version. Read the current V8 or Node diagnostics page before you add flags.
4. Benchmark with a harness that warms up (tinybench, benchmark.js, or hyperfine around a whole process). A single `console.time` around a cold function includes parse and optimize.
5. Re-profile. The function's self time should drop.

## Techniques

- **Stable shapes.** Objects used in a hot loop should keep one set of fields, initialized in one order. Adding a property later splits the hidden class.
- **Typed arrays for numeric bulk.** `Float64Array` and friends are dense. A normal array of numbers can be dense too until a hole or a non-number makes it not. Do not mix.
- **Don't allocate in the loop.** A fresh object, closure, or sliced string per element shows up as GC. Reuse a buffer when the lifetime is the call.
- **JSON and parse.** If the profile is `JSON.parse` or `stringify`, the format is the cost (`gas-code-serialization-io`).
- **Async overhead.** A microtask per row is the bug. Batch, or the event loop is the profile (`gas-code-async-io`).
- **Bundle the right file.** A slow browser start is often script size. That is `gas-code-build-speed` and the network, not a tighter loop.

## Worked pass

```bash
node --cpu-prof --cpu-prof-interval=100 app.js
# open the generated .cpuprofile in Chrome DevTools or speedscope
```

Read self time. If it is `JSON.parse`, measure bytes. If it is your `map` callback allocating, rewrite that callback and profile again. Confirm with a warmed-up bench, not one call.

## Pitfalls

- Optimizing TypeScript types and expecting a faster runtime. The runtime sees JavaScript.
- A microbenchmark that the JIT optimizes more than the real call site, because the real site is polymorphic.
- Spreading a large array (`[...xs]`) on a hot path. That copies.
- A browser profile taken with extensions enabled.
- Quoting a Node flag from an old article that this version ignores or that traces so much it becomes the bottleneck.

## Pair with

`gas-code-cpu-profiling`, `gas-code-allocation-reduction`, `gas-code-async-io`

## Checklist

- [ ] A CPU profile names the function in the shipping runtime
- [ ] GC time is separated from script time
- [ ] Hidden-class or deopt trouble is checked only if the function should already be fast
- [ ] The benchmark is warmed up
- [ ] A second profile shows the self time dropped

## Sources

- [Node.js diagnostics](https://nodejs.org/en/learn/diagnostics/user-journey). CPU profiles, heap snapshots, and the flags the current docs support.
- [V8 blog](https://v8.dev/blog). Hidden classes, elements kinds, and deopts, from the engine that runs the code.
- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance). How to record a browser profile you can trust.
- [Speedscope](https://github.com/jlfwong/speedscope). A viewer for the `.cpuprofile` Node writes.
