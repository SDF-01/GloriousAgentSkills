---
name: gas-code-gpu-cuda-kernels
description: Use for /gas-code-gpu-cuda-kernels. Use when a numeric kernel is already on an NVIDIA GPU and Nsight says whether it is latency, bandwidth, or compute bound.
---

# CUDA kernels

A CUDA kernel is fast when occupancy, memory coalescing, and the roofline agree. Launching a kernel is not a measurement. Profile with Nsight Compute or Nsight Systems before you rewrite the indexing. A kernel that moves less useful data beats a kernel with more clever math.

## Measure first

1. Time the kernel alone, not the whole process. CUDA events or Nsight give GPU time. Host wall time includes launch, sync, and copies.
2. Record bytes moved and achieved bandwidth against the device's measured peak, and flops against the peak for the precision you use (`gas-code-roofline-model`).
3. Read the stall reason Nsight names: long scoreboard (memory), barrier, or math pipe. That sentence picks the next edit.
4. Count copies. A kernel that is 20 microseconds next to a 2 millisecond memcpy is not the bottleneck.
5. Change one thing: coalescing, tile size, or the copy. Re-profile the same kernel.

## Techniques

- **Coalesce.** Adjacent threads in a warp should touch adjacent addresses. A stride of 32 is 32 transactions. Column versus row is the usual bug.
- **Shared memory as a tile.** Load a tile cooperatively, synchronize, then reuse it. Bank conflicts show up as a serialized shared-memory access. Padding one column is the usual fix.
- **Occupancy is not the goal.** Enough warps to hide latency matters. More warps that spill registers or thrash the cache do not.
- **Fuse kernels.** Two kernels that reload the same data pay the DRAM roof twice. Fuse them when the profile shows the reload and the launch gap.
- **Streams and overlap.** Copy and compute overlap only if they are in different streams and the copy is async. A default-stream sync kills the overlap. Nsight Systems shows the gap.
- **Numeric correctness.** Atomics, reductions, and fast-math change results. Compare against a serial CPU result on a small input before you trust the speedup.

## Worked pass

```bash
ncu --set full -o report ./app
nsys profile -o timeline ./app
```

In the Nsight Compute report, read Memory Workload Analysis and the roofline. If DRAM throughput is near the roof, stop rewriting math. If it is far below and the access pattern is strided, fix indexing. Host-side `cudaDeviceSynchronize` around every launch will dominate a small kernel. Batch the launches.

## Pitfalls

- Profiling a debug build or a kernel compiled without line info and then guessing the line.
- Shared-memory bank conflicts ignored because occupancy looks high.
- Unified memory page migration blamed on the kernel. The timeline shows the fault. Prefetch or copy explicitly.
- A block size copied from a blog for a different GPU.
- Fast-math that breaks a later convergence test. The speedup is not real if the solver does more iterations.

## Pair with

`gas-code-roofline-model`, `gas-code-gpu-triton-kernels`, `gas-code-numerical-stability`

## Checklist

- [ ] GPU time is separated from copies and launch overhead
- [ ] A stall reason or a roofline point is recorded
- [ ] The access pattern is stated (coalesced or not)
- [ ] A small input matches a trusted result
- [ ] The same Nsight view is captured after one change

## Sources

- [CUDA C++ Programming Guide](https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html). Execution model, memory spaces, and streams.
- [CUDA C++ Best Practices Guide](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html). Coalescing, occupancy, and transfer overlap.
- [Nsight Compute](https://docs.nvidia.com/nsight-compute/NsightCompute/index.html). Kernel-level stalls, memory workload, and roofline.
- [Nsight Systems](https://docs.nvidia.com/nsight-systems/UserGuide/index.html). Timeline of kernels, copies, and sync on the host.
