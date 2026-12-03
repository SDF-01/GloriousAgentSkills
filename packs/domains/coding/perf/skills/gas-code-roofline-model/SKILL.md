---
name: gas-code-roofline-model
description: Use for /gas-code-roofline-model. Use when a numeric kernel should be using the machine and you need to know whether it is bound by bandwidth or by peak flops.
---

# Roofline model

The roofline plots attainable performance against arithmetic intensity (flops per byte moved). A kernel under the slanted roof is bandwidth-bound: do less traffic or move more useful work per byte. A kernel under the flat roof is compute-bound: do fewer flops or use wider SIMD or a faster unit. A kernel far under both roofs is latency, overhead, or a bug.

## Measure first

1. Count flops and bytes for the kernel from the code, for the N you run. Intensity = flops / bytes. Count compulsory traffic, then note extra traffic from poor locality.
2. Take the machine roofs from a published benchmark or from the vendor: STREAM-like bandwidth for the memory level you hit, and peak flops for the precision you use (scalar, FMA, or tensor). Label the level (DRAM, L2).
3. Time the kernel. Performance = flops / seconds.
4. Place the point. Write which roof is closest and how far below it you are.
5. Optimize only toward that roof. Re-plot the point. A bandwidth-bound kernel does not need a new instruction schedule first.

## Techniques

- **Intensity from the source.** A stencil that re-reads neighbors is bandwidth-bound. A dense GEMM that reuses a tile is compute-bound if the tile fits. Write the reuse.
- **Right roof.** DRAM roof and L2 roof are different lines. A kernel that fits in L2 should not be judged against DRAM peak.
- **Precision.** FP64, FP32, and FP16 peaks differ. Do not compare an FP32 kernel to an FP64 roof.
- **Useful flops.** Flops spent on a redundant recompute count only if you choose to count them. Say which.
- **Ridge point.** The knee where the slanted roof meets the flat roof is the intensity you need to become compute-bound. If your intensity is far left of it, raise reuse or cut bytes.
- **Pair with counters.** LLC and DRAM counters (`gas-code-hardware-counters`) tell you which roof you are actually on.

## Worked pass

```text
kernel: y[i] = a*x[i]+y[i]   (DAXPY)
bytes: 3*N*8 (read x, read y, write y)   flops: 2*N
intensity: 2/(24) = 0.083 flop/byte
DRAM roof: 200 GB/s -> bandwidth roof at this intensity: 16.6 GFLOP/s
measured: 14 GFLOP/s -> near the roof, stop
```

A point at 2 GFLOP/s on this kernel is not a SIMD problem yet. It is overhead or a working set that is not streaming.

## Pitfalls

- Using theoretical DRAM peak from a datasheet when STREAM on that box is half of it. Measure the roof or cite the benchmark.
- Counting cache hits as DRAM bytes, which makes a compute-bound kernel look bandwidth-bound.
- A roofline of the whole application. The model is for a kernel. The rest of the app is Amdahl (`gas-code-parallelism`).
- Ignoring launch and dispatch overhead on a GPU kernel that is tiny (`gas-code-gpu-cuda-kernels`).
- Treating the roof as a target you must hit. Some kernels are latency-bound and the roof is not the next edit.

## Pair with

`gas-code-hardware-counters`, `gas-code-simd-vectorization`, `gas-code-gpu-cuda-kernels`

## Checklist

- [ ] Flops, bytes, and intensity are written for a named kernel
- [ ] The roof and the cache level are labeled
- [ ] Measured performance is placed against that roof
- [ ] The next edit matches the binding constraint
- [ ] The point is re-plotted after the edit

## Sources

- [Williams, Waterman, Patterson, Roofline](https://doi.org/10.1145/1498765.1498785). CACM 2009. The model: intensity, bandwidth roof, compute roof.
- [LBNL roofline](https://crd.lbl.gov/departments/computer-science/par/research/roofline/). The group that published the model, with follow-on work.
- [STREAM](https://www.cs.virginia.edu/stream/). McCalpin's bandwidth benchmark. Use it, or a cited run, as the DRAM roof.
- [Intel advisor roofline](https://crd.lbl.gov/departments/computer-science/par/research/roofline/). A tool that plots the point instead of making you do it by hand.
