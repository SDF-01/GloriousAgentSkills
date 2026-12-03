---
name: gas-code-autodiff
description: Use for /gas-code-autodiff. Use when a gradient or Jacobian should be the derivative of a program, and a hand-derived gradient is what you are tempted to trust unchecked.
---

# Automatic differentiation

Automatic differentiation applies the chain rule to a program. It is not a finite difference, and it is not symbolic algebra. Forward mode favors few inputs. Reverse mode favors few outputs, which is why training uses reverse mode. The gradient is only as right as the program the tool traced. A detached tensor or a stop-gradient is a different function.

## Measure first

1. State the function f and which arguments the derivative is with respect to.
2. Check a directional derivative against a finite difference on a small input, with a step that is not so small that it underflows and not so large that truncation dominates (`gas-code-numerical-stability`).
3. Time the gradient separately from the primal. Reverse mode stores activations. Memory, not the flop count, is often the limit.
4. Name what is not differentiated: a discrete branch, a solver tolerance, a random sample, an in-place update the tool does not support.
5. If the check fails, the bug is in the traced program or in the check. Do not add a fudge factor to the test.

## Techniques

- **Reverse for a scalar loss.** One backward pass gives the gradient of a scalar with respect to every parameter. Use it for that shape. A Jacobian of a vector output with reverse mode is one backward per output, unless you use a vector-Jacobian product on purpose.
- **Forward for a few inputs.** Forward mode computes a Jacobian-vector product cheaply when the input dimension is small.
- **Checkpoint.** Recompute a segment of the forward pass instead of storing it, when memory is the profile. The result must match the stored version on a test.
- **Custom VJP.** A hand-written vector-Jacobian product needs a test against the finite difference or against the tool's own trace of a reference implementation. This is where silent wrong gradients come from.
- **Discrete choices.** An argmax, a rounding, or a data-dependent branch has a zero or undefined derivative almost everywhere. If the decision depends on it, the model is not the smooth function you differentiated.
- **Seed and dtype.** The finite-difference check uses a dtype and a step. Record them. A check in FP32 with a bad step fails a correct gradient.

## Worked pass

```python
import torch
x = torch.tensor([1.5, -2.0], requires_grad=True)
y = (x ** 2).sum()
y.backward()
# finite-difference check on the first coordinate
eps = 1e-4
```

Compare `x.grad` to a central difference of the same function with the same dtype. If they disagree beyond a tolerance you computed from the step, look for an in-place op or a detached tensor before you touch the math. JAX's `grad` and Enzyme for LLVM follow the same check.

## Pitfalls

- A finite-difference step of 1e-8 in FP32 that is mostly noise, used to declare the AD wrong.
- Differentiating through a solver until "convergence" without a fixed iteration count or an implicit-function formulation. The gradient is whatever the last iteration happened to do.
- A stop-gradient left from debugging.
- Comparing a complex-step derivative to a real finite difference and blaming AD.
- Memory blow-up from storing every activation of a long unrolled loop. Checkpoint or shorten the unroll.

## Pair with

`gas-code-numerical-stability`, `gas-code-optimization-solvers`, `gas-code-perf-python`

## Checklist

- [ ] The function and the differentiated arguments are named
- [ ] A derivative check with a stated step and dtype passes
- [ ] Custom VJPs have their own check
- [ ] Detached or discrete parts are listed
- [ ] Gradient memory is measured if the backward pass is the cost

## Sources

- [JAX autodiff cookbook](https://jax.readthedocs.io/en/latest/notebooks/autodiff_cookbook.html). Forward and reverse mode, and Jacobian-vector products.
- [PyTorch autograd](https://pytorch.org/docs/stable/autograd.html). What the engine traces, and how a custom Function must behave.
- [Enzyme](https://enzyme.mit.edu/). AD on LLVM IR. Use it when the program is not already in JAX or PyTorch.
- [Griewank and Walther, Evaluating Derivatives](https://epubs.siam.org/doi/book/10.1137/1.9780898717761). SIAM. The forward and reverse modes and the complexity results.
