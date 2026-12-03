---
name: gas-code-randomized-algorithms
description: Use for /gas-code-randomized-algorithms. Use when a randomized algorithm is the candidate and the claim is about expectation, a high-probability bound, or a Monte Carlo versus Las Vegas distinction.
---

# Randomized algorithms

A randomized algorithm's guarantee is a statement about a distribution over runs. Monte Carlo algorithms can be wrong with small probability. Las Vegas algorithms are always correct and the running time is random. Report which one you implemented, the seed policy, and a check that the failure probability is the one you think.

## Measure first

1. Classify the algorithm: Las Vegas (always correct) or Monte Carlo (probably correct). Write the failure probability you claim.
2. Run many seeds on a fixed input. For a Las Vegas algorithm the outputs agree and the time varies. For a Monte Carlo algorithm, estimate the empirical failure rate against a reference (`gas-code-differential-testing`).
3. Check concentration, not only the mean. One fast seed is not the expectation (`gas-code-tail-latency` if the tail of runtime matters).
4. Derandomize or fix the seed when you need a reproducible bug. A flaky test is not a randomized algorithm. It is a bug.
5. If you change the hash family or the number of repetitions, re-estimate the failure rate. Repetitions are the knob.

## Techniques

- **Amplification.** Independent repetitions drive a Monte Carlo failure probability down. The cost is linear in the repetitions. Write the formula you used.
- **Hash families.** A universal or a k-independent family has a theorem. A language's default hash may not. If the proof needs the family, use a family that matches the proof.
- **Seeding.** Seed from a CSPRNG when an adversary can choose inputs (a public hash table). Seed from a fixed value in a test. Do not use the clock in a test and then debug a flake.
- **Reservoir and sampling.** A sample of size k has a stated inclusion probability. Test it on a tiny population where you can count.
- **Randomized incremental construction.** Expected time bounds (seidel-style or treap-style) are not worst-case time. If the adversary knows the random bits, the bound can collapse. Say whether the adversary sees them.
- **Compare to deterministic.** A deterministic algorithm with a slightly worse bound is often the right engineering choice. Keep the randomized one when the measured tail and the failure rate justify it.

## Worked pass

```text
algorithm: Monte Carlo, claimed failure < 0.01 with 7 repetitions
seeds: 200
empirical failures: 0
reference: exact solver on n <= 20
```

Zero failures in 200 seeds does not prove a 0.01 bound, but a failure in 200 rejects a claim of 10^-6 unless you got unlucky, and it certainly rejects "never fails". Report the experiment you ran. Pin the generator (`gas-code-reproducible-research`).

## Pitfalls

- A Monte Carlo algorithm whose wrong answer is silent, with no reference check.
- Using `rand()` and calling it a universal hash.
- A test that sometimes fails, dismissed as "randomized".
- Reporting the best seed as the performance.
- A high-probability bound that assumed independence you do not have (shared random bits).

## Pair with

`gas-code-property-based-testing`, `gas-code-approximation-algorithms`, `gas-code-sketching-streaming`

## Checklist

- [ ] Monte Carlo or Las Vegas is stated
- [ ] The failure probability or the expected time is written with its assumptions
- [ ] Multiple seeds were run
- [ ] A reference check exists where a wrong answer is possible
- [ ] Tests pin a seed

## Sources

- [Motwani and Raghavan, Randomized Algorithms](https://doi.org/10.1017/CBO9780511814075). Cambridge. Monte Carlo, Las Vegas, and the hash families the proofs use.
- [Mitzenmacher and Upfal, Probability and Computing](https://doi.org/10.1017/CBO9780511813603). Cambridge. Concentration bounds you would cite for an amplified failure rate.
- [Carter and Wegman, Universal Classes of Hash Functions](https://doi.org/10.1016/0022-0000%2879%2990044-8). Journal of Computer and System Sciences 1979. The definition people mean by universal hashing.
- [Python random](https://docs.python.org/3/library/random.html). A reproducible generator for tests. It is not a cryptographic hash and it is not a universal family by itself.
