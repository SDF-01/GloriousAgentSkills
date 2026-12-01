# Coding Best-Practices Catalog

PhD-grade, measurable practices for efficient code design across languages.

## Why a catalog (not 1,500 SKILL.md files)

Agent Dev Ops installs must stay thin. Always-on skills bloat context and conflict.
This catalog stores **1,500 atomic practices** in `practices.jsonl`. Agents load
slices through `coding-practices-catalog` and language hubs.

## Layout

| File | Role |
|---|---|
| `taxonomy.yaml` | Pillars, languages, levels, gap map |
| `practices.jsonl` | One JSON object per practice (BP-0001 … BP-1500) |
| `INDEX.md` | Counts and query examples |
| `../skills/coding-practices-catalog/SKILL.md` | Router into this catalog |

## Dimensions

- **25 languages** (including `universal`)
- **15 pillars** (complexity, memory, concurrency, I/O, APIs, types, errors, testing, observability, security, data structures, architecture, tooling, refactoring, resources)
- **4 levels** each: foundation, idiom, hotpath, antipattern
- **25 × 15 × 4 = 1,500**

## Regenerate

```powershell
python scripts/generate-coding-practices.py
```

## How agents should use it

1. Open `packs/domains/coding/ENGAGE.md`.
2. Load `coding-practices-catalog` plus one `language-*` skill.
3. Filter `practices.jsonl` by `language` and `pillar`.
4. Apply foundation + idiom first; hotpath only after measurement; refuse antipatterns.
5. Pair algorithm choice with `packs/domains/algorithms/ENGAGE.md`.

## Quality bar

Every practice includes: principle, do, dont, measure. Claims without a measure
are incomplete. Speed work follows measure → locate → algorithm → language tactics → re-measure.
