---
name: gas-code-gpu-triton-kernels
description: Use for /gas-code-gpu-triton-kernels. Use when a PyTorch hotspot is a memory-bound pointwise or reduction kernel and you want a custom kernel without writing CUDA by hand.
---

# Triton kernels

Triton is a Python DSL that tiles a kernel into blocks and asks the compiler to pipeline memory. It is the right tool when the bottleneck is a fused elementwise or a small matmul variant you can describe as pointers and masks. It is the wrong tool when Nsight would have told you the time is in a library GEMM you should not reimplement.

## Measure first

1. Profile the eager PyTorch program first (`gas-code-perf-python` is the wrong layer; use the PyTorch profiler or Nsight). Name the op sequence that a fusion would collapse.
2. Time the Triton kernel against the PyTorch op on the same shape, dtype, and device. Include warmup. The first launch compiles.
3. Autotune block sizes on the shape you ship. A config that wins on 1024 can lose on 128.
4. Check a reference on CPU or in eager mode, including the masked tail when the size is not a multiple of the block.
5. Re-read the profile. If the kernel is now a sliver next to a copy, stop.

## Techniques

- **Mask the tail.** A block that runs past N must be masked. An unmasked store past the tensor is memory corruption, not a rounding error.
- **Block pointer versus raw pointer.** Use the style the current Triton tutorial uses for your version, and pin the version. The load and store APIs have changed.
- **Fuse memory traffic.** The win is one load of x and one store of f(x), not a faster exp. Count bytes.
- **Autotune.** `triton.autotune` over block size and warps, keyed by the shape. Cache the compiled kernel. Do not autotune on every request.
- **Stay in the same dtype.** A cast to FP32 inside a FP16 kernel can erase the bandwidth win and change the numerics (`gas-code-numerical-stability`).
- **Call it from a graph when you can.** torch.compile or a CUDA graph around a tiny kernel removes launch overhead that otherwise dominates.

## Worked pass

```python
# Time after warmup. Do not time the compile.
for _ in range(10):
    y = kernel(x)
torch.cuda.synchronize()
```

Compare `y` to the eager formula with `torch.allclose` and a stated rtol for the dtype. Then run the PyTorch profiler for one step and confirm the elementwise chain is gone.

## Pitfalls

- Reimplementing cuBLAS. You will lose.
- Timing the first call and calling the compile time a regression.
- A mask bug that only shows up on odd sizes.
- Autotune configs that use more shared memory than the GPU has, so the kernel silently falls off occupancy or fails to launch.
- Ignoring the host launch. A 5 microsecond kernel launched from Python per row is a Python loop problem.

## Pair with

`gas-code-gpu-cuda-kernels`, `gas-code-perf-python`, `gas-code-numerical-stability`

## Checklist

- [ ] The PyTorch op sequence being replaced is named from a profile
- [ ] Warmup is excluded from the timing
- [ ] The tail is tested when N is not a multiple of the block
- [ ] Dtype and tolerance are stated
- [ ] Block size is chosen on the shipping shape

## Sources

- [Triton language](https://triton-lang.org/main/index.html). Official docs: blocks, masking, and the compiler model.
- [Triton tutorials](https://triton-lang.org/main/getting-started/tutorials/index.html). Vector add, fused softmax, and matmul, with the masking pattern.
- [PyTorch profiler](https://pytorch.org/docs/stable/profiler.html). How to see the eager ops a custom kernel is supposed to replace.
- [CUDA C++ Best Practices Guide](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html). The bandwidth and launch rules Triton does not repeal.
