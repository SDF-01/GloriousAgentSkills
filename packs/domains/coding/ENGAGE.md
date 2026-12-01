# Coding domain

Use for language optimization, coding-loop speed, stdlib-first choices, and
**efficient code design** across languages.

## Open first

1. This file
2. `skills/coding-practices-catalog/SKILL.md` (1,500 practices in `catalog/practices.jsonl`)
3. One `language-*` skill for the active language
4. `skills/language-optimization/SKILL.md` when the code is correct but slow
5. `packs/domains/algorithms/ENGAGE.md` before micro-tuning syntax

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
