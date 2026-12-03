---
name: gas-code-experiment-rigor
description: Use for /gas-code-experiment-rigor. Use when a number is supposed to support a conclusion, and the comparison, the sample, and the threat to that conclusion need to be explicit.
---

# Experiment rigor

An experiment compares conditions. One run is a demonstration. A conclusion needs a predeclared metric, a comparison that changes one factor, enough repetition to see noise, and a written reason the result might be wrong. This is the standard for a research claim and for a performance claim that will be quoted.

## Measure first

1. Write the question and the metric before you collect the number (`gas-code-perf-loop` if the metric is speed).
2. Name the baseline. A new system versus a straw man is not a result. Versus the current production method, a published implementation, or a stated naive method, and say which.
3. Change one factor between conditions. If you changed the hardware and the algorithm, you measured the pair.
4. Repeat. Report the spread, not a single best run (`gas-code-benchmarking`, `gas-code-tail-latency`).
5. Write one threat: seed, data leak, simulator versus hardware, a hyperparameter you tuned on the test set. A threat you hide is the reviewer's first question.

## Techniques

- **Predeclare.** The metric, the data split, and the stop condition come before the result. A metric chosen after seeing the numbers is a different experiment.
- **Ablation.** Turn one component off. If the metric does not move, the component is not the reason.
- **Data leakage.** A test set that trained the preprocessor, the feature selection, or the early stopping is not a test set.
- **Negative results.** A method that does not win is a result if the experiment was fair. Do not rerun until it wins and report only that seed.
- **Compute the comparison.** A table with two numbers and no spread is not a comparison. Use the intervals or the test you predeclared. Do not invent a p-value after shopping tests.
- **Artifact.** The command, the config, and the data version that produce the table (`gas-code-reproducible-research`).

## Worked pass

```text
question: does the new index lower p95 lookup at N=1e7?
metric: p95, fixed machine, warmup discarded
baseline: the tree we ship
factor changed: the index structure only
runs: 10
result: intervals overlap
conclusion: no demonstrated difference
```

Overlapping intervals are a result. Do not write "up to 20% faster" because one run was. File the config with the table.

## Pitfalls

- A leaderboard score with an unpublished data split.
- Tuning on the test set.
- A baseline you wrote badly so the new method wins.
- Reporting the best of many metrics.
- A graph with a truncated axis that exaggerates a noise-sized gap.

## Pair with

`gas-code-benchmarking`, `gas-code-reproducible-research`, `gas-code-paper-to-code`

## Checklist

- [ ] Question, metric, and baseline are written before the conclusion
- [ ] One factor changes between conditions
- [ ] Repetition and spread are reported
- [ ] A threat to validity is stated
- [ ] The command that produces the table is in the repo

## Sources

- [Wilson et al., Best Practices for Scientific Computing](https://doi.org/10.1371/journal.pbio.1001745). PLOS Biology 2014. Version control, testing, and readable experiments.
- [Jain, The Art of Computer Systems Performance Analysis](https://www.cse.wustl.edu/~jain/books/perfbook.htm). Experimental design for systems measurements.
- [ACM artifact review and badging](https://www.acm.org/publications/policies/artifact-review-badging). What repeatable, reproducible, and replicable mean on an artifact badge.
- [Sandve et al., Ten Simple Rules for Reproducible Computational Research](https://doi.org/10.1371/journal.pcbi.1003285). PLOS Computational Biology 2013. The rules the next section turns into a workflow.
