---
name: gas-code-test-suite-speed
description: Use for /gas-code-test-suite-speed. Use when the tests are correct and slow, and you have a timing report that names the slow tests.
---

# Test suite speed

A test suite gets faster by doing less redundant work, not by skipping the assertion. Find the slow tests, decide whether they are slow because of setup, I/O, or a real workload, and fix that. Selection (run what changed) is a CI concern that still needs a periodic full run.

## Measure first

1. Print per-test times. pytest `--durations`, Jest `--verbose` with a slow-test reporter, `cargo test` timings, or JUnit durations.
2. Separate setup from the assertion. A 20 second fixture for a 10 millisecond assert is a fixture bug.
3. Count how often the suite hits the network, the database, or the disk. Those are the usual minutes.
4. Change one thing: a shared fixture, a fake of a slow dependency, or a tighter input. Re-read the durations.
5. Keep a scheduled full run if you add selection. Selection alone will rot.

## Techniques

- **Share expensive setup.** Build the schema, the container, or the fixture once per session when the tests do not mutate it. Isolate tests that do.
- **Fake the edge, not the logic.** A fake clock, a fake filesystem, or an in-memory database speeds a unit test. Do not fake the function you claim to test.
- **Shrink the input.** A property test does not need a production-sized file to find a logic bug (`gas-code-property-based-testing`). A performance test does. Do not mix them.
- **Parallelize independent tests.** Only when they do not share a port, a directory, or a database row. A flake is not a speedup.
- **Selection plus a full run.** Affected-target selection (`gas-code-ci-speed`) on the pull request, and a full run on a schedule. Write both down.
- **Delete duplicates.** Two tests that fail on the same bug are a candidate. Keep the one that names the bug. Do not delete the only integration test because it is slow.

## Worked pass

```bash
pytest --durations=25
```

Read the top of the list. If ten tests each spend their time in the same fixture, move that fixture to session scope or build it once. If one test is a sleep, replace the sleep with a condition or delete the wait. Re-run `--durations` and the whole file. A faster file that no longer fails when you break the feature is a regression.

## Pitfalls

- Sharing a database and calling the suite faster because it no longer cleans up. Later tests pass for the wrong reason.
- Order-dependent tests that only pass in parallel by luck.
- Mocking so much that the test cannot fail.
- Disabling the slow tests in CI and never running them.
- A timeout increase instead of a look at why the test is slower.

## Pair with

`gas-code-ci-speed`, `gas-code-property-based-testing`, `gas-code-benchmarking`

## Checklist

- [ ] The slowest tests are named with times
- [ ] Setup time is separated from assertion time
- [ ] Shared state is isolated or immutable
- [ ] A full run still exists if selection was added
- [ ] A deliberate bug still fails a test

## Sources

- [pytest durations](https://docs.pytest.org/en/stable/how-to/usage.html). How to print the slowest tests. The durations flag is documented with the usage options.
- [pytest fixtures](https://docs.pytest.org/en/stable/how-to/fixtures.html). Scope: function, module, session. Share only what tests do not mutate.
- [JUnit test durations](https://junit.org/junit5/docs/current/user-guide/). Surefire and the JUnit platform report per-test time. Read the report you already emit.
- [Bazel test encyclopedia](https://bazel.build/reference/test-encyclopedia). What a test may assume, including that it can run in parallel and must be hermetic.
