---
name: gas-code-paper-to-code
description: Use for /gas-code-paper-to-code. Use when you are implementing a published method and the paper, the code, and the experiment must be the same method.
---

# Paper to code

A paper is not a specification until you extract the algorithm, the hyperparameters, the data, and the metric. Implement that, not a vibe. Where the paper is ambiguous, write the choice down. Where your result disagrees, the bug is in your code, your reading, or the paper. Find which.

## Measure first

1. Extract a numbered algorithm: inputs, outputs, the loop, and the stop condition. Quote the equation numbers.
2. List every constant and hyperparameter and the value from the paper or the supplement. A default in a library is not the paper's value until you check.
3. Reproduce the smallest table or figure that the paper's own code, if it exists, can reproduce. That is the calibration. Then change one thing.
4. If there is no official code, reproduce a reported number on the reported data split. A similar number on a different split is not a reproduction.
5. Record the gap. A gap you cannot explain is an open item, not a footnote that says the method works.

## Techniques

- **Algorithm box.** Transcribe it into the repo as comments tied to equation numbers, or as a short spec the code follows. Do not leave the paper as the only copy.
- **Official code.** If the authors published code, diff your behavior against it on one batch before you improve it. Improvements come after the match (`gas-code-differential-testing`).
- **Data split.** Use the split, the preprocessing, and the metric script the paper describes. Reimplementing the metric is a common false disagreement.
- **Ambiguity log.** A sentence you had to interpret (tie breaks, initialization, whether the bias is included) goes in a list with the choice you made.
- **License and citation.** The paper and the dataset have terms. Follow them. A reproduction you cannot distribute is still a reproduction. Do not copy the paper's text into the repo.
- **Scope.** Reproduce the claim you need. A full replication of every appendix is a different project. Say which claim.

## Worked pass

```text
paper: section 3.2, equation (4), table 2 row "base"
hyperparameters: lr 1e-3, batch 32, seed 0, from appendix B
metric: the author's eval script, commit abc
our number: ...
their number: ...
gap: explained by the tie-break in line 4 of the ambiguity log, or NOT explained
```

If the gap is not explained, stop adding features. The implementation is not the paper yet.

## Pitfalls

- A hyperparameter search that the paper did not do, reported as a reproduction.
- A different data split described as "roughly the same".
- Copying the authors' code without pinning the commit, then debugging a moving target.
- Filling an ambiguity with whatever makes the number match, and not writing it down.
- Quoting a number from the abstract that the table does not contain.

## Pair with

`gas-code-experiment-rigor`, `gas-code-reproducible-research`, `gas-code-differential-testing`

## Checklist

- [ ] Equation and algorithm references are in the repo
- [ ] Hyperparameters match the paper or the deviation is logged
- [ ] The data split and the metric script are identified
- [ ] A calibration number was attempted
- [ ] Unexplained gaps are open items

## Sources

- [ACM artifact review and badging](https://www.acm.org/publications/policies/artifact-review-badging). The badges authors and reproducers mean. Read the current policy, not a blog summary.
- [Sandve et al., Ten Simple Rules for Reproducible Computational Research](https://doi.org/10.1371/journal.pcbi.1003285). Track versions of code and data while you transcribe the paper.
- [Wilson et al., Best Practices for Scientific Computing](https://doi.org/10.1371/journal.pbio.1001745). How to structure the code you write from the paper so someone else can run it.
- [The Turing Way, Guide for Reproducible Research](https://book.the-turing-way.org/reproducible-research/). A practical definition of reproduction versus rerunning.
