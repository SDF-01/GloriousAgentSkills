---
name: gas-eng-de-slop-tests
description: Use for /gas-eng-de-slop-tests. Use on tests an agent wrote: remove tests that cannot fail, that assert on mocks, or that were bent to pass, and confirm each remaining test fails when the behavior breaks.
---

# De-slop: tests

A test that cannot fail is worse than no test: it adds confidence without adding checking.

## Smells

| Smell | Example | Fix |
|---|---|---|
| Tautology | `expect(add(1,2)).toBe(add(1,2))` | assert a literal expected value |
| Mock echo | mock returns 5, assert result is 5, no logic between | test the logic, or delete |
| No assertion | calls the function, checks nothing | add the assertion that matters |
| Snapshot dump | snapshot of a whole page as the only check | assert the specific output |
| Bent to pass | expected value edited to match buggy output | fix the code, restore the expectation |
| Skipped | `.skip`, `xit`, `@pytest.mark.skip` added to get green | unskip and fix, or report it |
| Over-mocked | every collaborator mocked, nothing real runs | use real objects at the unit boundary |
| Test of the framework | asserts that React renders a div | delete |
| Name lies | `test_handles_errors` with no error path | rename or add the case |

## Workflow

1. List the behaviors the change introduced or fixed.
2. Map each test to a behavior. Unmapped tests are candidates for deletion.
3. **Mutation check.** For each kept test, break the code it covers (flip a condition,
   return early) and confirm the test fails. Restore the code.
4. Check edge cases are present: empty, one, many, invalid, boundary.
5. Report any test you skipped or could not make meaningful.

## Pitfalls

- Counting tests as progress.
- Weakening an assertion to get a green run.
- Deleting a flaky test instead of reporting it.

## Checklist

- [ ] Every test maps to a behavior
- [ ] Each test fails when its behavior is broken (checked by hand or mutation tool)
- [ ] No new skips, no edited expectations to match bugs
- [ ] Edge cases covered

## Sources

- Martin Fowler, Mocks Aren't Stubs: https://martinfowler.com/articles/mocksArentStubs.html
- Stryker, What is mutation testing: https://stryker-mutator.io/docs/
- Google Testing Blog, Test behavior, not implementation: https://testing.googleblog.com/2013/08/testing-on-toilet-test-behavior-not.html
