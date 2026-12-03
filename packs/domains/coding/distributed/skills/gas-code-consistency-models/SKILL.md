---
name: gas-code-consistency-models
description: Use for /gas-code-consistency-models. Use when a read or a write is allowed to return stale or partial data, and the contract must be a named model rather than "eventual".
---

# Consistency models

A consistency model is a promise about which histories are legal. Linearizability, sequential consistency, causal consistency, and read-your-writes are not synonyms. "Eventual" without a convergence definition is not a model. Pick the model the product needs, implement that, and test histories against it.

## Measure first

1. Name the objects and the operations. A model is about histories of operations, not about a vibe.
2. Pick the model. Justify it with a user-visible anomaly you must forbid (a lost update, a stale read of your own write, a causal inversion).
3. Write one history that must be rejected and one that is allowed. If you cannot, you have not picked a model.
4. Test those histories with a tool or a harness (`gas-code-jepsen-testing`). A unit test of one client is not a history.
5. When you weaken the model for speed, write the anomaly the user can now see. Measure the latency you gained (`gas-code-tail-latency`). A weaker model you did not need is just a bug.

## Techniques

- **Linearizability.** Every operation appears to take effect at a single point between its start and its finish. It is the model of a single register implemented by a consensus log. It is expensive across sites.
- **Sequential consistency.** A total order that respects each client's program order, not necessarily real time. A client can see a stale value if another client's later write is ordered after.
- **Causal consistency.** If A happened before B, nobody sees B and then A. Concurrent writes can diverge until a merge (`gas-code-clocks-ordering`, `gas-code-crdts`).
- **Read-your-writes and monotonic reads.** Session guarantees. They are cheaper than linearizability and they are what a user means by "I just saved". Implement them on purpose, usually with a session token.
- **CRDT or consensus, pick one.** A conflict-free replicated type converges without a leader and cannot express every invariant. A consensus log can express the invariant and pays for a quorum (`gas-code-consensus`).
- **Isolation is a different axis.** A database transaction isolation level is not the replication model. State both if you have both.

## Worked pass

```text
forbid: client writes v, then reads a value older than v on the same session
allow: a different client reads the old value until the replication lag elapses
model: read-your-writes, not linearizability
test: two clients, a delayed replica, a session token
```

If the same client observes the old value, the session token is not doing its job. Do not call that eventual consistency and ship it. Either fix the token or change the written contract.

## Pitfalls

- Saying "eventual consistency" without a merge function or a bound.
- Claiming linearizability for a cache with a TTL (`gas-code-caching-memoization`).
- A quorum read and a quorum write that do not intersect, so linearizability is already gone.
- Testing only on a one-node cluster.
- A model weaker than the invariant the business stated (a unique username needs a total order or an equivalent).

## Pair with

`gas-code-jepsen-testing`, `gas-code-consensus`, `gas-code-crdts`

## Checklist

- [ ] The model has a name and a definition you can cite
- [ ] A forbidden history and an allowed history are written
- [ ] A test or a Jepsen-style run checks the forbidden history
- [ ] The implementation mechanism (token, quorum, CRDT, log) matches the model
- [ ] A weakening is paired with the anomaly and the latency delta

## Sources

- [Herlihy and Wing, Linearizability: A Correctness Condition for Concurrent Objects](https://doi.org/10.1145/78969.78972). ACM TOPLAS 1990. The definition.
- [Burckhardt, Principles of Eventual Consistency](https://arxiv.org/abs/1312.0301). Foundations and Trends. A precise eventual-consistency account.
- [Brewer, CAP Twelve Years Later](https://doi.org/10.1109/MC.2012.37). Computer 2012. What the CAP claim became, and what it does not excuse.
- [Viotti and Vukolic, Consistency in Non-Transactional Distributed Storage Systems](https://doi.org/10.1145/2926965). ACM Computing Surveys 2016. A map of the models people conflate.
