---
name: gas-code-optimization-solvers
description: Use for /gas-code-optimization-solvers. Use when a decision is a numerical optimization problem and you must pick a solver that matches the constraints and the convexity.
---

# Optimization solvers

Name the variables, the objective, and the constraints before you pick a package. Convex quadratic and linear programs have reliable solvers. General nonconvex problems have local answers. A solver that returns a point is not a proof that the point is optimal unless the problem class says so.

## Measure first

1. Write the problem class: LP, convex QP, nonlinear least squares, MILP, or unconstrained smooth. If you do not know, you are not ready to compare timings.
2. Record problem size: variables, constraints, and sparsity (`gas-code-sparse-linear-algebra` if the linear algebra dominates).
3. Check the returned status, the primal and dual residuals or the KKT residual the solver documents, and the objective. A point with a failed status is not a solution.
4. Time the solve separately from model-building. Building a huge dense model is often the bug.
5. Change one thing: formulation, scaling, or solver. Re-check the residual and the objective.

## Techniques

- **Match the class.** HiGHS or a similar LP/QP solver for linear and convex quadratic problems. IPOPT for smooth nonlinear programs with constraints. A least-squares solver for a least-squares problem. Do not hand a least-squares problem to a method that ignores the structure.
- **Scale.** Variables in wildly different units make gradients useless. Scale to order one when the solver manual tells you the algorithm is sensitive to it, and keep the scaling in the model so the answer maps back.
- **Convexity.** If the problem is convex and the solver converged, the point is global for that model. If it is not convex, multi-start or a global method is a different claim. Say which you did.
- **Tolerances.** Tighten a tolerance only when the residual you measured is not good enough for the decision. A tighter tolerance on a wrong model is a slower wrong answer.
- **Warm start.** A sequence of related solves can start from the previous solution when the solver supports it. Check that the previous point is still feasible after the constraints change.
- **Model versus algorithm.** Most "solver bugs" are a constraint that does not say what you meant. Print the constraint the point violates.

## Worked pass

```text
status: optimal
primal residual: 1e-9
dual residual: 1e-9
objective: 12.4
solve time: 30 ms
model build: 800 ms
```

The build is the problem, not the solver. Assemble coefficients in bulk. If the status is not optimal, read the infeasibility. Do not average the objective over failed solves.

## Pitfalls

- Declaring a local minimum of a nonconvex problem the global answer.
- Ignoring a solver status flag because the objective looked plausible.
- A dense Hessian for a problem whose Hessian is diagonal or sparse.
- Comparing solver times across different convergence criteria.
- A penalty parameter so large the objective is dominated by the penalty and the constraint is still violated.

## Pair with

`gas-code-sparse-linear-algebra`, `gas-code-numerical-stability`, `gas-code-autodiff`

## Checklist

- [ ] The problem class is named
- [ ] Status and residuals are recorded, not only the objective
- [ ] Build time and solve time are separate
- [ ] Convexity and the optimality claim match
- [ ] Scaling and tolerances are part of the model, not a one-off

## Sources

- [Boyd and Vandenberghe, Convex Optimization](https://web.stanford.edu/~boyd/cvxbook/). The book, free from the authors. Convexity is the hypothesis behind a global claim.
- [HiGHS](https://ergo-code.github.io/HiGHS/). An open LP, QP, and MILP solver. Read the status codes.
- [IPOPT](https://coin-or.github.io/Ipopt/). An interior-point solver for large smooth nonlinear programs.
- [OSQP](https://osqp.org/). A first-order solver for convex quadratic programs. Use it when the problem is a convex QP and the docs match your constraints.
