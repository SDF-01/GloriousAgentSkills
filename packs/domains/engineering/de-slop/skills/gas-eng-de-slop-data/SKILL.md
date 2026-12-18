---
name: gas-eng-de-slop-data
description: Use for /gas-eng-de-slop-data. Use on tables, charts, metrics, dashboards, and benchmark or performance claims: every number traceable to a source, no invented precision, honest axes, and a chart only when it says more than a sentence.
---

# De-slop: data, charts, and numbers

## Numbers

1. **Traceable.** Every number comes from a command, file, query, or source you can
   name. No estimates presented as measurements.
2. **Precision matches evidence.** "about 40%" from one run, not "41.73%".
3. **Units and baselines.** "200 ms faster" needs a before and after, the machine, and
   the number of runs.
4. **No invented stats.** No "studies show", "up to 10x", or user counts without a source.

## Tables

- Columns are the fields compared; rows are the items. If every row says the same thing
  in one column, drop the column.
- A two-row table is usually a sentence.

## Charts

| Check | Fails when |
|---|---|
| Need | One number or a two-item comparison; write a sentence instead |
| Axis | Bar chart axis does not start at zero; truncated axis exaggerates change |
| Labels | Units missing, unlabeled axes, legend for one series |
| Color | Decorative colors carry no meaning; color is the only encoding |
| 3D, pie with many slices, dual axes | Almost always; pick a simpler form |

For chart construction, use the repo's data-visualization skill if present.

## Benchmarks

State: workload, hardware, runs, variance, and what was compared against. A single run
is an anecdote.

## Checklist

- [ ] Every number traceable to an observed source
- [ ] Precision matches the evidence
- [ ] Units and baselines present
- [ ] Charts used only when they beat a sentence, with honest axes
- [ ] Benchmarks state workload, hardware, runs, variance

## Sources

- Edward Tufte, data-ink ratio and chartjunk (summary): https://www.edwardtufte.com/tufte/books_vdqi
- Claus O. Wilke, Fundamentals of Data Visualization: https://clauswilke.com/dataviz/
- Darrell Huff, How to Lie with Statistics (truncated axes): https://en.wikipedia.org/wiki/How_to_Lie_with_Statistics
