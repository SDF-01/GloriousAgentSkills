# Coding domain (language optimization, logic, loop, speed)

Use when writing or speeding up application code, choosing a language path, tightening hot loops, or optimizing the agent coding loop itself.

## When to open this first

User mentions language optimization, hot path, loop performance, coding speed, agent coding loop, stdlib-first, C/C++/Rust/Go/Python/C#/Java/TypeScript/SQL performance, profiling, or "make the code faster."

## Load order

1. This file.
2. For **agent turn speed**: `coding-loop-speed`, then `coding-verify-loop`.
3. For **runtime performance**: `language-optimization`, then the matching `language-*` skill.
4. For deep language mastery, also open one Claude-templates `*-pro` skill (`python-pro`, `rust-pro`, `cpp-pro`, `c-pro`, `golang-pro`, `csharp-pro`, `typescript-pro`, `sql-pro`) via `packs/domains/claude-templates/ENGAGE.md`. Load **one** pro skill only.
5. For algorithm choice inside a hot path, open `packs/domains/algorithms/ENGAGE.md` and one algorithm skill.

## Skills in this domain

| Skill | Use when |
|---|---|
| `coding-loop-speed` | Agent turn loop: plan, parallel tools, early verify, stop rules |
| `coding-verify-loop` | Fix → re-check cycle; do not thrash |
| `language-optimization` | Hot paths, complexity, profiling, memory |
| `stdlib-first` | Prefer language stdlib over new packages |
| `language-c` | C / clang |
| `language-cpp` | C++ |
| `language-rust` | Rust |
| `language-go` | Go |
| `language-python` | Python |
| `language-csharp` | C# / .NET |
| `language-java` | Java |
| `language-typescript` | TypeScript / JavaScript |
| `language-sql` | SQL query shape and indexes |

## Do not

- Do not install every language skill into every repo.
- Do not add dependencies to dodge a small stdlib solution.
- Do not claim performance wins without a measurement (benchmark, profiler, or complexity argument).
