---
name: hashing-caching
description: Hashing, maps, and cache eviction. Use for membership, memo, and hot-key caching.
---
## Hash maps / sets

Prefer language stdlib maps. Choose keys with stable equality and good hash distribution.

## Caches

| Policy | Use |
|---|---|
| LRU | General hot-key reuse |
| LFU | Skewed popularity (careful on cost) |
| TTL | Time-invalid data |
| Memoization | Pure function DP / recursion |

## Pitfalls

Unbounded caches are leaks. Hash flooding: use randomized/keyed hashes when inputs are adversarial.
