---
name: gas-code-perf-rust
description: Use for /gas-code-perf-rust. Use when a Rust profile or a criterion benchmark names a hot function, a clone, or a lock.
---

# Rust performance

Rust's type system removes a class of bugs. It does not remove clones, format allocations, or a `Mutex` you did not need. Profile the release binary with debug info. Criterion compares before and after. A `clone()` the flame graph names is the edit. A `clone()` the flame graph does not name is fine.

## Measure first

1. Build `--release` with symbols (`debug = 1` or `line-tables-only` on the release profile) so the stack is readable.
2. Criterion for the microbenchmark, or `cargo flamegraph` / `samply` for the program. Name the function by self time.
3. If the frame is `clone`, `to_string`, `format`, or `realloc`, that is an allocation or a copy (`gas-code-allocation-reduction`).
4. If the frame is a lock, `gas-code-concurrency-primitives`.
5. Re-run the same Criterion baseline comparison. Keep the change only if the interval separates.

## Techniques

- **Borrow.** Take `&[T]` or `&str` when you do not store the data. Clone at the boundary that stores it, once.
- **Iterator fusion.** A chain of iterators that collects once is one pass. A chain that `collect`s in the middle is two. The assembly or the profile tells you if it mattered.
- **Reserve.** `Vec::with_capacity` and `String::with_capacity` when the size is known.
- **Release assertions.** `debug_assert` for checks you measured as hot and can prove. Do not strip checks you have not proved. Overflow checks in debug are not the release numbers.
- **Criterion black box.** The harness stops the compiler deleting the work. If you write your own loop, use `std::hint::black_box`.
- **Flame graph the release binary.** A debug build will blame the standard library's checks and lie about inlining.

## Worked pass

```bash
cargo flamegraph --release --bin app
# micro
cargo bench
```

Read the widest frame you own. `alloc::raw_vec::RawVec::grow` means a `Vec` is resizing. Capacity or a reused buffer is the change. Criterion's comparison against the saved baseline is the number you keep.

## Pitfalls

- Benchmarking `cargo test` or an unoptimized dependency.
- `.clone()` deleted from a cold path as a style exercise, mixed into the commit that changed the hot path.
- Unsafe used to remove a bounds check the compiler would have removed, and introducing UB a sanitizer would have caught (`gas-code-sanitizers`).
- A `Mutex<Option<Huge>>` cloned under the lock.
- Comparing two Criterion runs with different machines or different `lto` settings.

## Pair with

`gas-code-benchmarking`, `gas-code-allocation-reduction`, `gas-code-cpu-profiling`

## Checklist

- [ ] The binary is a release build with symbols
- [ ] A flame graph or Criterion report names the function
- [ ] Clones in that function are either the bug or explicitly not on the profile
- [ ] Unsafe, if any, has a safety comment and a sanitizer run
- [ ] The Criterion comparison or the profile is the after evidence

## Sources

- [The Rust Performance Book](https://nnethercote.github.io/perf-book/). Compile times and runtime. Use the runtime chapters here. Build time is `gas-code-build-speed`.
- [Criterion.rs](https://bheisler.github.io/criterion.rs/book/getting_started.html). Statistical comparison of Rust benchmarks.
- [cargo flamegraph](https://github.com/flamegraph-rs/flamegraph). perf-based flame graphs for a release binary.
- [std::hint::black_box](https://doc.rust-lang.org/std/hint/fn.black_box.html). Stop LLVM deleting the work in a hand-rolled loop.
