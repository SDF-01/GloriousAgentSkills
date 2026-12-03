---
name: gas-code-advanced-data-structures
description: Use for /gas-code-advanced-data-structures. Use when a profile or a complexity audit shows the structure, not the constant factors, and the access pattern is known.
---

# Advanced data structures

A structure is a set of operations with costs. Name the operations you actually call and their frequency. Then pick a structure whose costs match. An exotic structure that makes a rare operation fast and the common one slow is a regression. This skill starts where `gas-code-complexity-audit` has already shown the slope.

## Measure first

1. List operations and counts: lookups, inserts, deletes, range scans, predecessor, merge. A structure without this list is a guess.
2. Time those operations at the production N and at 10x, with the real key distribution. Uniform integer keys hide the worst case of a hash table and the best case of a trie.
3. Record memory per element. A structure that is fast and does not fit is not a candidate (`gas-code-memory-profiling`).
4. Compare against the standard library structure you already have, at the same N. The delta is the only reason to leave the standard library.
5. Re-run the workload test, not only the microbenchmark. A faster lookup that breaks iteration order can break a caller.

## Techniques

- **Hash table.** Expected constant time for membership and update, no order, and a worst case you must bound (a denial of service on a public key, or a degenerate hash). A map in the standard library is the default.
- **Balanced tree.** Ordered iteration and predecessor. Log time. Use it when you need order. B-trees when the structure is bigger than RAM and each node should be a disk or a page.
- **Heap.** Insert and delete-min. It is not a search structure. A heap for a priority queue, a tree or hash for lookup.
- **Specialized.** A Bloom filter when a false positive is allowed and a false negative is not. A union-find when the only operations are union and find. A van Emde Boas or a y-fast trie only when the integer universe and the measured log factor justify the code. Prefer a library.
- **Persistent or functional.** Okasaki's structures when you need the previous version. They allocate. Measure (`gas-code-allocation-reduction`) before you adopt them for speed.
- **Cache.** A pointer-rich tree loses to a B-tree or a sorted array when the working set is the cost (`gas-code-cache-locality`). Layout is part of the structure.

## Worked pass

```text
ops: 1e8 lookups, 1e5 inserts, keys are 64-bit ids, N=5e7
std unordered_map: 12 s, 48 bytes/entry
sorted vector + binary search: 9 s lookups, inserts too slow to rebuild every time
btree: 14 s, ordered iteration which the caller needs
```

If the caller does not need order, the hash map wins and the btree is a luxury. If the caller needs order, the btree's extra seconds are the cost of the requirement. Write that down. Do not import a lock-free tree from a gist.

## Pitfalls

- A structure whose textbook bound ignores a huge constant and a pointer chase.
- A hash map exposed to untrusted keys with a weak hash.
- A Bloom filter used as a set. False positives are the contract.
- A persistent structure updated in place. You lost the version and kept the allocation.
- Replacing a standard library type and breaking equality, order, or invalidation rules the callers use.

## Pair with

`gas-code-complexity-audit`, `gas-code-cache-locality`, `gas-code-benchmarking`

## Checklist

- [ ] The operation mix is counted
- [ ] Times at production N are compared to the standard library
- [ ] Memory per element is recorded
- [ ] Worst-case and hash-flooding behavior are stated if keys are untrusted
- [ ] Caller-visible order and invalidation are unchanged or explicitly migrated

## Sources

- [Cormen, Leiserson, Rivest, Stein, Introduction to Algorithms](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms). Hash tables, balanced trees, heaps, and union-find, with the assumptions.
- [Okasaki, Purely Functional Data Structures](https://doi.org/10.1017/CBO9780511530104). Cambridge, 1998. Persistent structures and the cost of keeping previous versions.
- [Bloom, Space/Time Trade-offs in Hash Coding with Allowable Errors](https://doi.org/10.1145/362686.362692). CACM 1970. The filter and the false-positive contract.
- [cppreference, associative containers](https://en.cppreference.com/w/cpp/container). The structures you already have, and their invalidation rules.
