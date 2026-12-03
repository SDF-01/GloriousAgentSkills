---
name: gas-code-throughput-queueing
description: Use for /gas-code-throughput-queueing. Use when throughput, concurrency, and latency are being traded off and the knee of the curve is the decision.
---

# Throughput and queueing

A server is a queue. As utilization approaches the knee, latency climbs faster than throughput. Measure the curve. Set the concurrency where latency is still inside budget. More threads past that point add latency and often reduce throughput.

## Measure first

1. Define throughput (completed ops per second) and latency (the percentile from `gas-code-tail-latency`) on the same run.
2. Sweep concurrency or offered load from well below saturation to past it. Record both numbers at each step. One point is not a curve.
3. Find the knee: the load where latency starts to climb or errors appear, while throughput flattens.
4. Attribute the limit: CPU, a lock, a pool, a dependency, or disk. A pool sized past the knee just lengthens the queue.
5. Set the limit at or below the knee. Re-check under the production mix, not only the friendly benchmark.

## Techniques

- **Little's law.** Mean concurrency = throughput times mean latency, in consistent units. Use it to check that your measurements agree. If they do not, one of them is wrong.
- **Universal Scalability Law.** Gunther's model adds contention and coherency to Amdahl so a curve can bend down. Fit it only when you have the sweep. Do not invent the coefficients.
- **Bound the queue.** A bounded queue with a rejection or shed policy beats an unbounded queue that OOMs. The client must see the rejection.
- **Right pool size.** Size the worker pool from the measured knee, not from core count times a constant you found in a blog.
- **Separate overload from slowness.** A dependency at its knee looks like a slow function. The sweep shows a cliff. A CPU profile at low load will look fine.
- **Admission control.** Reject or defer new work when the queue depth or the deadline says you cannot finish it (`gas-code-tail-latency`).

## Worked pass

```text
concurrency   throughput   p99
1             800 rps      8 ms
4             3000 rps     12 ms
8             5200 rps     20 ms
16            5400 rps     90 ms   <- knee
32            5100 rps     400 ms
```

Set the limit at 8 if the budget is 20 ms, even though 16 completes slightly more. State that trade.

## Pitfalls

- Reporting peak throughput at a latency the user will not wait for.
- An open queue in the benchmark and a timeout in production. They are different systems.
- Sizing a pool to the number of database connections and then opening more, so the database becomes the unmeasured queue.
- Using Little's law with a percentile in place of the mean. The identity is about means.
- A sweep that changes two variables (payload size and concurrency) at once.

## Pair with

`gas-code-tail-latency`, `gas-code-async-io`, `gas-code-parallelism`

## Checklist

- [ ] A load sweep records throughput and latency together
- [ ] The knee is identified
- [ ] The saturating resource is named
- [ ] The queue or pool limit is set from that curve
- [ ] Little's law is used as a consistency check on the means

## Sources

- [Little, A Proof for the Queuing Formula L = λW](https://doi.org/10.1287/opre.9.3.383). Operations Research 1961. The identity relating concurrency, throughput, and latency.
- [Gunther, The Universal Scalability Law](https://doi.org/10.1007/978-3-540-31010-5). Contention and coherency terms that let speedup bend down.
- [Google SRE, Handling Overload](https://sre.google/sre-book/handling-overload/). Admission control when the curve is past the knee.
- [Harchol-Balter, Performance Modeling and Design of Computer Systems](https://www.cs.cmu.edu/~harchol/PerformanceModeling/book.html). Queueing models for the curve you just measured.
