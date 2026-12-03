---
name: gas-code-probabilistic-programming
description: Use for /gas-code-probabilistic-programming. Use when a model is a joint distribution and you need samples or a posterior, not a point estimate dressed up as a probability.
---

# Probabilistic programming

A probabilistic program names a joint distribution and observes data. The inference algorithm (NUTS, VI, or an exact discrete method) is not the model. Check that the prior and the likelihood say what you think, on data you can simulate, before you trust a posterior on real data.

## Measure first

1. Write the generative story: parameters, prior, likelihood, and what is observed.
2. Simulate data from that story and recover the parameters you simulated. A model that cannot recover a known draw is not ready for real data.
3. Record diagnostics the algorithm documents: divergences and R-hat and ESS for MCMC, or ELBO stability for VI. A single chain with no diagnostic is an anecdote.
4. Posterior predictive checks: samples from the fitted model should look like the data in the features you care about, and fail in a way you can describe when the model is wrong.
5. If you change the prior or the sampler, re-run the simulation check. A faster sampler that does not explore is not a win.

## Techniques

- **Prior predictive first.** Sample from the prior with no data. If those datasets are absurd, the prior is not what you meant.
- **MCMC diagnostics.** Stan's R-hat, effective sample size, and divergences exist because a pretty trace can still be wrong. Read them.
- **Identifiability.** Two parameters that only appear as a sum are not separately identified. The posterior will look "uncertain" because the model made them so.
- **VI is an approximation.** Variational inference optimizes a family. It can miss multimodality. Do not report a VI result as if it were an exact posterior.
- **Discrete and continuous.** A sampler that only handles continuous variables will not silently do the discrete part correctly. Use a method that states support for the variables you have.
- **Seeds.** The simulation check is a test. Pin the seed and the version of the library (`gas-code-reproducible-research`).

## Worked pass

```text
simulate theta_true ~ prior
simulate y ~ likelihood(theta_true)
fit posterior on y
check theta_true sits inside the central posterior interval
check divergences == 0 and R-hat near 1
```

If the true value is outside on a large fraction of simulations, the bug is the model or the inference, not the real dataset you have not touched yet. Stan, PyMC, and NumPyro all support this loop. Use the one the team will still run.

## Pitfalls

- Reporting a posterior from a chain that did not converge.
- A prior so tight the data cannot move it, described as a result about the data.
- Comparing ELBO numbers across different model parameterizations as if they were likelihoods.
- A posterior predictive check that reuses the fitted samples incorrectly and always looks calibrated.
- A GPU sampler that is faster and unchecked. Speed is `gas-code-perf-loop` after the diagnostic is green.

## Pair with

`gas-code-reproducible-research`, `gas-code-numerical-stability`, `gas-code-experiment-rigor`

## Checklist

- [ ] The generative story is written
- [ ] A simulation recovery test passes
- [ ] Sampler diagnostics are recorded
- [ ] A posterior predictive check is described
- [ ] Library version and seed are pinned

## Sources

- [Stan reference manual](https://mc-stan.org/docs/reference-manual/). The language and the diagnostics Stan computes.
- [Stan user's guide, posterior predictive checks](https://mc-stan.org/docs/stan-users-guide/). How to check a model against data it could have produced.
- [PyMC documentation](https://www.pymc.io/projects/docs/en/stable/). Model specification and sampling in Python.
- [NumPyro](https://num.pyro.ai/en/stable/). A JAX-based PPL. Read the inference method you select. It is not automatically NUTS.
