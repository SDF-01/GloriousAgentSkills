---
name: gas-code-build-speed
description: Use for /gas-code-build-speed. Use when a developer or a CI job waits on compile or link, and you have a timing breakdown of that build.
---

# Build speed

A faster build is a shorter critical path: less to compile, compiled in parallel, and not compiled again when the inputs did not change. Measure which target is slow before you buy a cache. A cache that hides a wrong dependency is a stale binary.

## Measure first

1. Time a clean build and an incremental build of a one-line change. They are different problems.
2. Record the slowest targets. Ninja's build log, Bazel’s profile, Gradle's build scan, or `cargo build --timings` name them.
3. Note cores used. A single-threaded link or a generator that runs first is a serial fraction (`gas-code-parallelism` is the same shape).
4. Change one thing: the graph, the cache, or the flags. Re-time the same two builds.
5. Run the tests. A faster link that skipped a translation unit is not done.

## Techniques

- **Cache compiler output.** ccache or sccache for C and C++. The remote cache of Bazel or Gradle when the graph is hermetic. The key must include the compiler version and the flags.
- **Parallel and a real graph.** Ninja or the native backend with a correct dependency file. A shell script that always rebuilds everything will not get faster because you added `-j`.
- **Less on the critical path.** Split a huge translation unit, or stop including a header that changes constantly. Include-what-you-use and a unity build are opposite moves. Measure which one this repo needs.
- **Link less often.** A static library that every binary relinks is the wait. Incremental linking or a shared library helps only if you measured the link as the top target.
- **Artifact reuse.** Do not compile the same revision twice on two CI jobs. Restore the cache (`gas-code-ci-speed`).
- **Flags versus time.** LTO and PGO (`gas-code-compiler-optimization`) belong on the release job, not necessarily on every developer incremental build. Split the configs.

## Worked pass

```bash
# C/C++ with Ninja: which edges were slow
ninja -C build -d stats
# Rust
cargo build --timings --release
```

Read the longest edges. If they are compiles of files that did not change, the dependency graph or the cache key is wrong. If they are a single `.cpp` that includes the world, split that include. Time `touch` of one header and the resulting rebuild. That number is the incremental story.

## Pitfalls

- A cache keyed without the compiler version, so you ship an object built by the wrong compiler.
- Disabling warnings or unity-building to go faster and losing the error the warning was.
- Remote cache without hermetic inputs. The build is fast and wrong.
- Measuring a warm incremental build and calling it the clean CI time.
- Buying cores while the critical path is a single-threaded code generator.

## Pair with

`gas-code-ci-speed`, `gas-code-compiler-optimization`, `gas-code-test-suite-speed`

## Checklist

- [ ] Clean and incremental times are both recorded
- [ ] The slowest targets are named
- [ ] The cache key includes compiler and flags, if you added a cache
- [ ] A one-line change rebuilds only what should rebuild
- [ ] Tests pass on a cached build

## Sources

- [Ninja manual](https://ninja-build.org/manual.html). Dependency files, pools, and the stats that name slow edges.
- [ccache](https://ccache.dev/manual/latest.html). What the cache keys and how to see a hit.
- [Bazel remote caching](https://bazel.build/remote/caching). Hermetic actions and a remote cache.
- [cargo build timings](https://doc.rust-lang.org/cargo/reference/timings.html). Per-crate compile and link times.
