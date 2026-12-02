# Distributed systems sub-pack

Use when correctness depends on more than one machine: replication, ordering, offline sync, or consistency promises. Prefer proven libraries and services; these skills are for choosing, configuring, and testing them.

| Skill | Use when |
|---|---|
| `gas-code-consistency-models` | Matching linearizability, serializability, SI, causal, or eventual to the invariants |
| `gas-code-consensus` | Leader election, replicated state, Raft or Paxos through a proven library |
| `gas-code-crdts` | Independent writes that must converge: collaborative or local-first apps |
| `gas-code-clocks-ordering` | Lamport, vector, hybrid logical clocks, and why wall clocks lie |
| `gas-code-deterministic-simulation` | Seeded whole-system simulation with injected faults |
| `gas-code-jepsen-testing` | Fault injection plus history checkers on a real cluster |

Design-level model checking is `gas-code-tla-plus` in `../verify/ENGAGE.md`.
