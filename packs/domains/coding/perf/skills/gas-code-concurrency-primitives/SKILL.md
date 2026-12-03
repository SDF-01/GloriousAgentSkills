---
name: gas-code-concurrency-primitives
description: Use for /gas-code-concurrency-primitives. Use when threads share mutable state and you need the right primitive, ordering, and failure mode, not a faster single thread.
---

# Concurrency primitives

A lock, an atomic, a channel, or a concurrent map is a correctness tool that happens to have a cost. Name the invariant and which thread may break it. Then measure contention. Switching from a mutex to a lock-free structure without a contention profile usually adds bugs and loses the benchmark.

## Measure first

1. Write the invariant in one sentence: what is true of the shared data when no one is in the critical section.
2. Profile contention: lock wait, `futex`, `pthread_mutex`, or the runtime's block profile. If wait time is ~0, the primitive is not your bottleneck.
3. Record the critical-section work. If it does I/O or allocates, move that out before you change the lock.
4. Stress the interleaving with a sanitizer or a race detector (`gas-code-sanitizers`) and a test that runs many times.
5. Re-measure wait time and throughput. A lower-level primitive that does not move wait time is not a win.

## Techniques

- **Mutex for an invariant.** One mutex owns one piece of state. Document which fields it covers. Do not lock two mutexes in opposite orders.
- **Atomics for a single word with a stated order.** A counter or a flag can be an atomic with the weakest order that implements the invariant. `memory_order_relaxed` is not the default answer. Seqlock and publication patterns need the orders their authors proved.
- **Channels or queues to transfer ownership.** The sender gives the value away. The receiver owns it. Shared mutable graphs do not become safe because they traveled through a channel.
- **Rwlock only when reads dominate and the section is short.** A write-heavy rwlock is slower than a mutex. Measure the read fraction.
- **Shard.** Split the map by key so two cores do not take the same lock. Check false sharing of the shard headers (`gas-code-cache-locality`).
- **Do not hold the lock across a callback.** A user callback under your lock will deadlock or stretch the critical section to I/O.

## Worked pass

```bash
# Linux: who is sleeping on a lock
perf record -g -e syscalls:sys_enter_futex -a -- sleep 5
perf report
# Go: contention
go test -blockprofile=block.out ./...
go tool pprof -top block.out
```

If futex or block time is noise, stop. If one stack dominates, shorten that section or shard that structure. Run ThreadSanitizer or the Go race detector on the result.

## Pitfalls

- Lock-free code copied from a blog without a memory-order argument.
- A mutex that covers the world, so the program is serial with extra steps.
- Double-checked locking with a non-atomic publication.
- Try-lock in a loop that becomes a busy spin under load.
- Assuming a data-race-free language (Rust) means the algorithm is correct. It means the data race is gone. The invariant can still be wrong.

## Pair with

`gas-code-sanitizers`, `gas-code-parallelism`, `gas-code-cache-locality`

## Checklist

- [ ] The invariant and the lock or atomic that protects it are written down
- [ ] Contention is measured before a lower-level rewrite
- [ ] Lock order is stated if more than one lock exists
- [ ] A race detector or sanitizer has been run
- [ ] Wait time and throughput are re-measured

## Sources

- [C++ memory order](https://en.cppreference.com/w/cpp/atomic/memory_order). The orders an atomic can actually provide.
- [Rust nomicon: atomics](https://doc.rust-lang.org/nomicon/atomics.html). What the Rust memory model does and does not promise.
- [futex(2)](https://man7.org/linux/man-pages/man2/futex.2.html). The syscall under most Linux mutex waits.
- [Go data race detector](https://go.dev/doc/articles/race_detector). How to run the race detector and what it catches.
