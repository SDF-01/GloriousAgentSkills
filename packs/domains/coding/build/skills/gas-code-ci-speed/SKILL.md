---
name: gas-code-ci-speed
description: Use for /gas-code-ci-speed. Use when a pull request waits on automation and you have a timeline of the jobs, not a wish to delete tests.
---

# CI speed

CI is slow in queue time, install time, build time, and test time. Split those. A cache and a narrower trigger fix the first three. Deleting a test to go faster is `gas-code-test-suite-speed` only after you know the test is redundant. The pipeline must still fail when the code is wrong.

## Measure first

1. Read the job timeline: queue, checkout, dependency install, build, test, upload. Write the seconds for each.
2. Note what a one-line docs change runs. If it runs the world, the trigger graph is the bug.
3. Record cache hit rate for dependencies and build outputs. A miss on every run is not a cache.
4. Change one stage. Re-read the timeline on a similar change.
5. Confirm a deliberate failure still fails the job. A green pipeline that cannot go red is not faster. It is off.

## Techniques

- **Path filters.** Docs-only changes do not need the GPU suite. State the filter. A filter that skips the test which would have caught the bug is too wide. Review it.
- **Cache dependencies.** Lockfile-keyed caches for package managers, and a build cache from `gas-code-build-speed`. Key on the lockfile, not on a calendar day.
- **Parallel jobs that do not share a bottleneck.** Split test shards only if the merge of results is correct and the machine pool can absorb them. Fifty queued shards are slower.
- **Fail fast.** Run the cheap correct checks before the hour-long suite so a typo does not take the hour.
- **Reuse artifacts.** Build once, test the same artifact in later jobs. Rebuilding in every job is the timeline you already measured.
- **Runner size.** A larger runner helps a parallel build. It does not help a serial script. Look at CPU during the job before you pay for cores.

## Worked pass

```text
queue 4 min, checkout 20 s, install 6 min (cache miss), build 9 min, test 3 min
```

The install miss is the first edit: key the cache on the lockfile and show a hit on the next unchanged lockfile. Do not touch the test suite in the same change. Then see whether the build is `gas-code-build-speed`.

## Pitfalls

- A cache of `node_modules` or a toolchain keyed so loosely that a security bump never lands.
- Skipping tests on the branch that needs them, by a path filter that does not understand generated files.
- `continue-on-error` left on after a debug session.
- Parallel jobs that clobber one deployment environment.
- Optimizing the average while the queue is the p95 (`gas-code-tail-latency` applied to runners).

## Pair with

`gas-code-build-speed`, `gas-code-test-suite-speed`, `gas-code-perf-loop`

## Checklist

- [ ] The timeline is split into queue, install, build, and test
- [ ] A one-line change runs only the jobs that can see it
- [ ] Cache keys include the lockfile or the compiler
- [ ] A known failure still fails the pipeline
- [ ] The same timeline is re-read after one stage changes

## Sources

- [GitHub Actions caching](https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows). Cache keys, restore keys, and what a hit means.
- [GitHub Actions workflow syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions). Path filters and job needs.
- [Bazel remote caching](https://bazel.build/remote/caching). Reuse build outputs across CI machines when actions are hermetic.
- [Gradle build cache](https://docs.gradle.org/current/userguide/build_cache.html). Local and remote cache, and why a miss happens.
