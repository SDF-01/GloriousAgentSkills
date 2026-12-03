---
name: gas-code-perf-cpp
description: Use for /gas-code-perf-cpp. Use when a C++ profile names a hot function and the next edit is the language, the standard library, or the build flags.
---

# C++ performance

C++ gets slow in allocations, copies, abstraction that the compiler could not see, and builds that are not the flags you meant to ship. Profile first (`gas-code-cpu-profiling`). Then change the hot function. The Core Guidelines are a correctness filter, not a benchmark.

## Measure first

1. Build the release flags you ship (`-O2` or `-O3`, and the same `-DNDEBUG` and LTO story as production). A Debug build is not a baseline.
2. Profile that binary with symbols. Note inlining. A function missing from the stack may have been inlined into its caller.
3. If the hot frame is `operator new`, malloc, or a container grow, switch to `gas-code-allocation-reduction`.
4. If the frame is a tight loop over contiguous data, check the vectorizer (`gas-code-simd-vectorization`) and aliasing before you write intrinsics.
5. Re-benchmark with Google Benchmark. Keep the change only if the metric moves.

## Techniques

- **No copy on the hot path.** Pass `string_view` or `span` when the callee does not store the data. Return a value and let RVO work. Do not return a dangling view.
- **Reserve and no reallocation.** `vector::reserve` when the count is known. A node-based container in a scan is a cache miss per element (`gas-code-cache-locality`).
- **See the copies.** A template that takes `T` by value from a temporary is fine. The same signature fed an lvalue copies. Look at the type the profiler is actually in.
- **Exceptions and RTTI off only if you measured them.** They are rarely the hot frame. Turning them off is an ABI decision, not a default optimization.
- **PGO and LTO.** After the code is right, `gas-code-compiler-optimization`. Do not start there.
- **UB is not fast.** A signed overflow, a data race, or a strict-aliasing violation is not a speed technique. It is a bug that sanitizers catch (`gas-code-sanitizers`).

## Worked pass

```bash
clang++ -O2 -g -fno-omit-frame-pointer -o bench bench.cc
perf record -g -- ./bench
perf report
```

If the report is `std::vector<T>::push_back` growing a buffer, reserve it. If the report is a copy constructor of a large object inside the loop, stop copying. Confirm with a Google Benchmark before and after.

## Pitfalls

- Hand-unrolling a loop the compiler already unrolls, and blocking the vectorizer.
- `volatile` or inline asm used to "make it faster".
- A move that is actually a copy because the type's move is not noexcept and a container copies on grow.
- Linking a release object file against a debug standard library, or the reverse, and comparing the result.
- Reading a blog that disables bounds checks in a library whose contract you still need.

## Pair with

`gas-code-allocation-reduction`, `gas-code-compiler-optimization`, `gas-code-sanitizers`

## Checklist

- [ ] The measured binary uses the shipping optimization flags
- [ ] The hot frame is named from a profile
- [ ] Copies and allocations in that frame are accounted for
- [ ] Sanitizers have been run if you touched lifetime or aliasing
- [ ] Google Benchmark or the production metric moved

## Sources

- [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines). Resource and interface rules that keep a hot path from copying and dangling.
- [cppreference, copy elision](https://en.cppreference.com/w/cpp/language/copy_elision). When a return value is actually constructed in place.
- [Google Benchmark user guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md). How to time the function without the compiler deleting it.
- [Clang AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html). Use it when a lifetime trick is part of the speedup.
