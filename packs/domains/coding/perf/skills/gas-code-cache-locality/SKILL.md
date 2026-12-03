---
name: gas-code-cache-locality
description: Use for /gas-code-cache-locality. Use when counters or a cache profiler show the hot loop stalled on loads, not on arithmetic.
---

# Cache locality

A cache miss costs tens to hundreds of cycles. Reordering fields and loops so that the next load is the next line is often a larger win than a clever instruction. Confirm the stall first. A loop that is already arithmetic-bound will not move when you pack structs.

## Measure first

1. Read cache misses and stalled cycles, not just instructions retired. `perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses` is the first cut. A real diagnosis uses the top-down events in `gas-code-hardware-counters`.
2. Name the loop and the data structure it walks.
3. Note the working set versus L1, L2, and LLC. A set that fits in L2 and one that does not are different problems.
4. Change layout or access order. Re-measure the same events and the benchmark.

## Techniques

- **SoA when the loop uses one field.** An array of structs loads cold fields onto the same line. A struct of arrays loads only the hot column. Do this for the hot column, not for every type in the program.
- **AoS when the loop uses the whole object.** Chasing one object at a time wants the fields together. Splitting them adds misses.
- **Contiguous storage.** A `vector`, slice, or arena beats a pointer-linked node for a scan. Pointer chasing is a miss per node.
- **Loop order.** Walk the matrix in the order it is stored. For row-major data, the inner index is the column.
- **Hot and cold split.** Fields used every iteration stay in the hot struct. Fields used on a rare branch move out so they do not evict the hot line.
- **Prefetch only after a miss is proven.** A software prefetch of the next useful line can hide latency. A prefetch of data you do not use evicts data you do.

## Worked pass

```bash
perf stat -e cycles,instructions,L1-dcache-load-misses,LLC-load-misses -- ./bench
perf c2c record ./bench
perf c2c report
```

`perf c2c` is for false sharing: two cores writing different fields of one line. If that is the picture, split the line. If the picture is a cold scan, fix layout or order instead.

## Pitfalls

- Packing structs and adding padding bugs or unaligned atomic fields.
- SoA for a structure that is almost always touched as a whole. You pay two misses.
- False sharing: two threads bump adjacent counters on one 64-byte line.
- Prefetch distance copied from a blog and never checked against the miss counter.
- Micro-optimizing a loop whose working set already fits in L1.

## Pair with

`gas-code-hardware-counters`, `gas-code-simd-vectorization`, `gas-code-roofline-model`

## Checklist

- [ ] Miss or stall counters are recorded before the layout change
- [ ] The hot loop and the structure it walks are named
- [ ] Working set is compared to a cache level
- [ ] False sharing is checked when more than one core writes
- [ ] The same counters and the benchmark are re-run

## Sources

- [Drepper, What Every Programmer Should Know About Memory](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf). Cache hierarchy, lines, associativity, and why layout dominates.
- [perf-stat(1)](https://man7.org/linux/man-pages/man1/perf-stat.1.html). Counting cache events on Linux.
- [perf-c2c(1)](https://man7.org/linux/man-pages/man1/perf-c2c.1.html). Cache-to-cache and false-sharing report.
- [Agner Fog, optimization manuals](https://www.agner.org/optimize/). Microarchitecture, instruction tables, and calling conventions for the CPU you measure on.
