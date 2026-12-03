---
name: gas-code-async-io
description: Use for /gas-code-async-io. Use when threads are blocked on network or disk and the CPU is idle, or when a latency budget cannot afford a thread per request.
---

# Asynchronous I/O

Async I/O overlaps waiting. It does not make a CPU-bound loop faster, and it makes a CPU-bound loop worse if you hide it on the event loop. Start from a blocking profile: if time is in `read`, `write`, `futex`, or a remote call, overlap that wait. If time is in your code, this is the wrong skill.

## Measure first

1. Profile wall time and CPU time. A large gap, with stacks in read, poll, or a client library, is a wait problem.
2. Record concurrency: in-flight requests, and how many of those are waiting versus running.
3. Record the tail, not the mean. Async bugs show up as p99 stalls when one slow callback blocks the loop.
4. After the change, compare throughput at a fixed latency budget, and the p99 of the request you care about.

## Techniques

- **One loop, no blocking.** A callback, future, or async function that calls a blocking DNS, file, or database API stalls every other task on that thread. Move the blocking call to a dedicated pool and keep the pool size explicit.
- **Backpressure.** A bounded queue or a limited number of in-flight operations. An unbounded spawn of tasks will exhaust memory before it improves throughput.
- **io_uring or completion ports where they fit.** Linux `io_uring` and Windows IOCP submit many operations with one syscall. Use them through a runtime you already have (tokio, libuv, .NET) unless you are writing the runtime.
- **Batch and pipeline.** Send the next request before the previous response returns when the protocol allows it. Pipelining is a latency win only if the server supports it and you cap the window.
- **Timeouts and cancellation.** Every external wait has a deadline. Cancellation must free the slot so the next request can use it.
- **Buffer sizes.** A tiny read buffer multiplies syscalls. A huge one pins memory times concurrency. Size from the measured record size.

## Worked pass

```bash
# Where are the threads blocked?
perf record -g -e sched:sched_switch -a -- sleep 10
perf report
# Node: event-loop delay, not just CPU
node --prof app.js
```

If the hottest stacks are `epoll_wait` or socket read and CPU is low, overlap the waits. If the hottest stacks are your parser, fix the parser first (`gas-code-cpu-profiling`).

## Pitfalls

- Wrapping a CPU loop in `async` and expecting a speedup.
- Blocking the runtime thread on a mutex held across an await point, which deadlocks or stalls the loop.
- Unbounded fan-out to a dependency. You will take it down, then wait on retries.
- Sharing one TCP connection without a written rule for who reads the next frame.
- Ignoring head-of-line blocking: one slow message on a multiplexed stream stalls the rest.

## Pair with

`gas-code-throughput-queueing`, `gas-code-tail-latency`, `gas-code-serialization-io`

## Checklist

- [ ] The profile shows wait time, not CPU, before the rewrite
- [ ] The event-loop thread does no blocking syscall in the hot path
- [ ] In-flight work is bounded
- [ ] Each external call has a timeout
- [ ] p99 and throughput are compared on the same load

## Sources

- [io_uring(7)](https://man7.org/linux/man-pages/man7/io_uring.7.html). Linux submission and completion queues for batched I/O.
- [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html). The readiness API most Linux event loops are built on.
- [tokio](https://docs.rs/tokio/latest/tokio/). A Rust runtime with bounded spawning, timeouts, and async I/O.
- [libuv design](https://docs.libuv.org/en/v1.x/design.html). How Node's event loop schedules I/O versus thread-pool work.
