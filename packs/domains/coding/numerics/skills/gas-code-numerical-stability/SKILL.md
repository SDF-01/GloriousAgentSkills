---
name: gas-code-numerical-stability
description: Use for /gas-code-numerical-stability. Use when a computed number is wrong, drifts, or depends on the platform, and the cause may be floating point rather than the algorithm's logic.
---

# Numerical stability

Floating point is not real arithmetic. A stable algorithm computes a result close to the true result of a slightly perturbed input. An unstable one amplifies rounding. Measure the error against a higher-precision or a trusted reference before you rearrange a formula because it looks prettier.

## Measure first

1. State the quantity and the acceptable error in units the user understands, not only in ulps, unless ulps are the spec.
2. Compare against a reference: a higher-precision run, a published test vector, or a slower stable algorithm (`gas-code-differential-testing`).
3. Sweep the inputs that usually break things: values near zero, cancellation of close quantities, huge dynamic range, and the empty or single-element reduction.
4. Note the rounding mode and the precision (FP32, FP64, and whether FMA and fast-math are on). A result that only matches with fast-math off is a different program.
5. Change one rearrangement or one precision. Re-measure the error, not only the speed.

## Techniques

- **Cancellation.** Subtracting close quantities throws away digits. Reformulate (a difference of squares, a compensated summation, or an algebraic rewrite) and show the error dropped.
- **Summation.** A naive sum of a long array of small values loses low-order bits. Kahan or a higher-precision accumulator is the usual fix. Measure it. Do not apply it to three terms.
- **Associativity.** Parallel and SIMD reductions reorder adds (`gas-code-simd-vectorization`, `gas-code-parallelism`). If the spec wants bitwise agreement, you do not have it. Say so.
- **Conditioning.** A problem can be ill-conditioned even when the algorithm is stable. A huge condition number means the input, not the code, limits the digits. Report that instead of polishing the last operation.
- **Mixed precision.** Compute a residual in higher precision and refine, when the literature for this kernel says refinement works. Do not cast everything to FP64 and hope.
- **Test vectors.** Use a published vector or a correctly rounded library as the oracle. A test that compares a function to itself passes while being wrong.

## Worked pass

```python
import math
# catastrophic cancellation: 1 - cos(x) for small x
x = 1e-8
naive = 1 - math.cos(x)
stable = 2 * math.sin(x / 2) ** 2
```

Compare both to a high-precision reference. The naive result loses digits. The identity is the fix only if you also check a large x, where a different rewrite can be worse. Record the compiler flags. `-ffast-math` can break this test and still look fast.

## Pitfalls

- Comparing floats with `==` in a test and then adding an epsilon so large the bug passes.
- Blaming the language for an ill-conditioned problem.
- Fast-math in a numerical library whose contract is IEEE-754.
- A parallel reduction that matches the serial result on one core count and not on another.
- Logging a rounded value and then using the log as the reference.

## Pair with

`gas-code-differential-testing`, `gas-code-simd-vectorization`, `gas-code-sparse-linear-algebra`

## Checklist

- [ ] The acceptable error is stated in user units or ulps
- [ ] A reference implementation or a test vector exists
- [ ] Cancellation and a large dynamic range are in the tests
- [ ] Precision, FMA, and fast-math are recorded
- [ ] The error is re-measured after one change

## Sources

- [Goldberg, What Every Computer Scientist Should Know About Floating-Point Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html). The standard introduction. Rounding, cancellation, and why equality fails.
- [IEEE 754-2019](https://doi.org/10.1109/IEEESTD.2019.8766229). The standard the hardware claims to implement.
- [Higham, Accuracy and Stability of Numerical Algorithms](https://epubs.siam.org/doi/book/10.1137/1.9780898718027). SIAM. Conditioning versus stability, and the algorithms that are actually stable.
- [NumPy reference, floating-point special values](https://numpy.org/doc/stable/user/misc.html). NaN, inf, and the reductions you must test. Read the current dtype and reduction docs before you depend on an order.
