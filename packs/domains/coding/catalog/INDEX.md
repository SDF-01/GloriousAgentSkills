# Coding Practices Catalog Index

**Count:** 1500 practices in `practices.jsonl`

Load via skill `coding-practices-catalog`. Do not install every practice as a SKILL.md.

## By language

| Language | Count |
|---|---:|
| universal | 60 |
| c | 60 |
| cpp | 60 |
| rust | 60 |
| go | 60 |
| python | 60 |
| csharp | 60 |
| java | 60 |
| typescript | 60 |
| javascript | 60 |
| sql | 60 |
| kotlin | 60 |
| swift | 60 |
| zig | 60 |
| elixir | 60 |
| ruby | 60 |
| php | 60 |
| scala | 60 |
| haskell | 60 |
| lua | 60 |
| shell | 60 |
| wasm | 60 |
| dart | 60 |
| ocaml | 60 |
| fortran | 60 |

## By pillar

| Pillar | Count |
|---|---:|
| complexity-algorithms | 100 |
| memory-lifetime | 100 |
| concurrency-parallelism | 100 |
| io-networking | 100 |
| api-contracts | 100 |
| type-safety | 100 |
| error-handling | 100 |
| testing-verification | 100 |
| observability | 100 |
| security-hardening | 100 |
| data-structures | 100 |
| architecture-design | 100 |
| tooling-build | 100 |
| refactoring-evolution | 100 |
| resource-efficiency | 100 |

## Query examples

```bash
# Rust concurrency practices
rg '"language": "rust".*concurrency|"pillar": "concurrency' packs/domains/coding/catalog/practices.jsonl

# All antipatterns
rg '"level": "antipattern"' packs/domains/coding/catalog/practices.jsonl

# Python hotpath
rg '"language": "python".*"level": "hotpath"|"level": "hotpath".*"language": "python"' packs/domains/coding/catalog/practices.jsonl
```

## Related

- `taxonomy.yaml` — dimensions and gap map
- `packs/domains/coding/ENGAGE.md` — routing hub
- `packs/domains/algorithms/ENGAGE.md` — algorithm choice before micro-opts
