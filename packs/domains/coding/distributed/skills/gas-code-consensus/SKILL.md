---
name: gas-code-consensus
description: Use for /gas-code-consensus. Use when a set of replicas must agree on a value or a log, under faults, and you are about to write a leader election.
---

# Consensus

Consensus is a proved protocol plus a membership and a failure model. Raft is the one you can implement from the paper and check with a model. Paxos is the family Raft is explaining. A home-grown election that "usually works" will split brain. Model it (`gas-code-tla-plus`) and test the faults (`gas-code-jepsen-testing`) before you add features.

## Measure first

1. Write the failure model: crash faults, how many, whether the network partitions, whether messages reorder. A protocol proved for crash faults is not a protocol for Byzantine faults.
2. Write the properties: agreement, validity, and termination under the stated fairness. Agreement is the one a wrong implementation breaks first.
3. Model the smallest interesting case in TLA+ or an equivalent, or adopt a specification that already has that model and diff your messages against it.
4. Test a leader crash, a partitioned leader, and a duplicate message. The cluster must not commit two values for one index.
5. Measure commit latency under the fault you claim to survive (`gas-code-tail-latency`). A leader election that takes minutes is a property failure for any real system even if the model says "eventually".

## Techniques

- **Raft.** Terms, a single leader per term, log matching, and commit only for an entry stored on a majority. Implement the paper's rules. Figure 8, the disrupted-leader case, is the one people skip and the one that loses data.
- **Joint consensus for membership.** Adding a voter is a configuration change with its own committed entry. A hot config edit that is not committed is a split brain.
- **Randomized election timeouts.** The paper's remedy for split votes. A fixed timeout on every node is a livelock.
- **Linearizable log, not a queue.** Once an index is committed, it is that value forever. A later leader does not overwrite it.
- **Snapshots.** A snapshot has a last included index and term, and the log before it is gone. Install-snapshot is part of the protocol if you compact.
- **Use a library if the log is not your product.** etcd, a Raft library with a test suite, or a database that already has a model. Write your own when the log is the thing you are studying or selling, and budget the tests.

## Worked pass

```text
fault: leader isolated after replicating entry 7 to one follower
expect: entry 7 is not committed; a new leader does not commit a different entry 7
model: TLC invariant "committed entries agree"
test: kill -STOP the leader, append on the other side, heal, compare logs
```

If the healed cluster has two different commands at index 7, stop. Do not add read replicas on top of a broken commit rule.

## Pitfalls

- Committing an entry that is only on the leader.
- A membership change that is not itself decided by consensus.
- Using a wall clock as the term.
- A quorum of "most of the nodes we can currently see", which is not a majority of the configuration.
- Skipping the model because the happy-path test passed.

## Pair with

`gas-code-tla-plus`, `gas-code-jepsen-testing`, `gas-code-clocks-ordering`

## Checklist

- [ ] The failure model and the quorum are written
- [ ] Agreement is tested under a leader crash and a partition
- [ ] Membership changes go through the log
- [ ] A model or an imported proof obligation exists for the commit rule
- [ ] Commit latency under the stated fault is measured

## Sources

- [Ongaro and Ousterhout, In Search of an Understandable Consensus Algorithm](https://raft.github.io/raft.pdf). The Raft paper. Figure 8 is part of the algorithm.
- [Raft website](https://raft.github.io/). The paper, the visualization, and the dissertation for membership.
- [Lamport, Paxos Made Simple](https://lamport.azurewebsites.net/pubs/paxos-simple.pdf). The single-decree algorithm Raft is related to.
- [Fischer, Lynch, Paterson, Impossibility of Distributed Consensus with One Faulty Process](https://doi.org/10.1145/3149.214121). JACM 1985. Why a fully asynchronous deterministic protocol cannot guarantee termination.
