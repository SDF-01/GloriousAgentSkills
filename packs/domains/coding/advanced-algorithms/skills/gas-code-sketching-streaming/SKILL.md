---
name: gas-code-sketching-streaming
description: Use for /gas-code-sketching-streaming. Use when the data does not fit in memory, or arrives once, and you need an approximate aggregate with a stated error.
---

# Sketching and streaming

A sketch is a small summary with a theorem: frequency, cardinality, or a quantile, within epsilon with probability 1-delta. The constants are part of the algorithm. A histogram you happened to shrink is not a Count-Min sketch. Say which query the sketch answers. It will not answer a query it was not built for.

## Measure first

1. Name the query: heavy hitters, distinct count, a quantile, or an inner product.
2. Write epsilon, delta, and the memory the formula implies. Allocate that memory. A smaller table is a different guarantee.
3. On a dataset with a known answer (a replay, a small day, a synthetic stream), measure the observed error and the failure rate over seeds (`gas-code-randomized-algorithms`).
4. Stream the data once. If your implementation rereads the log, you have a batch algorithm and a different memory story.
5. Re-measure error if you change the hash, the depth, or the merge function. Merging two sketches is part of the theorem. A homemade merge can be biased.

## Techniques

- **Count-Min.** Overestimates frequencies. Good for heavy hitters when you can tolerate a one-sided error. The width and depth set epsilon and delta.
- **HyperLogLog.** Distinct counts. The standard error is a function of the number of registers. Merge by taking max registers, not by averaging estimates.
- **Misra-Gries or SpaceSaving.** Frequent items with a deterministic bound. Know whether the estimate is exact for items above the threshold.
- **Quantile sketches.** A t-digest, a KLL sketch, or the library you pick has a stated error. Do not invent one. Read the merge rule.
- **Hashing.** The proof assumes a hash family. Use the library's hash. A cryptographic hash is safe and slower. A broken hash makes the theorem false.
- **One pass and mergeable.** If you sketch shards, the merge must be the one the paper allows. Check the merged sketch against a sketch of the concatenated stream.

## Worked pass

```text
query: heavy hitters, epsilon=0.001, delta=0.01
stream: one pass over the replay
truth: exact counts on a 1% sample day
observed max overestimate: ...
memory: width * depth * counter bytes
```

If the observed error exceeds the bound often, the hash or the merge is wrong, or the stream was not the distribution you think. Do not "fix" it by multiplying the estimate by 0.9.

## Pitfalls

- Using Count-Min as a cardinality estimator. It answers a different query.
- Averaging HyperLogLog estimates instead of merging registers.
- A sketch sized for epsilon but queried as if it were exact.
- Two passes over a stream you cannot store, hiding a buffer of the whole stream.
- A library default depth that does not match the delta you wrote in the design doc.

## Pair with

`gas-code-randomized-algorithms`, `gas-code-memory-profiling`, `gas-code-tail-latency`

## Checklist

- [ ] The query, epsilon, and delta are written
- [ ] Memory matches the formula
- [ ] Observed error is measured on data with a known answer
- [ ] The algorithm is one pass, or the extra passes are disclosed
- [ ] A merge is tested against a sketch of the concatenated stream

## Sources

- [Cormode and Muthukrishnan, An Improved Data Stream Summary: The Count-Min Sketch and its Applications](https://doi.org/10.1016/j.jalgor.2003.12.001). Journal of Algorithms 2005. The sketch and the guarantee.
- [Flajolet, Fusy, Gandouet, Meunier, HyperLogLog](http://algo.inria.fr/flajolet/Publications/FlFuGaMe07.pdf). The 2007 analysis of the cardinality sketch.
- [Misra and Gries, Finding Repeated Elements](https://doi.org/10.1016/0167-6423%2882%2990012-0). Science of Computer Programming 1982. The frequent-items algorithm.
- [Alon, Matias, Szegedy, The Space Complexity of Approximating the Frequency Moments](https://doi.org/10.1006/jcss.1997.1545). The AMS sketch. Cite it when the query is a frequency moment, not a heavy hitter.
