---
name: gas-code-deterministic-simulation
description: Use for /gas-code-deterministic-simulation. Use when a distributed system should be tested by driving time, faults, and the scheduler from a seed you can replay.
---

# Deterministic simulation

A deterministic simulator replaces the clock, the network, and the scheduler with a model driven by a seed. A failing seed replays the same history. That is the difference from a flaky integration test. The simulator is only as honest as the seams it controls. A hidden `time.Now` or a real socket is a hole.

## Measure first

1. List the nondeterministic seams: clocks, timers, random numbers, network delivery, disk order, and thread interleaving.
2. Route each seam through the simulator. A grep for the real API should be empty in the code under test, or justified.
3. Run many seeds. A bug is a seed plus an assertion. Replay that seed alone and confirm it fails the same way.
4. The assertion is a property: agreement, no double spend, a lease that expired (`gas-code-property-based-testing`). A crash is a weak oracle. Keep it anyway.
5. When the production code adds a timer or a random call, the simulator must see it. Add that to review.

## Techniques

- **Virtual clock.** The code asks the simulator for time. The simulator advances time to the next timer. A sleep in the test is a bug in the test.
- **Network model.** Deliver, delay, duplicate, drop, and partition, from the seed. A model that only drops is a weaker test. Write which faults are on.
- **One thread.** The simulator runs each node to a yield point. Real threads inside a node reintroduce races the seed does not control. Keep the node logic deterministic.
- **Seed in the failure.** Print the seed on assertion failure and accept it as a test argument. A failure you cannot rerun is not done.
- **FoundationDB-style.** The production code and the simulated code are the same code. A parallel implementation of the protocol in the test will drift.
- **Limits.** A simulator does not find a bug in a seam you left real, and it does not replace a Jepsen run against the real binary (`gas-code-jepsen-testing`). It finds logical faults cheaply.

## Worked pass

```text
seed: 184467
fault: partition {A} from {B,C} at t=12, heal at t=40
assertion: at most one leader commits index 7
replay: simulator --seed 184467
```

The replay must fail without the fix and pass with it. Check the seed into the regression suite. If the replay depends on a wall-clock timeout outside the simulator, delete that dependency.

## Pitfalls

- A real `time.Sleep` or a real socket left in the simulated binary.
- A seed that fails only on one core count because a map iteration is random and not simulated.
- Assertions that only check the happy node.
- A simulator of a simplified protocol that is not the code you ship.
- So much setup that nobody adds the new timer to the virtual clock.

## Pair with

`gas-code-jepsen-testing`, `gas-code-consensus`, `gas-code-property-based-testing`

## Checklist

- [ ] Clocks, randomness, and the network are simulated
- [ ] A failing seed replays
- [ ] The assertion is a system property
- [ ] The simulated code is the production code
- [ ] New nondeterministic APIs are reviewed as seams

## Sources

- [FoundationDB paper](https://www.foundationdb.org/files/fdb-paper.pdf). The simulation method: deterministic pseudo-time and fault injection on the real code.
- [FoundationDB documentation](https://apple.github.io/foundationdb/). The current project. Use the paper for the method and the docs for the software.
- [TigerBeetle, Simulation](https://docs.tigerbeetle.com/concepts/safety/). A public description of simulator-led testing for a replicated financial system.
- [Jepsen](https://jepsen.io/). What simulation does not replace: a test of the real binary under a real scheduler.
