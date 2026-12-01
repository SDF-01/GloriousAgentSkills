---
name: concurrency-scheduling
description: Concurrency and scheduling algorithms. Use for worker pools, priorities, and realtime tasking.
---
## Patterns

| Need | Approach |
|---|---|
| Throughput on CPU | Work queue + fixed worker pool |
| Fairness | Round-robin / fair queuing |
| Latency class | Priority queue with starvation control |
| Soft realtime | Deadline-aware scheduling; shed load |
| Hard realtime | RTOS priorities; keep ISRs short |

## Safety

Avoid data races: ownership, channels, or locks with clear hierarchy. Prefer share-nothing for robot control paths.
