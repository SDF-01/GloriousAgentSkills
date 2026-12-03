---
name: gas-code-mutation-testing
description: Use for /gas-code-mutation-testing. Use when the tests pass and you want to know whether they would fail if the code were wrong.
---

# Mutation testing

A mutation tool changes the program in a small way (a flipped comparison, a deleted call) and re-runs the tests. A mutant that survives is a behavior your tests do not pin down. It might be an equivalent mutant, or it might be a missing assertion. Read the survivor. Do not chase a score.

## Measure first

1. Pick a small package. Mutation testing multiplies the suite by the number of mutants. The whole monorepo is the wrong first target (`gas-code-test-suite-speed`).
2. Run the tool. Record killed, survived, timed out, and not covered.
3. Open a survivor. Decide: equivalent (the change cannot be observed), missing test, or a mutant in code you do not care about (logging, a metric).
4. Add a test that kills a survivor you care about, or delete the dead code. Re-run that mutant.
5. Do not lower the threshold to match the score. Change the tests or the scope.

## Techniques

- **Scope.** Mutate the module you just changed. A baseline of the world is a research project.
- **Equivalent mutants.** A mutation the spec cannot observe (`x+0`, a stronger condition that is implied) is not a test failure. Mark it when the tool allows, with a reason.
- **Timeouts.** A mutant that loops is often killed by the timeout. Count that as killed only if the tool does. An infinite loop in production is still a bug. Look at it.
- **Assertions, not coverage.** Line coverage can be 100% while a flipped operator survives. That is the point of the technique.
- **Pair with properties.** A property test (`gas-code-property-based-testing`) kills a class of mutants a few examples miss.
- **CI budget.** Run mutants on the changed files in the pull request, and a wider run on a schedule. A two-hour mutation job on every push will be disabled.

## Worked pass

```bash
# Python, from the package root, on one module
mutmut run --paths-to-mutate pkg/discount.py
mutmut results
```

Open one survivor. If the mutant flipped `<` to `<=` and the tests still pass, add the boundary input. Re-run that mutant until it is killed. Stryker (JS, C#, Scala) and PIT (JVM) are the same loop.

## Pitfalls

- A score target that people game by adding assertions that restate the code.
- Mutating generated code or a vendor directory.
- Treating every survivor as a must-fix. Some are equivalent. Say which.
- A suite that is order-dependent. Mutants become flakes.
- Disabling the tool the week it finds an awkward gap.

## Pair with

`gas-code-property-based-testing`, `gas-code-test-suite-speed`, `gas-code-differential-testing`

## Checklist

- [ ] The mutated scope is a named package
- [ ] Survivors are triaged, not only counted
- [ ] A missing test was added for a survivor that mattered
- [ ] Equivalent mutants are marked with a reason
- [ ] The run fits a budget and still runs

## Sources

- [PIT](https://pitest.org/). Mutation testing for the JVM, and the meaning of killed versus survived.
- [mutmut](https://mutmut.readthedocs.io/en/latest/). Mutation testing for Python.
- [Stryker](https://stryker-mutator.io/docs/). Mutation testing for JavaScript, TypeScript, C#, and Scala.
- [DeMillo, Lipton, Sayward, Hints on Test Data Selection](https://doi.org/10.1109/C-M.1978.218136). Computer 1978. The coupling argument behind mutation analysis.
