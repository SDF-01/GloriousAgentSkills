---
name: gas-code-sanitizers
description: Use for /gas-code-sanitizers. Use when C, C++, or Rust unsafe code should fail immediately on memory errors, races, undefined behavior, or leaks.
---

# Sanitizers

Sanitizers instrument a build so a bug aborts at the fault, with a stack. They are not a substitute for a proof, and they only see executions you run. Ship at least one sanitizer build in CI for the languages that support it. Do not ship the sanitizer runtime to customers unless you mean to.

## Measure first

1. Pick the sanitizer for the bug class: AddressSanitizer for out-of-bounds and use-after-free, UndefinedBehaviorSanitizer for UB, ThreadSanitizer for data races, MemorySanitizer for uninitialized reads. They are not all compatible in one binary. Clang's docs say which combinations work.
2. Build a test or a fuzzer with that sanitizer (`gas-code-fuzzing`). Optimize enough that the tests finish (`-O1` is the usual fuzzer trade).
3. A red run is a bug. Read the stack. Fix the first fault, not the cascade after a use-after-free.
4. A green run means the executed paths were clean. It does not mean the unexecuted paths are clean.
5. Keep the green command in CI. A sanitizer nobody runs is a README line.

## Techniques

- **ASan.** Bounds and use-after-free. Use it as the default memory sanitizer for C and C++ tests.
- **UBSan.** Signed overflow, misaligned access, shift errors. Add `-fno-sanitize-recover` so the process fails instead of printing and continuing.
- **TSan.** Data races. A race is UB even if the test passed today. Do not mix TSan with ASan in one link.
- **MSan.** Uninitialized reads. It needs a full instrumented dependency tree, including libc++. Budget for that or you will chase false positives from uninstrumented libraries.
- **Rust.** The language prevents many of these in safe code. Unsafe blocks still want Miri for stacked borrows, and ASan or TSan on FFI. Use the cargo flags the edition you pin documents.
- **Suppressions.** A suppression file is a list of bugs you have not fixed. Each line needs an issue link and an owner. Do not suppress a stack you do not recognize.

## Worked pass

```bash
clang -fsanitize=address,undefined -fno-sanitize-recover=undefined -g -O1 -o test test.c
./test
```

A clean exit is the bar for this build. The ASan stack names the allocation and the free. Fix that bug and re-run. Add the same flags to the CI job that already runs the tests, as a separate matrix entry if the sanitizer build is slower.

## Pitfalls

- Running ASan and TSan together because both sounded good. The link fails, or worse, you trust a partial mode.
- A sanitizer build so slow that people stop running the tests (`gas-code-test-suite-speed`). Split the job. Do not delete the check.
- Ignoring UBSan overflow in code that was "supposed to wrap". Use an unsigned type or an explicit wrapping operation.
- MSan false positives from a prebuilt library, suppressed wholesale.
- Shipping `-fsanitize=address` in a release binary by accident. It is slower and it changes the allocator.

## Pair with

`gas-code-fuzzing`, `gas-code-perf-cpp`, `gas-code-concurrency-primitives`

## Checklist

- [ ] The sanitizer matches the bug class
- [ ] Incompatible sanitizers are not combined
- [ ] Failures abort the process
- [ ] The tests or the fuzzer exercise the changed code
- [ ] CI runs the sanitizer build

## Sources

- [AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html). What ASan detects and how to build it.
- [UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html). The UB checks and recover versus abort.
- [ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html). Data-race detection and the combinations that do not work.
- [MemorySanitizer](https://clang.llvm.org/docs/MemorySanitizer.html). Uninitialized reads, and why dependencies must be instrumented.
