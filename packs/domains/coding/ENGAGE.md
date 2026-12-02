# Coding domain

Use for language optimization, coding-loop speed, stdlib-first choices,
**efficient code design** across languages, measure-first performance engineering,
and research-grade methods (verification, numerics, distributed systems theory, papers).

## Open first

1. This file
2. `skills/coding-practices-catalog/SKILL.md` (1,500 practices in `catalog/practices.jsonl`)
3. One `language-*` skill for the active language
4. Correct but slow: `gas-code-perf-loop`, then one skill from `perf/ENGAGE.md` or `perf-lang/ENGAGE.md`
5. `packs/domains/algorithms/ENGAGE.md` before micro-tuning syntax
6. Proofs, formal methods, numerics, distributed theory, or paper implementation: the matching sub-pack below

## Skills in this domain

| Skill | When |
|---|---|
| `coding-practices-catalog` | Load best practices by language + pillar |
| `coding-loop-speed` | Faster agent coding loops |
| `coding-verify-loop` | Verify before claiming done |
| `language-optimization` | Hot-path speedups (measure first) |
| `stdlib-first` | Prefer stdlib over new deps |
| `language-c` / `language-cpp` / `language-rust` / `language-go` | Systems languages |
| `language-python` / `language-csharp` / `language-java` | Managed languages |
| `language-typescript` / `language-sql` | Web/types and data |

## Performance and research-grade sub-packs

Invoke a skill with `/gas-code-<topic>`. The command file is `.cursor/commands/gas-code-<topic>.md`. The skill folder and frontmatter `name` are the same string without the slash. Load one sub-pack router, then one skill. Do not load a whole sub-pack.

| Path | What it is | Start with |
|---|---|---|
| `perf/ENGAGE.md` | Measure-first performance method: profiling, benchmarking, caching, layout, SIMD, parallelism, async, tail latency, compilers | `gas-code-perf-loop` |
| `perf-lang/ENGAGE.md` | Python, Rust, C++, Go, JS/TS, JVM, .NET, CUDA, Triton, SQL tuning | The runtime of the hot path |
| `build/ENGAGE.md` | Build, CI, and test-suite speed | `gas-code-build-speed` |
| `verify/ENGAGE.md` | Property-based tests, fuzzing, sanitizers, static analysis, TLA+, Dafny, SMT, Lean, Rocq | `gas-code-formal-methods-selection` |
| `numerics/ENGAGE.md` | Floating-point stability, sparse solvers, autodiff, Bayesian inference, optimization solvers, MPI | `gas-code-numerical-stability` |
| `advanced-algorithms/ENGAGE.md` | Advanced data structures, randomized and approximation algorithms, sketches, strings | `gas-code-advanced-data-structures` |
| `pl/ENGAGE.md` | Advanced type systems, compiler techniques, program synthesis | `gas-code-advanced-type-systems` |
| `research/ENGAGE.md` | Implementing papers, reproducible research code, experimental rigor | `gas-code-paper-to-code` |
| `distributed/ENGAGE.md` | Consistency models, consensus, CRDTs, clocks, deterministic simulation, Jepsen-style tests | `gas-code-consistency-models` |

Grouped list: `docs/CODING.md`. Check the pack: `python3 packs/domains/coding/validate_pack.py`.

## Catalog (1,500 practices)

- Taxonomy: `catalog/taxonomy.yaml`
- Data: `catalog/practices.jsonl` (BP-0001 … BP-1500)
- Index: `catalog/INDEX.md`
- Regenerator: `scripts/generate-coding-practices.py`

Matrix: **25 languages × 15 pillars × 4 levels** (foundation, idiom, hotpath, antipattern).

## Method (non-negotiable)

1. **Correctness first** (types, tests, contracts).
2. **Measure** before hotpath changes.
3. **Algorithm** before micro-syntax (`algorithms` domain).
4. **Stdlib first**; justify new dependencies.
5. **Refuse antipatterns** from the catalog.
6. **Re-measure**; keep only real metric wins.

## Do not

- Do not install all 1,500 practices as always-on SKILL.md files
- Do not optimize cold code
- Do not invent crypto, concurrency, or SQL without catalog + canonical security skills
- Do not skip `measure` fields on performance claims
