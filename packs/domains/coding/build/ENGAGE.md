# Build, CI, and test speed sub-pack

Use when the feedback loop itself is slow: builds, pipelines, or test suites. Same discipline as runtime work: measure the current time, change one thing, re-measure.

| Skill | Use when |
|---|---|
| `gas-code-build-speed` | Local or release builds are slow: caching, linkers, parallelism, dependency trims |
| `gas-code-ci-speed` | Pipelines are slow: critical path, caches, sharding, affected-only runs, flakes |
| `gas-code-test-suite-speed` | Tests are slow enough that people skip them |

Agent turn speed (fewer wasted tool calls) is `coding-loop-speed` in `../skills/`.
