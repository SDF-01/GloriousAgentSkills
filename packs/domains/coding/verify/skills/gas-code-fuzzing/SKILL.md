---
name: gas-code-fuzzing
description: Use for /gas-code-fuzzing. Use when a parser, decoder, or API should not crash, hang, or violate an assertion on hostile or accidental inputs.
---

# Fuzzing

A fuzzer generates inputs and watches for a failure oracle: sanitizer abort, assertion, timeout, or a differential mismatch. Coverage-guided fuzzers need a corpus and a binary built with sanitizers. A night of fuzzing that cannot replay the crash is a wasted night.

## Measure first

1. Name the oracle: AddressSanitizer abort, an assertion, a timeout, or "this decoder disagrees with that decoder".
2. Build with the sanitizer you mean (`gas-code-sanitizers`). A fuzzer on a binary without one mostly finds crashes that abort anyway.
3. Seed the corpus with real samples, including small and corrupt ones. An empty corpus wastes the start.
4. Run long enough to read the coverage or execs-per-second. A harness that is slower than a few thousand execs per second needs a smaller harness, not a bigger machine, until you know why.
5. Replay every crash under the sanitizer, minimize it, and add the bytes to the corpus as a regression.

## Techniques

- **One input in, no I/O.** The harness function takes a buffer. It does not read a file, the network, or the clock. libFuzzer and AFL call it many times in one process.
- **Structure-aware when the format is nested.** A protobuf or grammar mutator reaches deep fields. Bit flips never will. Use them when the first campaign stalls on the header.
- **Dictionary.** Tokens and magic numbers from the format, so the fuzzer is not guessing ASCII from entropy.
- **Timeouts.** A hang is a bug if the function is supposed to return. Set a per-input timeout.
- **Differential oracle.** Two parsers of the same format (`gas-code-differential-testing`) find logic bugs that do not crash.
- **Coverage as a clue, not a goal.** New coverage that never hits the oracle is exploration. The crash is the result.

## Worked pass

```bash
clang -fsanitize=fuzzer,address -g -O1 -o fuzz fuzz.c parser.c
mkdir -p corpus && printf 'seed' > corpus/seed
./fuzz corpus -max_total_time=60
```

A crash file in the output directory is replayed with the same binary. Minimize with the fuzzer's documented minimizer. Check the bytes into `corpus/` so CI runs them as a regression, even if the long fuzz job stays nightly.

## Pitfalls

- A harness that calls `exit` on a parse error. The fuzzer treats that as a crash of the wrong kind, or never learns.
- Leaking an allocation per exec so the process dies of RSS and you file it as a parser bug.
- Fuzzing a release build without sanitizers and concluding the parser is clean.
- A corpus of one 10 MB sample. Shrink the seed.
- Ignoring a timeout. It is often quadratic on a crafted input (`gas-code-complexity-audit`).

## Pair with

`gas-code-sanitizers`, `gas-code-differential-testing`, `gas-code-property-based-testing`

## Checklist

- [ ] The oracle is named
- [ ] The binary is built with a sanitizer
- [ ] Seeds come from real inputs
- [ ] Crashes replay and are minimized
- [ ] The minimized input is a regression test

## Sources

- [libFuzzer](https://llvm.org/docs/LibFuzzer.html). In-process, coverage-guided fuzzing and the harness shape.
- [AFL++](https://github.com/AFLplusplus/AFLplusplus). The maintained AFL. Read its docs for persistent mode and dictionaries.
- [OSS-Fuzz](https://google.github.io/oss-fuzz/). How a project runs fuzzers continuously and files the crashes.
- [Zalewski, Technical whitepaper for afl-fuzz](https://lcamtuf.coredump.cx/afl/technical_details.txt). Why coverage-guided mutation finds bugs tests do not name.
