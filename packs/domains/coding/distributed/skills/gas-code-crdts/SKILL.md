---
name: gas-code-crdts
description: Use for /gas-code-crdts. Use when replicas must converge without a leader, and every concurrent update has a defined merge.
---

# CRDTs

A conflict-free replicated data type merges concurrent updates by a function that is commutative, associative, and idempotent. The merge is the design. A last-writer-wins register is a CRDT with a specific loss. A JSON tree with an ad hoc merge is not a CRDT until the merge has those properties. Convergence does not mean the merge is the one the user wanted.

## Measure first

1. Write the state and the merge. Show commutativity and idempotence on paper for the state, or pick a published CRDT and implement that one.
2. Property-test the merge (`gas-code-property-based-testing`): random permutations of the same operations converge to the same state.
3. Test a duplicate delivery. Idempotence is the property that makes retries safe.
4. Write the user-visible loss: a counter that cannot decrement exactly, a set that can only grow, an LWW register that drops one write. If that loss is unacceptable, you want `gas-code-consensus`.
5. Measure the metadata size. A version vector or a tombstone set that grows without a bound is a memory leak (`gas-code-memory-profiling`).

## Techniques

- **G-Counter, PN-Counter.** Increment-only is a G-counter. A PN-counter is two of them. A decrement that underflows in a way the paper does not allow is your bug.
- **LWW-Register.** A timestamp and a value. Concurrent writes: one survives. The timestamp source is `gas-code-clocks-ordering`. If the clocks are not ordered, LWW is not determined.
- **OR-Set.** Add and remove with tags so a removed element can be re-added. Tombstones need a compaction story.
- **Text.** RGA, Logoot, or a published sequence CRDT. Use a library (Automerge, Yjs, or a documented algorithm) for text. A homemade string merge will drop characters.
- **Delta state.** Send deltas, not the whole state, when you have a join-semilattice and a way to detect what the peer has. The full state merge must still exist as the recovery path.
- **Intent.** CRDTs preserve a merge, not an arbitrary invariant (a unique field, a limited balance). If you need the invariant, do not pick a CRDT for that field.

## Worked pass

```text
property: merge(merge(a, b), c) == merge(a, merge(b, c))
property: merge(a, a) == a
property: merge(a, b) == merge(b, a)
delivery: applying an op twice equals applying it once
```

Generate random ops, partition them into two replicas, merge both ways, and compare states. Include a remove concurrent with an add. If that case is unspecified, you do not have a CRDT yet.

## Pitfalls

- Last write wins on a wall clock, so a lagged replica overwrites newer data.
- A list CRDT written as "sort and unique" that reorders user text.
- Tombstones never compacted.
- A merge that is not idempotent, so a retried message double-increments a counter.
- Claiming a CRDT preserves a global unique constraint. It does not.

## Pair with

`gas-code-clocks-ordering`, `gas-code-consistency-models`, `gas-code-property-based-testing`

## Checklist

- [ ] The published CRDT or the merge function is named
- [ ] Commutativity, associativity, and idempotence are tested
- [ ] Duplicate delivery is tested
- [ ] The user-visible loss is written down
- [ ] Metadata growth has a bound or a compaction plan

## Sources

- [Shapiro, Preguiça, Baquero, Zawirski, A comprehensive study of CRDTs](https://hal.inria.fr/inria-00555588/document). The 2011 report. State-based and operation-based CRDTs.
- [Shapiro et al., Conflict-free Replicated Data Types](https://doi.org/10.1007/978-3-642-24550-3_29). SSS 2011. The conference version.
- [Automerge](https://automerge.org/). A JSON CRDT. Use the documented merge rather than inventing one.
- [Yjs](https://docs.yjs.dev/). A sequence CRDT used for collaborative text. Read the shared-type semantics you depend on.
