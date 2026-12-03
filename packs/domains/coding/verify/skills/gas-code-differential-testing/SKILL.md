---
name: gas-code-differential-testing
description: Use for /gas-code-differential-testing. Use when two implementations, or an old and a new one, should agree on inputs you can generate.
---

# Differential testing

Differential testing compares systems on the same input and investigates disagreements. It finds bugs when you do not have a formal spec but you do have an oracle: a second implementation, a previous version, or a slower reference. The disagreement is the lead. One of them is wrong, or the spec allows both. Decide which.

## Measure first

1. Write the relation: same output, same error, or an allowed difference you list (order, timestamps, whitespace).
2. Generate or sample inputs (`gas-code-property-based-testing`, `gas-code-fuzzing`), including edges: empty, maximal, and malformed.
3. Log the first disagreement with the input, both outputs, and both versions.
4. Minimize the input until the disagreement is obvious. Turn it into a regression test.
5. If the new system is allowed to differ, update the relation in the test. Do not delete the comparison.

## Techniques

- **Reference versus optimized.** A simple interpreter checks a JIT. A serial kernel checks a parallel one (`gas-code-parallelism`).
- **Old versus new.** The previous release is the oracle during a refactor. Differences are either bugs or intended changes. Intended changes get a named test.
- **Two parsers.** If both accept a hostile input differently, at least one is wrong. If both crash, you still have a bug. The oracle is not a sanitizer. Use both (`gas-code-sanitizers`).
- **Cross-check a compiler.** Csmith-style generation finds compilers that disagree. You need a reduced program and a person to say which compiler is right.
- **Normalize.** Compare canonical output. A map iteration order is not a bug unless the spec says it is. Write the normalization down.
- **Version the oracle.** Pin the reference binary. A floating oracle makes the test a flake.

## Worked pass

```python
def test_agrees(data: bytes):
    assert normalize(new_decode(data)) == normalize(ref_decode(data))
```

When this fails, write `data` to a file and re-run both decoders under a sanitizer. The smaller you can make `data` while the assertion still fails, the faster the fix. Commit that file.

## Pitfalls

- Two implementations that share a bug. Agreement is not correctness. A third check, a spec, or a sanitizer is how you notice.
- An allowed difference that silently swallows the bug you wanted. Keep the allow-list short.
- Comparing timing or pointer addresses and calling it a logic failure.
- A reference build that is not reproducible, so the test fails on Tuesday.
- Ignoring disagreements that only happen on inputs the generator rarely makes. Save those inputs.

## Pair with

`gas-code-property-based-testing`, `gas-code-fuzzing`, `gas-code-mutation-testing`

## Checklist

- [ ] The relation and the allowed differences are written
- [ ] The oracle version is pinned
- [ ] Inputs include empty and malformed cases
- [ ] A disagreement is minimized and committed
- [ ] Shared bugs are considered: the oracle is not the only check

## Sources

- [McKeeman, Differential Testing for Software](https://www.cs.dartmouth.edu/~mckeeman/references/DifferentialTestingForSoftware.pdf). Digital Technical Journal 1998. The method: compare systems and investigate disagreements.
- [Csmith](https://embed.cs.utah.edu/csmith/). A generator of C programs used to differentially test compilers.
- [Yang, Chen, Eide, Regehr, Finding and Understanding Bugs in C Compilers](https://doi.org/10.1145/1993498.1993532). PLDI 2011. What Csmith found, and how the cases were reduced.
- [Hypothesis](https://hypothesis.readthedocs.io/en/latest/). A practical generator for the inputs you compare.
