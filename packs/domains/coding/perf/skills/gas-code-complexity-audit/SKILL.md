---
name: gas-code-complexity-audit
description: Use for /gas-code-complexity-audit. Use when runtime grows faster than the input, or when a nested loop or a query is the suspect and you have not measured the slope.
---

# Complexity audit

Big-O is a hypothesis about how cost grows. Confirm it with two or three input sizes before you rewrite. A quadratic loop over 20 items is not the bug. A quadratic loop over 200,000 is. Algorithm choice lives in `packs/domains/algorithms/ENGAGE.md` once the slope is real.

## Measure first

1. Pick the input variable that should matter: N rows, N users, N bytes.
2. Time the operation at two sizes that differ by about 10x, with the same harness (`gas-code-benchmarking`).
3. Compute the ratio. Linear-ish is ~10x. Quadratic is ~100x. If the ratio is ~1, you are timing a fixed cost and the loop is not the story.
4. Read the code path that ran. Name the nested scan, the repeated query, or the sort inside the loop.
5. Only then replace the algorithm, and re-time the same sizes.

## Techniques

- **Count the work.** Log iterations or rows touched. A timer that includes a fixed startup hides the slope.
- **Look for nested scans.** A loop that searches a list, or a query per row (N+1), is the usual quadratic. Batch or index it.
- **Amortize.** Build a map once if you probe it N times. Do not rebuild it inside the loop.
- **Right structure.** A hash map for membership, a sort once plus a scan, a heap for top-K. Pick from the measured access pattern, not from novelty.
- **Watch constants.** An O(N log N) sort of integers can beat a heavy O(N) pass with a large constant at your real N. The sizes you measured decide.
- **State the N you ship.** Write the production N next to the complexity. A worse exponent that is faster at that N is the one you keep.

## Worked pass

```text
N=10_000   time=40ms
N=100_000  time=4.2s
ratio=105  -> near quadratic, not linear
```

Find the nested loop or per-row query that touches ~N work per outer item. Replace that one site. A ratio near 10 after the change is the evidence, not the new comment that says O(N).

## Pitfalls

- Quoting a textbook bound for a library call you did not read. The library can be linear in a hidden string length.
- Optimizing the cold configuration path because its complexity "looks bad".
- A hash map with a terrible key (a giant string copied on every lookup) that is linear in practice.
- Declaring O(N) from one measurement.
- Ignoring that the database, not the process, is doing the nested scan (`gas-code-sql-query-tuning`).

## Pair with

`gas-code-benchmarking`, `gas-code-sql-query-tuning`, `gas-code-advanced-data-structures`

## Checklist

- [ ] Times at two or more sizes are recorded
- [ ] The growth ratio is computed and written down
- [ ] The nested work is a named loop or query
- [ ] Production N is stated
- [ ] The same sizes are re-timed after one change

## Sources

- [Cormen, Leiserson, Rivest, Stein, Introduction to Algorithms](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms). Growth of functions and the structures you would swap in after the slope is measured.
- [Go testing benchmarks](https://pkg.go.dev/testing#hdr-Benchmarks). A harness that can run the same op at two sizes.
- [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html). How to see a nested loop or a sequential scan that is the real N-squared.
- [Knuth, The Art of Computer Programming](https://www-cs-faculty.stanford.edu/~knuth/taocp.html). Concrete analysis when a big-O label is too coarse for the inner loop.
