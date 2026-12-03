# Numerics and HPC

Floating point, sparse algebra, solvers, autodiff, and message passing.

Open one skill. Do not load the rest of this sub-pack unless that skill names it.

These skills sit beside the short skills in `packs/domains/coding/skills/`. They do not replace `language-optimization` or the language cards. Algorithm selection that is not specific to a structure in this pack stays in `packs/domains/algorithms/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-code-numerical-stability` | Use when a computed number is wrong, drifts, or depends on the platform, and the cause may be floating point rather than the algorithm's logic |
| `gas-code-sparse-linear-algebra` | Use when a matrix is mostly zeros and a dense algorithm is spending time and memory on those zeros |
| `gas-code-optimization-solvers` | Use when a decision is a numerical optimization problem and you must pick a solver that matches the constraints and the convexity |
| `gas-code-autodiff` | Use when a gradient or Jacobian should be the derivative of a program, and a hand-derived gradient is what you are tempted to trust unchecked |
| `gas-code-probabilistic-programming` | Use when a model is a joint distribution and you need samples or a posterior, not a point estimate dressed up as a probability |
| `gas-code-hpc-mpi` | Use when a numerical workload no longer fits one machine and you are splitting a grid, a matrix, or a batch across ranks |
