---
name: gas-code-hpc-mpi
description: Use for /gas-code-hpc-mpi. Use when a numerical workload no longer fits one machine and you are splitting a grid, a matrix, or a batch across ranks.
---

# MPI and distributed numerical kernels

MPI is explicit messages. A fast single-node kernel can become a communication-bound program the moment you split it. Measure compute and wait separately. Scale from 1 rank to N on a fixed problem per rank (weak) and on a fixed total problem (strong). Those are different claims.

## Measure first

1. Time the kernel on 1 rank. That is the baseline (`gas-code-benchmarking`).
2. Instrument or trace time in compute versus time in `MPI_Wait` or the collective. MPI profiling hooks or a tool the site documents (the implementation's profiler, or Nsight Systems if the ranks also use GPUs).
3. Run a strong-scaling series and a weak-scaling series if you claim both. Record efficiency.
4. Check the answer against the 1-rank result within the numerical tolerance (`gas-code-numerical-stability`). Reduction order will change bits.
5. Change one thing: the decomposition, the collective, or the overlap. Re-time. Do not retune the single-node kernel in the same measurement.

## Techniques

- **Overlap.** Start a nonblocking exchange of the halo, compute the interior, then wait. The timeline should show compute covering the wait. If it does not, the halo is too expensive or the message is too late.
- **Collectives.** Use the collective that matches the pattern (`MPI_Allreduce`, `MPI_Alltoallv`) instead of a hand-rolled loop of sends, unless a trace shows the collective is the bug.
- **Decomposition.** Split the dimension that keeps the halo small relative to the interior. A 1-D split of a 3-D grid sends more surface than a 2-D or 3-D split at large rank counts.
- **One rank first.** A bug in the sequential kernel is not an MPI bug. The 1-rank path must call the same numerical code.
- **GPU ranks.** If each rank drives a GPU, the relevant guide is NCCL for the collective and `gas-code-gpu-cuda-kernels` for the kernel. Do not MPI-send a buffer the GPU still owns without a sync the docs require.
- **Reproducible reductions.** If you need bitwise agreement, you need a deterministic reduction order and you will pay for it. Otherwise publish the tolerance.

## Worked pass

```text
ranks   time    efficiency (strong)
1       100 s   1.00
2        55 s   0.91
4        32 s   0.78
8        28 s   0.45
```

Efficiency fell off at 8. The next artifact is a trace of wait time, not another compiler flag. If wait is in the halo, change the decomposition. Compare the field to the 1-rank field before you accept the faster run.

## Pitfalls

- A scaling plot that starts at 8 ranks so the ugly region is off camera.
- Deadlock from a send/recv order that only works for one rank count.
- An `Allreduce` inside a loop that should have been a local sum plus one reduce.
- Ignoring NUMA and calling it MPI. Pin ranks and measure again.
- A tolerance so loose the parallel result skips an iteration and looks faster.

## Pair with

`gas-code-parallelism`, `gas-code-numerical-stability`, `gas-code-roofline-model`

## Checklist

- [ ] A 1-rank baseline exists
- [ ] Compute time and wait time are separated
- [ ] Strong or weak scaling is named and plotted
- [ ] The answer matches the 1-rank result within a stated tolerance
- [ ] One communication change is the thing you re-measured

## Sources

- [MPI 4.1 standard](https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report.pdf). The standard. Point-to-point, collectives, and what a correct program may assume.
- [Open MPI documentation](https://docs.open-mpi.org/). A widely used implementation. Use its profiling and binding docs for the runtime you launch.
- [NCCL user guide](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/index.html). Collectives across GPUs when ranks are not only CPUs.
- [PETSc](https://petsc.org/release/docs/). Distributed sparse kernels with MPI already in the library, when the workload is a linear solve.
