---
name: gas-code-memory-profiling
description: Use for /gas-code-memory-profiling. Use when RSS or a heap grows, or when you must say what retains memory, as opposed to what allocates and dies.
---

# Memory profiling

Allocation rate and retained set are different graphs. A process can allocate terabytes and sit at a flat RSS, or allocate little and leak. This skill is the retained set and the high-water mark. The rate belongs to `gas-code-allocation-reduction`.

## Measure first

1. Record RSS, heap, and the runtime's own notion of in-use bytes over a scenario that should return to a baseline: one request, one job, one frame.
2. If the baseline climbs, take two heap snapshots, before and after the scenario, and diff them.
3. Read retainers, not just the type of the leaked object. The object is usually held by a cache, a listener, a global, or a pool.
4. If the baseline is flat but the high-water mark blows the limit, look at the peak inside the scenario. That is a batch-size problem, not a leak.
5. Fix one retainer. Repeat the scenario. The diff should go quiet.

## Techniques

- **Snapshot diff.** Two dumps and a dominator or retainer tree beat a single "top types" list. Top types tell you strings are alive. The diff tells you which request kept them.
- **Name the root.** GC roots, static maps, thread locals, and in-flight tasks. If you cannot name the root, you do not know why the object is alive.
- **Bounded caches.** A cache without a byte cap will be your leak. See `gas-code-caching-memoization`.
- **Fragmentation.** RSS can stay high after the heap in-use drops because the allocator will not return pages. Look at the allocator's release policy before you call it a leak.
- **Native and managed.** A managed heap dump misses a native buffer. Profile the allocator that owns those bytes (jemalloc, tcmalloc, the runtime's native tracker).
- **Reproduction.** A leak that needs 12 hours is still a leak. Shorten the scenario with a loop of the suspected action so the diff is obvious.

## Worked pass

```bash
# Python retained allocations
python -m memray run -o run.bin app.py
memray tree run.bin
# Java
jcmd <pid> GC.heap_dump after.hprof
```

Diff a dump from a quiet process against a dump after N requests and a forced collection. The objects that appear only in the second dump, and their shortest path to a GC root, are the bug.

## Pitfalls

- A heap dump taken before GC, read as a leak.
- Blaming the type `byte[]` or `String` without the retainer path.
- Watching RSS on a runtime that caches free pages. The heap in-use number is the one that must drop.
- A profiler that allocates so much it becomes the top retainer. Snapshot with the tool detached when you can.
- Fixing a growth that is a legitimate cache warming up. State the expected steady-state size first.

## Pair with

`gas-code-allocation-reduction`, `gas-code-caching-memoization`, `gas-code-perf-python`

## Checklist

- [ ] RSS or heap is plotted across a scenario that should be flat
- [ ] Two snapshots are diffed, or the peak is explained
- [ ] A retainer path to a root is named
- [ ] Native buffers are included if the managed heap is innocent
- [ ] The same scenario is flat after the fix

## Sources

- [memray](https://bloomberg.github.io/memray/run.html). How to capture a Python allocation trace and inspect it.
- [Java Flight Recorder and heap dumps](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html). jcmd can write a heap dump and start JFR.
- [Massif](https://valgrind.org/docs/manual/ms-manual.html). Valgrind's heap profiler for C and C++.
- [Go pprof heap profile](https://pkg.go.dev/runtime/pprof). inuse_space versus alloc_space. inuse is the retained set.
