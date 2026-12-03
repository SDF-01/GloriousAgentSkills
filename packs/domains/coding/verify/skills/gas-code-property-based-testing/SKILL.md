---
name: gas-code-property-based-testing
description: Use for /gas-code-property-based-testing. Use when a function should satisfy a property for many inputs and you can state that property without naming each input.
---

# Property-based testing

A property test generates inputs and checks a statement. The statement is the work. "It does not crash" is a weak property. "Decode is the inverse of encode" is a useful one. Shrink the failing input until it is small enough to turn into a regression test.

## Measure first

1. Write the property as a boolean function of the generated input. Include the precondition (what you filter out).
2. Generate the distribution you care about. A generator that only builds tiny lists will not find a bug at length 64.
3. Run enough examples to have a chance, and record the seed. A failure you cannot replay is not a bug report.
4. Shrink. The minimal counterexample becomes a unit test with that literal.
5. If the property is a theorem you are unwilling to leave as a test, move it to a prover (`gas-code-lean-proofs`, `gas-code-dafny-verification`). The test stays as a sanity check.

## Techniques

- **Round trip.** Encode then decode, or normalize twice equals normalize once. State equality carefully for floats (`gas-code-numerical-stability`).
- **Oracle.** A slow simple implementation checks a fast one (`gas-code-differential-testing`).
- **Invariant.** After every operation the model still holds: a tree is balanced, a queue's length matches, a permission was not widened.
- **Preconditions.** Filter or generate only legal inputs. A failure on an input the function rejects by contract is a bad generator, not a bug.
- **Deterministic seed.** Hypothesis, QuickCheck, proptest, and fast-check all have a seed or an example database. Check it in when a failure was interesting.
- **Shrink to a unit test.** Do not leave the only copy of the bug inside the generator.

## Worked pass

```python
from hypothesis import given, strategies as st

@given(st.binary())
def test_round_trip(data: bytes):
    assert decode(encode(data)) == data
```

Hypothesis will shrink a failure to a short `bytes`. Paste that bytes into a unit test that does not use Hypothesis, so the bug cannot hide behind a changed generator. Set `max_examples` from the suite budget (`gas-code-test-suite-speed`), not from infinity.

## Pitfalls

- A property that restates the implementation (`assert f(x) == f(x)`).
- A generator that cannot build the only failing shape.
- Equality on floats with no tolerance, or a tolerance so wide the bug passes.
- Ignoring the seed, then losing the failure.
- So many properties that the suite becomes the slow test nobody runs.

## Pair with

`gas-code-fuzzing`, `gas-code-differential-testing`, `gas-code-test-suite-speed`

## Checklist

- [ ] The property is a sentence independent of the implementation's steps
- [ ] The generator's distribution is stated
- [ ] Failures shrink and replay from a seed
- [ ] The minimal example is a regression test
- [ ] Preconditions are filters, not accidental passes

## Sources

- [Hypothesis](https://hypothesis.readthedocs.io/en/latest/). Property tests for Python, including shrinking and the example database.
- [Claessen and Hughes, QuickCheck](https://doi.org/10.1145/351240.351266). ICFP 2000. The paper that defined the method.
- [proptest](https://proptest-rs.github.io/proptest/intro.html). Property tests for Rust.
- [fast-check](https://fast-check.dev/docs/introduction/). Property tests for JavaScript and TypeScript.
