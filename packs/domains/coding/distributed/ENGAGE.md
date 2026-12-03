# Distributed systems

Ordering, consensus, consistency, CRDTs, and fault injection.

Open one skill. Do not load the rest of this sub-pack unless that skill names it.

These skills sit beside the short skills in `packs/domains/coding/skills/`. They do not replace `language-optimization` or the language cards. Algorithm selection that is not specific to a structure in this pack stays in `packs/domains/algorithms/ENGAGE.md`.

| Skill | Use when |
|---|---|
| `gas-code-clocks-ordering` | Use when a distributed system needs an order on events, and wall-clock timestamps are what you were about to store |
| `gas-code-consensus` | Use when a set of replicas must agree on a value or a log, under faults, and you are about to write a leader election |
| `gas-code-consistency-models` | Use when a read or a write is allowed to return stale or partial data, and the contract must be a named model rather than "eventual" |
| `gas-code-crdts` | Use when replicas must converge without a leader, and every concurrent update has a defined merge |
| `gas-code-deterministic-simulation` | Use when a distributed system should be tested by driving time, faults, and the scheduler from a seed you can replay |
| `gas-code-jepsen-testing` | Use when a distributed system claims a consistency model and you need a history of operations under faults to check that claim |
