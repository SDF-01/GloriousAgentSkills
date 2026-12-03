---
name: gas-code-approximation-algorithms
description: Use for /gas-code-approximation-algorithms. Use when an exact optimum is too expensive and you need a stated guarantee, or a measured gap, against that optimum.
---

# Approximation algorithms

An approximation algorithm returns a feasible solution whose cost is within a proven factor of optimal, or it is a heuristic and you must not claim the factor. State which one you have. A greedy heuristic that worked on yesterday's data is not a 2-approximation. The proof, or a measured gap against a bound, is the claim.

## Measure first

1. Write the problem (set cover, max-cut, routing, packing) and whether the optimum is a minimum or a maximum. The direction of the ratio depends on it.
2. If you use a known algorithm, cite the ratio and the conditions (metric distances, submodularity). Check that your instance meets them.
3. If you only have a heuristic, compute a bound: LP relaxation, a dual, or an exhaustive optimum on a small instance (`gas-code-optimization-solvers`). The gap is (solution - bound), in the direction of the problem.
4. Time the approximation at production N (`gas-code-complexity-audit`). A PTAS whose N depends exponentially on 1/epsilon may not be the algorithm you want at your epsilon.
5. Re-check feasibility after every speed change. A faster infeasible solution is not an approximation.

## Techniques

- **Use the proved algorithm.** The greedy set-cover ratio, the Christofides or Christofides-Serdyukov tour for metric TSP, and a pipage or dependent-rounding scheme are claims only when you implement that algorithm.
- **LP relaxation as a bound.** Solve the relaxation. The gap between the rounded solution and the relaxation is an instance gap. It is not always the worst-case ratio.
- **Special cases.** A tree, a bipartite graph, or a matroid often has an exact algorithm. Do not approximate a problem you can solve.
- **Inapproximability.** Some problems have no polynomial approximation better than a known factor unless P=NP. If you claim better, you have a bug or a special case. Say which.
- **Heuristic labeled as such.** Local search and a genetic algorithm can be fine engineering. Call them heuristics. Report the gap you measured.
- **Stability.** A small change in the input should not make the guarantee meaningless. Metric assumptions are the usual broken hypothesis.

## Worked pass

```text
problem: metric TSP, n=200
christofides tour cost: 1043
MST lower bound: 611
held-karp or LP bound if you computed one: ...
instance gap: cost / bound
```

The MST bound is weak but cheap. A tighter bound is better evidence. The tour must be a tour: every city once, edges that exist. Check that before you quote the ratio from a textbook.

## Pitfalls

- Quoting a ratio for the metric case on a non-metric distance.
- A heuristic described as an approximation algorithm in a comment.
- Comparing two heuristics and calling the winner optimal.
- An FPTAS implemented with an epsilon so small the pseudo-polynomial time exceeds the exact algorithm.
- A randomized approximation whose expectation is the guarantee, reported from one lucky seed (`gas-code-randomized-algorithms`).

## Pair with

`gas-code-optimization-solvers`, `gas-code-complexity-audit`, `gas-code-randomized-algorithms`

## Checklist

- [ ] The problem and the objective direction are written
- [ ] The ratio is cited with its hypotheses, or the method is labeled a heuristic
- [ ] Feasibility is tested
- [ ] An instance gap or a bound is computed
- [ ] Runtime at production N is measured

## Sources

- [Williamson and Shmoys, The Design of Approximation Algorithms](https://www.designofapproxalgs.com/). The book, free from the authors, with the ratios and the hypotheses.
- [Vazirani, Approximation Algorithms](https://link.springer.com/book/10.1007/978-3-662-04565-7). Springer. The classic textbook treatment.
- [Cormen, Leiserson, Rivest, Stein, Introduction to Algorithms](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms). The approximation chapter for the greedy and vertex-cover results people cite from memory.
- [Boyd and Vandenberghe, Convex Optimization](https://web.stanford.edu/~boyd/cvxbook/). Relaxations that give a bound when the problem is convex or has a useful LP.
