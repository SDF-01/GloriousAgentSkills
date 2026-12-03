---
name: gas-code-tail-latency
description: Use for /gas-code-tail-latency. Use when the user feels the slow requests, the mean looks fine, and you need a percentile with a stated load.
---

# Tail latency

The mean hides the tail. A service that is 5 ms on average and 800 ms at p99 is an 800 ms service for the request that hits the queue, the GC, the cold cache, or the retry. Measure a high percentile at a stated load, find which requests live there, and fix that cause. Do not average it away.

## Measure first

1. Pick the percentile the budget names (p95, p99, p999) and the load (requests per second, concurrency). A percentile without a load is not a number you can compare.
2. Record a histogram, not a sorted list of a few samples. HdrHistogram or the runtime's histogram. Warm up. Run long enough that the bucket you care about has counts.
3. Break the tail down: queue time, GC or allocator pause, lock wait, a slow dependency, a retry, a cold start. One of these dominates. A trace of the slow requests tells you which.
4. Fix that cause. Re-measure the same percentile at the same load. Watch error rate. Timeouts that fail the slow requests "improve" the percentile by dropping work. That is not a win unless the product asked for it.

## Techniques

- **Histograms.** A histogram with a known range and precision (HdrHistogram) merges across machines. An average of averages does not.
- **Coordinated omission.** A closed-loop benchmark that waits for the slow response before sending the next one never records the requests that would have been late. Gil Tene's point: record intended start time, or you will under-report the tail.
- **Queueing.** At high utilization the tail is the queue (`gas-code-throughput-queueing`). Cap concurrency. Shed load you cannot serve inside the budget.
- **Pauses.** GC, compaction, and a global lock put every request in the tail at once. Look for a synchronized spike, not a slow function.
- **Hedging carefully.** A second request to a replica can cut the tail and double the load. Cap hedges and only hedge after the measured knee.
- **Slowness budget.** Set a deadline shorter than the client timeout so the server abandons work it cannot finish. Measure the work you still do after the client is gone.

## Worked pass

```text
load: 500 rps, concurrency 32, 10 min after warmup
p50 6 ms   p99 40 ms   p999 700 ms
slow traces: 80% of >200 ms spans are in lock "catalog"
```

The next edit is that lock, or the work inside it (`gas-code-concurrency-primitives`), not a new JSON library. Re-run the same 10 minutes.

## Pitfalls

- Reporting the mean or a "trimmed mean" as if it were the user experience.
- A percentile from 100 samples. p99 of 100 samples is the second-worst point and it is noisy.
- A benchmark that cannot observe queueing because it is closed-loop and synchronous.
- Improving p99 by rejecting the slow inputs and not counting the rejects.
- Comparing p99 across different loads.

## Pair with

`gas-code-throughput-queueing`, `gas-code-perf-loop`, `gas-code-benchmarking`

## Checklist

- [ ] Percentile and load are both stated
- [ ] A histogram was recorded for long enough to fill that bucket
- [ ] Slow requests are traced to one cause
- [ ] Coordinated omission is accounted for if you are benchmarking
- [ ] The same percentile at the same load is re-measured, with the error rate

## Sources

- [Dean and Barroso, The Tail at Scale](https://doi.org/10.1145/2408776.2408794). CACM 2013. Why tails dominate fan-out and what systems do about it.
- [HdrHistogram](https://hdrhistogram.github.io/HdrHistogram/). A histogram designed for latency percentiles.
- [Gil Tene, How NOT to Measure Latency](https://www.infoq.com/presentations/latency-response-time/). Coordinated omission and why many benchmarks hide the tail.
- [Google SRE, Handling Overload](https://sre.google/sre-book/handling-overload/). Load shedding when the tail is the queue.
