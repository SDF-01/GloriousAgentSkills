---
name: gas-code-jepsen-testing
description: Use for /gas-code-jepsen-testing. Use when a distributed system claims a consistency model and you need a history of operations under faults to check that claim.
---

# Jepsen-style testing

Jepsen generates operations against a real cluster, injects faults, and checks the history against a model. The product of a run is a history and a checker result, not a feeling that the cluster "seemed fine". You can use the same method with your own harness. The checker has to encode the model you claim (`gas-code-consistency-models`).

## Measure first

1. Write the claimed model and the operations (read, write, compare-and-set, a transaction).
2. Run a generator against a real cluster, or a faithful binary, with a fault: kill, pause, partition, or a clock step.
3. Record a history: invocation and completion, with times. An operation that timed out is not a success and not a clean failure. It is indeterminate.
4. Check the history. Elle, Knossos, or a checker you wrote for a simpler model. A checker that always says valid is not a checker. Feed it an illegal history in a test.
5. A failure produces a minimal history and a bug. A pass is a pass for that workload, that fault, and that duration. Say all three.

## Techniques

- **Indeterminate operations.** A timeout might have committed. The checker must allow both, or you will file a phantom bug and miss a real one. Jepsen's treatment of this is the one to copy.
- **Faults one at a time.** Start with a single partition or a single kill. A scenario that injects everything teaches you nothing when it fails.
- **Nemeses.** The fault injector is not the system under test. It should be able to heal. A test that cannot recover the cluster cannot tell a transient blip from data loss.
- **Linearizability checker.** Knossos and similar tools decide linearizability for a history. They explode on long histories. Keep operations coarse or the history short enough to check.
- **Elle.** For transactional databases, Elle infers anomalies from a history. Use it when the claim is about transactions.
- **Pair with simulation.** Use `gas-code-deterministic-simulation` to find logical bugs cheaply, and a Jepsen-style run to find bugs that only exist in the real process scheduler, disk, and network.

## Worked pass

```text
claim: linearizable register
workload: 3 clients, read/write, 60 s
fault: partition the leader for 10 s, then heal
checker: linearizability, with timeouts marked indeterminate
result: valid or a history file
```

If the checker returns an illegal history, the smallest prefix is the bug report. Do not rerun until it passes and delete the history. If you do not have a cluster, a simulated history is a start, and it is not this test.

## Pitfalls

- Treating a timed-out write as a failed write.
- A checker that ignores the model and only checks that the process stayed up.
- A single-node "cluster".
- A fault the nemesis never heals, so the rest of the history is one long partition.
- Claiming a Jepsen pass from a home-grown checker you did not validate on an illegal history.

## Pair with

`gas-code-consistency-models`, `gas-code-deterministic-simulation`, `gas-code-consensus`

## Checklist

- [ ] The claimed model is named
- [ ] Histories record invocations, completions, and timeouts
- [ ] The checker was shown an illegal history and rejected it
- [ ] The fault and the duration are stated
- [ ] A failing history is saved

## Sources

- [Jepsen](https://jepsen.io/). The project: analyses, the library, and how to read a report.
- [Jepsen analyses](https://jepsen.io/analyses). Published histories and the faults that produced them. Read one before you write a harness.
- [Elle](https://github.com/jepsen-io/elle). A transactional anomaly checker.
- [Knossos](https://github.com/jepsen-io/knossos). A linearizability checker. Mind the history length.
