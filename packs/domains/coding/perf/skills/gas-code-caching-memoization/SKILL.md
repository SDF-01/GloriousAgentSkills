---
name: gas-code-caching-memoization
description: Use for /gas-code-caching-memoization. Use when the same expensive, pure result is recomputed or refetched and a profile shows that repeated work.
---

# Caching and memoization

A cache is a correctness and capacity decision wearing a speed costume. Name the key, the value, the size, the eviction, and what makes an entry wrong. Then measure hit rate and the latency of a miss. A cache that is never hot is memory you spent.

## Measure first

1. Count how often the same key is computed or fetched. If keys almost never repeat, do not add a cache.
2. Time a hit and a miss separately. The average hides a miss that is slower than the uncached path because of lock and copy overhead.
3. Record hit rate, entries, and bytes, under a production-like key distribution. A benchmark of one key is a 100% hit rate by construction.
4. State the invalidation event. Re-measure after that event fires, not only on the warm steady state.

## Techniques

- **Pure memoization.** If the function depends only on its arguments, key on those arguments. Include every input that changes the result, including a config generation or a schema version.
- **Bound it.** An unbounded map is a leak. Cap entries or bytes and pick an eviction policy you can explain (LRU, TinyLFU, or explicit TTL).
- **Single-flight.** When a miss is expensive, collapse concurrent misses for the same key so you do not stampede the origin.
- **Stale policy.** Decide whether a stale value may be served, and for how long. Write that down. Do not discover it during an incident.
- **Negative caching.** Cache a not-found only with a short TTL. A long negative entry hides a record that was just created.
- **Local versus shared.** An in-process cache does not make a cluster consistent. A shared cache adds a network hop and its own failure mode.

## Worked pass

```text
hits, misses, evictions, bytes, p99 of hit, p99 of miss
```

Log those six numbers for the cache you add. If hit rate stays near zero at the size you can afford, delete the cache. If a miss is slower than the old path, the lock or the copy is the bug.

## Pitfalls

- Keying on a subset of the inputs, so two callers share a wrong value.
- Caching a mutable object and letting the caller mutate the cached instance.
- A global lock around a tiny critical section that is now hotter than the computation.
- TTL longer than the product can tolerate. The bug report will say "random stale data".
- Memoizing a function that reads the clock, a counter, or I/O.

## Pair with

`gas-code-tail-latency`, `gas-code-allocation-reduction`, `gas-code-serialization-io`

## Checklist

- [ ] Repeat rate is measured before the cache exists
- [ ] Key fields and invalidation are written down
- [ ] Size or TTL is bounded
- [ ] Hit rate, bytes, and miss latency are recorded under a realistic key mix
- [ ] A stampede on one key is bounded

## Sources

- [Caffeine](https://github.com/ben-manes/caffeine). Java cache with Window TinyLFU admission and bounded eviction.
- [HTTP caching](https://www.rfc-editor.org/rfc/rfc9111). RFC 9111: freshness, validation, and what a cache is allowed to do.
- [Redis keyspace](https://redis.io/docs/latest/develop/use/keyspace/). Shared in-memory keys, TTL, and eviction when you leave the process.
- [Einziger, Friedman, Manes, TinyLFU](https://arxiv.org/abs/1512.00727). Admission policy behind Caffeine. Hit rate depends on the real key distribution.
