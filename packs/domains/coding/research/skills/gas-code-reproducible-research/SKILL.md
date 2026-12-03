---
name: gas-code-reproducible-research
description: Use for /gas-code-reproducible-research. Use when a result, a model, or a benchmark must be regenerable by someone who is not you, on a machine that is not your laptop.
---

# Reproducible research

A result is reproducible when a documented command, on a pinned environment, from a pinned data revision, produces the same artifact within a stated tolerance. A notebook you ran once is a lab note. The command is the product. Secrets and absolute paths do not belong in it.

## Measure first

1. Write the command that builds the artifact from a clean checkout. If you cannot, the result is not reproducible yet.
2. Pin the language, the dependencies, the system libraries that matter, and the seed. A lockfile is the minimum.
3. Pin the data: a content hash, a commit, or a versioned snapshot. A "latest" URL is not a pin.
4. Have a second environment run the command, or run it in CI. Record the diff. Numerical results need a tolerance (`gas-code-numerical-stability`).
5. Note what you do not promise: GPU nondeterminism, a licensed dataset the other person must obtain, a wall-clock time.

## Techniques

- **One command.** A script or a documented task, not a list of cells run out of order.
- **Lockfile and image.** The package lock, and a container or a nix/conda spec when system libraries matter. Record the image digest.
- **Seeds and threads.** Fix the seed and the thread count if the algorithm is deterministic only then (`gas-code-randomized-algorithms`, `gas-code-parallelism`).
- **Data beside code.** A small public fixture in the repo for the test, and a documented fetch for the large data. Do not commit data you do not have the rights to commit.
- **Outputs checked in or built.** Either the table is generated in CI, or the command that generates it is tested to match the checked-in table within tolerance.
- **Environment leak.** No absolute home directories, no private hostnames, no tokens in the script (`gas-code-experiment-rigor`).

## Worked pass

```bash
git checkout <commit>
# dependencies from the lockfile
./repro/run.sh   # writes build/table.csv
diff -u expected/table.csv build/table.csv
```

`run.sh` is allowed to say that a GPU run needs a tolerance of 1e-4 relative, and to refuse to run if the lockfile is dirty. A README paragraph that says "install the usual packages" is not this script.

## Pitfalls

- A notebook whose first cell depends on a variable from a deleted cell.
- An unpinned `pip install` of a library that moved.
- Data downloaded from a page that changed.
- A result that only appears with one GPU architecture, reported as exact.
- A container that copies your home directory and accidentally your credentials.

## Pair with

`gas-code-experiment-rigor`, `gas-code-paper-to-code`, `gas-code-build-speed`

## Checklist

- [ ] A clean-checkout command exists
- [ ] Dependencies and the seed are pinned
- [ ] Data is hashed or versioned
- [ ] A second run was compared within a stated tolerance
- [ ] Secrets and machine-local paths are absent

## Sources

- [Sandve et al., Ten Simple Rules for Reproducible Computational Research](https://doi.org/10.1371/journal.pcbi.1003285). PLOS Computational Biology 2013.
- [The Turing Way, Guide for Reproducible Research](https://book.the-turing-way.org/reproducible-research/). Definitions and a checklist you can adopt.
- [ACM artifact review and badging](https://www.acm.org/publications/policies/artifact-review-badging). Repeatable, reproducible, replicable, as used on artifact badges.
- [Wilson et al., Best Practices for Scientific Computing](https://doi.org/10.1371/journal.pbio.1001745). PLOS Biology 2014. The engineering habits underneath a reproducible run.
