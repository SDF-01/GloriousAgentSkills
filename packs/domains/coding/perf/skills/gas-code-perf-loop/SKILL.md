---
name: gas-code-perf-loop
description: Use for /gas-code-perf-loop. Use when a change is supposed to make the system faster and you need the order of work, not a bag of tricks.
---

# The performance loop

The loop is measure, name one bottleneck, change one thing, measure again, keep or revert. Every other performance skill is a tactic inside that loop. Skipping the loop is how a week of rewrites lands with no number.

## Measure first

1. Write the user-facing metric and the budget: p99 under 50 ms, 10k requests/s/core, job under 2 minutes, RSS under 1 GiB. One primary metric.
2. Build a load or a benchmark that moves that metric (`gas-code-benchmarking`, `gas-code-tail-latency`). If you cannot move it in a lab, you cannot tell that a change worked.
3. Profile until one sentence is true: the time is in this function, this query, this lock, or this miss (`gas-code-cpu-profiling`).
4. Pick the tactic that matches the sentence. Do not apply a tactic from a different sentence.
5. Change one thing. Re-measure the metric and the profile. Commit only if the metric moved and correctness tests pass. Revert if it did not.
6. Watch the metric in production if the lab load was a stand-in. Lab wins that reverse in production are load-shape bugs.

## Techniques

- **One bottleneck.** The slowest stage sets the pace. Speeding a stage that is already faster does not move the request.
- **One change.** Two edits in one measurement teach you nothing about either edit.
- **Correctness stays.** A faster function that fails a test is not a candidate. Run the tests you already have, plus a race or sanitizer build if you touched concurrency or memory.
- **Budget.** Stop when the metric is inside the budget. Further work is optional and must justify itself.
- **Write it down.** Metric, profile sentence, change, before, after. The next person should not need to rediscover it.
- **Route.** CPU hot: `gas-code-cpu-profiling`. Memory: `gas-code-memory-profiling` or `gas-code-allocation-reduction`. Wait: `gas-code-async-io`. Slope: `gas-code-complexity-audit`. Tail: `gas-code-tail-latency`.

## Worked pass

```text
metric: p95 of POST /search, budget 80 ms, load 200 rps
profile: 62% of on-CPU samples in tokenize()
change: reuse the tokenizer buffer
before: p95 140 ms    after: p95 90 ms
decision: keep, still over budget, next profile
```

That note is the deliverable. The code change without the note will be reverted by someone who cannot see the win.

## Pitfalls

- Starting with a rewrite because the code "looks slow".
- A lab benchmark that never hits the production branch (`gas-code-compiler-optimization` has the same trap for training runs).
- Moving the metric by dropping work the user needed. That is a product change, not a performance win. Say so.
- Keeping a change because it felt faster on one click.
- Optimizing past the budget while a correctness bug sits in the queue.

## Pair with

`gas-code-benchmarking`, `gas-code-cpu-profiling`, `gas-code-tail-latency`

## Checklist

- [ ] A primary metric and a budget are written down
- [ ] A repeatable load or benchmark exists
- [ ] One bottleneck sentence comes from a profile or a counter
- [ ] One change was measured forward and could have been reverted
- [ ] Correctness tests still pass

## Sources

- [Gregg, Systems Performance, 2nd ed.](https://www.brendangregg.com/systems-performance-2nd-edition-book.html). The method: measure, then drill in, then change.
- [Jain, The Art of Computer Systems Performance Analysis](https://www.cse.wustl.edu/~jain/books/perfbook.htm). Metrics, workloads, and mistakes that invalidate a comparison.
- [Hyperfine](https://github.com/sharkdp/hyperfine). A small harness for the re-measure step of the loop.
- [Google SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/). Why the production metric, not the lab only, decides.
