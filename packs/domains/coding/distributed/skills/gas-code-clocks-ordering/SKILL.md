---
name: gas-code-clocks-ordering
description: Use for /gas-code-clocks-ordering. Use when a distributed system needs an order on events, and wall-clock timestamps are what you were about to store.
---

# Clocks and ordering

Wall clocks jump and disagree. A logical clock records a happens-before relation the messages themselves created. Use a logical clock when you need causality. Use a physical clock only with a stated bound, the way TrueTime does, and only if you measured that bound. A timestamp column is not a causality proof.

## Measure first

1. Write the order you need: per-object causality, a total order, or a bound on real time. They are different clocks.
2. Name the events that must be ordered: sends, receives, and local steps. If a step is invisible, no clock will order it.
3. Test a reordering and a retry. A duplicate message must not move the clock backwards or create a cycle in a structure that claims to be a DAG.
4. If you use physical time, measure skew and the uncertainty. A comparison inside the uncertainty interval is not a decision.
5. If you change the clock, re-run the anomaly test. A test that only runs on one process does not see the bug.

## Techniques

- **Lamport clocks.** A counter that increases on local events and jumps forward on receive. They respect happens-before. They do not tell you that two events were concurrent.
- **Vector clocks.** One counter per replica. Equal vectors are the same event. Incomparable vectors are concurrent. The size grows with replicas. That cost is part of the design.
- **Hybrid logical clocks.** A physical component plus a logical component so clocks stay close to real time without violating causality. Use a described algorithm, not an ad hoc mix.
- **TrueTime-style bounds.** Commit wait until the uncertainty interval has passed, as in Spanner. If you do not have a bound, you do not have this algorithm.
- **Do not sort by wall time.** NTP steps. A later event can carry an earlier timestamp. If the order matters, the message must carry the logical clock.
- **Version vectors for replicas.** A version vector detects a conflict. It does not resolve it. Resolution is `gas-code-crdts` or an explicit merge function.

## Worked pass

```text
A sends m1 with clock 1
B receives m1, local clock becomes 2, sends m2
C receives m2 before m1
```

C's buffer must not deliver m2 to a consumer that requires m1's happens-before, or the consumer must be written to accept concurrency. A test that reorders delivery is the test. A unit test of the counter increment is not.

## Pitfalls

- Using a vector clock and then breaking ties with a wall clock you also store, so the vector was wasted.
- A Lamport clock used to decide concurrency. It cannot.
- Unbounded vector growth with a dynamic membership you did not design.
- Comparing TrueTime intervals as if they were points.
- A test suite that never delays a message.

## Pair with

`gas-code-crdts`, `gas-code-consistency-models`, `gas-code-consensus`

## Checklist

- [ ] The required order is named
- [ ] The clock algorithm is a known one, or the new one has a written invariant
- [ ] A reorder and a duplicate are tested
- [ ] Physical-clock uncertainty is measured if physical time is an input
- [ ] Conflict versus causality is not collapsed into one timestamp

## Sources

- [Lamport, Time, Clocks, and the Ordering of Events in a Distributed System](https://doi.org/10.1145/359545.359563). CACM 1978. Happens-before and Lamport clocks.
- [Mattern, Virtual Time and Global States of Distributed Systems](https://www.vs.inf.ethz.ch/publ/papers/VirtTimeGlobStates.pdf). Vector clocks and cut consistency. Parallel and Distributed Algorithms, 1989.
- [Corbett et al., Spanner: Google's Globally-Distributed Database](https://research.google/pubs/pub39966/). OSDI 2012. TrueTime and commit wait.
- [Kulkarni et al., Logical Physical Clocks](https://doi.org/10.1007/978-3-319-14472-6_2). OPODIS 2014. Hybrid logical clocks.
