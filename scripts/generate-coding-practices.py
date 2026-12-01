#!/usr/bin/env python3
"""Generate ~1,500 coding best-practice catalog entries for packs/domains/coding/catalog.

Design: languages × pillars × 4 depth levels = 1,500 atomic practices.
Entries are JSONL (not 1,500 always-on SKILL.md files) to keep installs thin.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "packs" / "domains" / "coding" / "catalog" / "practices.jsonl"
INDEX = ROOT / "packs" / "domains" / "coding" / "catalog" / "INDEX.md"

PILLARS = [
    "complexity-algorithms",
    "memory-lifetime",
    "concurrency-parallelism",
    "io-networking",
    "api-contracts",
    "type-safety",
    "error-handling",
    "testing-verification",
    "observability",
    "security-hardening",
    "data-structures",
    "architecture-design",
    "tooling-build",
    "refactoring-evolution",
    "resource-efficiency",
]

LANGUAGES = [
    "universal",
    "c",
    "cpp",
    "rust",
    "go",
    "python",
    "csharp",
    "java",
    "typescript",
    "javascript",
    "sql",
    "kotlin",
    "swift",
    "zig",
    "elixir",
    "ruby",
    "php",
    "scala",
    "haskell",
    "lua",
    "shell",
    "wasm",
    "dart",
    "ocaml",
    "fortran",
]

LEVELS = ["foundation", "idiom", "hotpath", "antipattern"]  # 4 × 25 × 15 = 1500

# ---------------------------------------------------------------------------
# Pillar kernels (language-agnostic science)
# ---------------------------------------------------------------------------

PILLAR_KERNELS: dict[str, dict[str, dict]] = {
    "complexity-algorithms": {
        "foundation": {
            "title": "Choose algorithm complexity before micro-optimizing",
            "principle": "Asymptotic class dominates constant factors until measured otherwise.",
            "do": [
                "Name the target complexity class for the hot path",
                "Prefer a known algorithm over inventing one",
                "Document N and expected data size",
            ],
            "dont": [
                "Rewrite loops for speed before checking Big-O",
                "Claim O(1) without stating amortized vs worst-case",
            ],
            "measure": "Benchmark at 10x/100x input size; plot growth",
        },
        "idiom": {
            "title": "Use the language's standard algorithm library first",
            "principle": "Battle-tested stdlib algorithms beat ad-hoc loops for correctness and speed.",
            "do": [
                "Reach for sort/search/heap/set primitives in the stdlib",
                "Compose algorithms instead of nested custom loops",
            ],
            "dont": ["Hand-roll binary search without tests"],
            "measure": "Compare stdlib vs custom on same fixture set",
        },
        "hotpath": {
            "title": "Profile, then reduce work in the inner loop",
            "principle": "Only optimize code that owns the samples.",
            "do": [
                "Hoist invariant computation out of the loop",
                "Reduce branches and virtual calls in the hot kernel",
                "Prefer contiguous iteration",
            ],
            "dont": ["Optimize cold paths 'while you're there'"],
            "measure": "Profiler samples before/after; keep if p95 or throughput moves meaningfully",
        },
        "antipattern": {
            "title": "Refuse premature micro-optimization theater",
            "principle": "Unmeasured tweaks add risk without value.",
            "do": ["Require a metric and a baseline before changing hot-path code"],
            "dont": [
                "Micro-tune syntax for imagined speed",
                "Cache without eviction or invalidation strategy",
            ],
            "measure": "Reject PRs that claim speedup without numbers",
        },
    },
    "memory-lifetime": {
        "foundation": {
            "title": "Make ownership and lifetime explicit",
            "principle": "Every byte has an owner; unclear ownership causes leaks and use-after-free.",
            "do": [
                "State who frees/releases each allocation",
                "Prefer stack/arena for short-lived data",
            ],
            "dont": ["Share mutable buffers without a lifetime story"],
            "measure": "Leak sanitizer / heap snapshot under load",
        },
        "idiom": {
            "title": "Follow language-native ownership idioms",
            "principle": "Fight the language's memory model and you lose.",
            "do": ["Use RAII/borrow/GC patterns that the language expects"],
            "dont": ["Manually manage what the runtime already manages safely"],
            "measure": "Code review checklist + sanitizer/GC metrics",
        },
        "hotpath": {
            "title": "Eliminate per-iteration heap allocation",
            "principle": "Allocator traffic dominates many hot loops.",
            "do": [
                "Preallocate and reuse buffers",
                "Reserve capacity; avoid geometric realloc in the loop",
            ],
            "dont": ["Allocate temporary objects inside the inner loop"],
            "measure": "Alloc count / bytes per operation via profiler",
        },
        "antipattern": {
            "title": "Refuse unbounded growth caches and hidden retainers",
            "principle": "Memory that only grows is a production incident waiting.",
            "do": ["Bound caches; clear strong refs when done"],
            "dont": ["Keep global maps without size or TTL limits"],
            "measure": "RSS over soak test; fail if unbounded",
        },
    },
    "concurrency-parallelism": {
        "foundation": {
            "title": "Define the concurrency model and shared state",
            "principle": "Races are correctness bugs, not flaky tests.",
            "do": [
                "Prefer share-nothing or clear ownership transfer",
                "Document every shared mutable location",
            ],
            "dont": ["Add threads without a data-race story"],
            "measure": "Thread/race sanitizer; stress under load",
        },
        "idiom": {
            "title": "Use the language's preferred concurrency primitives",
            "principle": "Channels, actors, async tasks, or locks: pick the local idiom.",
            "do": ["Prefer structured concurrency / supervised tasks where available"],
            "dont": ["Mix three concurrency styles in one module"],
            "measure": "Review for consistent primitive use",
        },
        "hotpath": {
            "title": "Keep locks and atomics off the critical path when possible",
            "principle": "Contention kills throughput more than CPU cost of the work.",
            "do": [
                "Shard state; use lock-free SPSC queues when appropriate",
                "Avoid false sharing (pad hot counters)",
            ],
            "dont": ["Hold locks across I/O"],
            "measure": "Throughput vs thread count; look for contention stalls",
        },
        "antipattern": {
            "title": "Refuse fire-and-forget without backpressure or supervision",
            "principle": "Unbounded task spawn is a denial of service against yourself.",
            "do": ["Bound queues; supervise failures; cancel on shutdown"],
            "dont": ["Spawn unlimited goroutines/tasks per request"],
            "measure": "Task/goroutine count under spike load",
        },
    },
    "io-networking": {
        "foundation": {
            "title": "Treat I/O as the dominant cost until proven otherwise",
            "principle": "Network and disk dwarf CPU for most services.",
            "do": [
                "Batch requests; set timeouts; reuse connections",
                "Propagate cancellation/deadline",
            ],
            "dont": ["Chatty N+1 remote calls"],
            "measure": "p95 latency breakdown: queue vs network vs CPU",
        },
        "idiom": {
            "title": "Use buffered and async I/O idioms correctly",
            "principle": "Wrong buffering causes either syscalls or silent data loss.",
            "do": ["Flush at defined boundaries; handle partial reads/writes"],
            "dont": ["Assume one Read gets the whole message"],
            "measure": "Syscall count; correctness under short reads",
        },
        "hotpath": {
            "title": "Pipeline and amortize syscalls",
            "principle": "Syscall and context-switch cost compounds.",
            "do": [
                "Use vectored I/O / writev / batch RPCs when available",
                "Prefer streaming over loading entire payloads",
            ],
            "dont": ["Serialize/deserialize twice for the same byte stream"],
            "measure": "Throughput MB/s and syscall rate",
        },
        "antipattern": {
            "title": "Refuse unbounded retries without jitter and budget",
            "principle": "Synchronized retries amplify outages.",
            "do": ["Exponential backoff + jitter; respect deadlines; circuit-break"],
            "dont": ["Retry forever on non-idempotent writes"],
            "measure": "Retry storm simulation; client fan-out under dependency failure",
        },
    },
    "api-contracts": {
        "foundation": {
            "title": "Make boundaries explicit and versioned",
            "principle": "APIs are forever; internals are not.",
            "do": [
                "Document inputs/outputs/errors",
                "Prefer additive evolution; version breaking changes",
            ],
            "dont": ["Leak internal types across process boundaries"],
            "measure": "Contract tests against published schema",
        },
        "idiom": {
            "title": "Encode contracts in the type system or schema",
            "principle": "Parse at the edge; trust inside only after validation.",
            "do": ["Use OpenAPI/Protobuf/JSON Schema or typed DTOs at edges"],
            "dont": ["Accept 'any' at public boundaries"],
            "measure": "Fuzz invalid payloads; ensure rejection",
        },
        "hotpath": {
            "title": "Keep serialization cheap on hot endpoints",
            "principle": "Codec cost can exceed business logic.",
            "do": [
                "Reuse serializers; avoid reflection in hot paths",
                "Project only needed fields",
            ],
            "dont": ["Allocate full object graphs for tiny responses"],
            "measure": "Serialize/deserialize CPU share in profiles",
        },
        "antipattern": {
            "title": "Refuse silent breaking changes",
            "principle": "Undocumented breaks destroy clients.",
            "do": ["CI gate for schema compatibility"],
            "dont": ["Rename/remove fields without migration"],
            "measure": "Compatibility check in CI",
        },
    },
    "type-safety": {
        "foundation": {
            "title": "Parse, don't validate: make illegal states unrepresentable",
            "principle": "Types catch classes of bugs that tests sample.",
            "do": [
                "Use newtypes/enums for domain values",
                "Eliminate null/undefined at boundaries when possible",
            ],
            "dont": ["Pass raw strings for IDs, money, emails across layers"],
            "measure": "Typecheck strict mode; count optional/nullable escapes",
        },
        "idiom": {
            "title": "Use language-native type features fully",
            "principle": "Half-enabled type systems give false confidence.",
            "do": ["Enable strict flags; avoid unchecked casts"],
            "dont": ["Suppress type errors to ship"],
            "measure": "Zero 'any'/unchecked casts policy in CI",
        },
        "hotpath": {
            "title": "Keep type safety without heap boxing in hot loops",
            "principle": "Abstraction tax must be measured.",
            "do": ["Use zero-cost wrappers / inlining-friendly newtypes"],
            "dont": ["Box every integer 'for safety' in a tight loop"],
            "measure": "Disassembly or benchmark vs bare type",
        },
        "antipattern": {
            "title": "Refuse type escape hatches as defaults",
            "principle": "Casts and 'any' hide the bug until production.",
            "do": ["Require justification comments for unsafe/unchecked"],
            "dont": ["Blanket disable strictness"],
            "measure": "Lint for casts/any/unsafe density",
        },
    },
    "error-handling": {
        "foundation": {
            "title": "Fail closed with actionable errors",
            "principle": "Errors are part of the API.",
            "do": [
                "Distinguish retryable vs fatal",
                "Preserve cause chains without leaking secrets",
            ],
            "dont": ["Swallow errors empty-handed"],
            "measure": "Fault injection: every failure path returns typed error",
        },
        "idiom": {
            "title": "Use Result/Option/exceptions per language convention",
            "principle": "Mixing error styles creates ignored failures.",
            "do": ["Pick one error style per layer and stick to it"],
            "dont": ["Catch Exception/Error and continue silently"],
            "measure": "Static analysis for empty catch / ignored Result",
        },
        "hotpath": {
            "title": "Keep success path allocation-free for errors",
            "principle": "Error objects on the happy path tax latency.",
            "do": ["Prefer error codes/Result without heap on success"],
            "dont": ["Allocate exception objects for control flow"],
            "measure": "Allocs on success path under benchmark",
        },
        "antipattern": {
            "title": "Refuse panics/asserts as production control flow",
            "principle": "Crash-only for truly invariant violations.",
            "do": ["Convert expected failures to typed errors"],
            "dont": ["Use assert for user input validation"],
            "measure": "Chaos: invalid input must not crash process",
        },
    },
    "testing-verification": {
        "foundation": {
            "title": "Test behavior at boundaries with deterministic fixtures",
            "principle": "Tests document contracts; flaky tests destroy trust.",
            "do": [
                "Prefer pure unit tests for logic; integration for I/O",
                "Seed randomness; freeze time",
            ],
            "dont": ["Depend on wall clock or network in unit tests"],
            "measure": "CI green rate; flake quarantine policy",
        },
        "idiom": {
            "title": "Use the ecosystem's test runner and assertion style",
            "principle": "Local idioms reduce friction and false failures.",
            "do": ["Table-driven / parameterized tests for branches"],
            "dont": ["Invent a one-off test framework"],
            "measure": "Coverage of critical branches; mutation score if available",
        },
        "hotpath": {
            "title": "Benchmark and regression-gate critical paths",
            "principle": "Performance is a feature with tests.",
            "do": ["Add benchmark CI for hot kernels with thresholds"],
            "dont": ["Ship 'faster' without a regression test"],
            "measure": "Bench CI fails on >X% regression",
        },
        "antipattern": {
            "title": "Refuse snapshot spam and tautological tests",
            "principle": "Tests that mirror implementation lock in bugs.",
            "do": ["Assert properties and outcomes, not private structure"],
            "dont": ["Assert every field of a giant blob without intent"],
            "measure": "Review: each test names the risk it prevents",
        },
    },
    "observability": {
        "foundation": {
            "title": "Emit the four golden signals with request context",
            "principle": "You cannot operate what you cannot see.",
            "do": [
                "Latency, traffic, errors, saturation + trace/correlation IDs",
                "Structured logs with stable field names",
            ],
            "dont": ["Log secrets or unbounded payloads"],
            "measure": "Can debug a prod incident from metrics+traces alone",
        },
        "idiom": {
            "title": "Use OpenTelemetry / platform idioms consistently",
            "principle": "Inconsistent telemetry is noise.",
            "do": ["One instrumentation approach per service"],
            "dont": ["Mix three logging libraries with different schemas"],
            "measure": "Schema lint for log/metric field names",
        },
        "hotpath": {
            "title": "Control cardinality and sampling on hot paths",
            "principle": "High-cardinality labels melt backends.",
            "do": ["Sample traces; bound label sets; aggregate first"],
            "dont": ["Put user IDs in metric labels"],
            "measure": "Metric series count growth under load",
        },
        "antipattern": {
            "title": "Refuse debug logging left at info in production",
            "principle": "Log volume is a cost and a privacy risk.",
            "do": ["Level gates; rate limits; PII scrubbing"],
            "dont": ["printf every request body"],
            "measure": "Log bytes/request budget",
        },
    },
    "security-hardening": {
        "foundation": {
            "title": "Never trust input; least privilege by default",
            "principle": "Security is a design property, not a plugin.",
            "do": [
                "Parameterized queries; encode/escape at sinks",
                "Secrets in vault/env, never source",
            ],
            "dont": ["Concatenate SQL/shell/HTML from user data"],
            "measure": "SAST + dependency scan in CI; secret scan",
        },
        "idiom": {
            "title": "Use vetted crypto and auth libraries only",
            "principle": "Homegrown crypto fails closed in the attacker's favor.",
            "do": ["Use platform TLS, vetted JWT/OAuth libraries"],
            "dont": ["Roll your own RNG, padding, or password hashing"],
            "measure": "Crypto inventory review",
        },
        "hotpath": {
            "title": "Cache authz decisions carefully with invalidation",
            "principle": "Authz on every call is correct; naive cache is dangerous.",
            "do": ["Short TTL; invalidate on role change; fail closed"],
            "dont": ["Cache 'allow' forever"],
            "measure": "Authz latency budget + revocation test",
        },
        "antipattern": {
            "title": "Refuse disabling TLS/auth 'temporarily' in prod paths",
            "principle": "Temporary security holes become permanent.",
            "do": ["Feature flags that default secure; audit exceptions"],
            "dont": ["Commit insecure defaults"],
            "measure": "Config policy tests",
        },
    },
    "data-structures": {
        "foundation": {
            "title": "Pick the structure for access pattern, not familiarity",
            "principle": "Wrong container is an algorithmic bug.",
            "do": [
                "Match ops: lookup vs append vs ordered scan",
                "Consider locality (array > pointer chase)",
            ],
            "dont": ["Default to hash maps for everything"],
            "measure": "Op counts + cache miss rate if available",
        },
        "idiom": {
            "title": "Prefer stdlib containers with known complexity",
            "principle": "Custom containers need proofs.",
            "do": ["Document complexity of each public op"],
            "dont": ["Hide O(n) behind an innocent name"],
            "measure": "Unit tests at scale for complexity regressions",
        },
        "hotpath": {
            "title": "Favor contiguous layouts (SoA/AoS as measured)",
            "principle": "Cache lines beat clever pointers.",
            "do": ["Pack hot fields; align; avoid pointer soup"],
            "dont": ["Scatter hot data across many small allocations"],
            "measure": "Perf counters / throughput vs layout variants",
        },
        "antipattern": {
            "title": "Refuse unbounded in-memory collections as queues",
            "principle": "A list used as a job queue will OOM.",
            "do": ["Bound length; spill to disk/broker; apply backpressure"],
            "dont": ["Append forever 'until we process'"],
            "measure": "Max length under soak",
        },
    },
    "architecture-design": {
        "foundation": {
            "title": "Separate policy from mechanism at stable boundaries",
            "principle": "Good architecture localizes change.",
            "do": [
                "Define module/service boundaries by change frequency",
                "Depend inward on stable abstractions",
            ],
            "dont": ["Circular imports across layers"],
            "measure": "Dependency graph lint; change blast radius",
        },
        "idiom": {
            "title": "Apply patterns only when the cost is justified",
            "principle": "Patterns are tools, not decorations.",
            "do": ["Name the problem the pattern solves in this codebase"],
            "dont": ["Add Factory/AbstractFactory for one implementation"],
            "measure": "Review: pattern must reduce coupling or risk",
        },
        "hotpath": {
            "title": "Keep abstraction layers out of the inner loop",
            "principle": "Indirection has a measured price.",
            "do": ["Collapse layers on proven hot paths; keep seams at edges"],
            "dont": ["Seven wrappers around a single integer add"],
            "measure": "Profile call stack depth on hot path",
        },
        "antipattern": {
            "title": "Refuse architecture astronautics and golden hammers",
            "principle": "Over-design slows delivery and hides bugs.",
            "do": ["Start simple; extract when duplication or change pressure appears"],
            "dont": ["Microservices for a single-user tool"],
            "measure": "Time-to-change for a typical feature",
        },
    },
    "tooling-build": {
        "foundation": {
            "title": "One formatter, one linter, one package manager per language",
            "principle": "Tool chaos wastes cognition.",
            "do": [
                "Pin versions; check lockfiles into VCS",
                "Fail CI on format/lint",
            ],
            "dont": ["Mix npm and pnpm randomly; commit without lockfile"],
            "measure": "Reproducible install from clean CI",
        },
        "idiom": {
            "title": "Use language-native build and test entrypoints",
            "principle": "Cargo/go test/pytest/mvn idioms beat bespoke scripts.",
            "do": ["Document the single command to verify"],
            "dont": ["Require undocumented local env rituals"],
            "measure": "New contributor can run tests in <15 minutes",
        },
        "hotpath": {
            "title": "Cache builds and tests without lying about freshness",
            "principle": "Wrong cache is worse than slow CI.",
            "do": ["Key caches on lockfile + relevant inputs"],
            "dont": ["Cache 'everything' and skip invalidation"],
            "measure": "Cache hit rate + correctness of rebuilds",
        },
        "antipattern": {
            "title": "Refuse unchecked dependency sprawl",
            "principle": "Every dependency is an attack surface and upgrade tax.",
            "do": ["Prefer stdlib; justify new deps; audit licenses"],
            "dont": ["Add a package for a 10-line helper"],
            "measure": "Dependency count trend; advisory scan",
        },
    },
    "refactoring-evolution": {
        "foundation": {
            "title": "Refactor under a green test net",
            "principle": "Without tests, 'cleanup' is gambling.",
            "do": [
                "Add characterization tests before structural change",
                "Keep steps small and reversible",
            ],
            "dont": ["Rewrite and 'fix tests later'"],
            "measure": "Each commit stays green",
        },
        "idiom": {
            "title": "Use automated renames and IDE/compiler-assisted moves",
            "principle": "Mechanical refactors beat find-replace.",
            "do": ["Prefer compiler/LSP rename across the module graph"],
            "dont": ["Manual string replace of identifiers"],
            "measure": "Zero unresolved references post-rename",
        },
        "hotpath": {
            "title": "Preserve performance contracts while restructuring",
            "principle": "Architecture change can silently regress speed.",
            "do": ["Re-run benchmarks after extracting layers"],
            "dont": ["Assume same Big-O after adding abstractions"],
            "measure": "Bench before/after refactor",
        },
        "antipattern": {
            "title": "Refuse big-bang rewrites without strangler path",
            "principle": "Second-system syndrome ships late and broken.",
            "do": ["Strangler Fig / parallel change with rollback"],
            "dont": ["Stop feature work for a year-long rewrite"],
            "measure": "Incremental cutover metrics",
        },
    },
    "resource-efficiency": {
        "foundation": {
            "title": "Budget latency, memory, and energy explicitly",
            "principle": "Unbudgeted resources get spent.",
            "do": [
                "Write SLOs/budgets for p95, RSS, cold start",
                "Reject unbounded work per request",
            ],
            "dont": ["Ignore cold-start and binary size until prod"],
            "measure": "Budget dashboards in CI/staging",
        },
        "idiom": {
            "title": "Use language features that reduce waste by default",
            "principle": "Zero-cost defaults beat after-the-fact tuning.",
            "do": ["Prefer streaming iterators; lazy where correct"],
            "dont": ["Materialize entire collections 'for convenience'"],
            "measure": "Peak RSS for representative workloads",
        },
        "hotpath": {
            "title": "Trim cold path and startup work ruthlessly",
            "principle": "Startup and idle cost matter for scale-to-zero.",
            "do": ["Lazy-init heavy deps; shrink binary; defer I/O"],
            "dont": ["Import the world at module load"],
            "measure": "Cold start time; binary size; idle RSS",
        },
        "antipattern": {
            "title": "Refuse busy-wait and polling without backoff",
            "principle": "Spinning burns energy and steals cores.",
            "do": ["Block on events; exponential idle backoff"],
            "dont": ["while(true) sleep(0) polling loops"],
            "measure": "CPU% at idle must be near zero",
        },
    },
}

# ---------------------------------------------------------------------------
# Language overlays: titles/do/dont deltas that make practices language-true
# ---------------------------------------------------------------------------

LANG_META = {
    "universal": {
        "name": "Language-agnostic",
        "stdlib": "standard libraries and measured algorithms first",
        "owner": "explicit ownership of resources",
        "conc": "share-nothing or clear locking",
        "types": "make illegal states unrepresentable",
        "test": "deterministic automated tests",
        "pack": "one package manager and lockfile",
    },
    "c": {
        "name": "C",
        "stdlib": "libc + well-reviewed helpers; no inventing string APIs casually",
        "owner": "who mallocs frees; prefer stack/arenas",
        "conc": "pthreads or atomics with clear happens-before",
        "types": "size_t/ssize_t discipline; avoid implicit truncations",
        "test": "unity/cmocka or project harness + ASan/UBSan",
        "pack": "CMake/Meson/Bazel as the repo already uses",
    },
    "cpp": {
        "name": "C++",
        "stdlib": "STL algorithms; C++ Core Guidelines",
        "owner": "RAII, unique_ptr/shared_ptr sparingly, spans",
        "conc": "std::jthread, atomics, avoid data races (TSAN)",
        "types": "strong typedefs; gsl::not_null; concepts",
        "test": "GoogleTest/Catch2 + sanitizers",
        "pack": "CMake/Conan/vcpkg per project",
    },
    "rust": {
        "name": "Rust",
        "stdlib": "std + iterators; avoid unnecessary crates",
        "owner": "ownership/borrowing; arenas via typed_arena when measured",
        "conc": "Send/Sync; channels; rayon only when measured",
        "types": "newtypes; thiserror/anyhow at right layers",
        "test": "cargo test + proptest + criterion",
        "pack": "cargo; pin Cargo.lock for bins",
    },
    "go": {
        "name": "Go",
        "stdlib": "stdlib first (Effective Go)",
        "owner": "escape analysis aware; sync.Pool carefully",
        "conc": "goroutines with bounded workers; context cancellation",
        "types": "concrete types at boundaries; avoid interface{} spam",
        "test": "go test -race; table-driven tests",
        "pack": "modules; commit go.sum",
    },
    "python": {
        "name": "Python",
        "stdlib": "stdlib + typing; uv/ruff/pytest when present",
        "owner": "GC awareness; avoid ref cycles; use slots/arrays when hot",
        "conc": "asyncio or multiprocessing; GIL-aware design",
        "types": "PEP 484 at boundaries; pydantic/attrs when fitting",
        "test": "pytest; hypothesis for properties",
        "pack": "uv/poetry/pip-tools; lockfile",
    },
    "csharp": {
        "name": "C#",
        "stdlib": "BCL; Span/Memory for hot paths",
        "owner": "IDisposable; ArrayPool; avoid LOH churn",
        "conc": "Channels, ValueTask, ConfigureAwait discipline",
        "types": "nullable reference types on; records for immutability",
        "test": "xUnit/NUnit; BenchmarkDotNet",
        "pack": "dotnet + Directory.Packages.props when used",
    },
    "java": {
        "name": "Java",
        "stdlib": "JDK collections/streams; Effective Java",
        "owner": "try-with-resources; avoid accidental retention",
        "conc": "java.util.concurrent; virtual threads when appropriate",
        "types": "Optional at returns not fields; records",
        "test": "JUnit5; JMH for hot paths",
        "pack": "Maven/Gradle lock discipline",
    },
    "typescript": {
        "name": "TypeScript",
        "stdlib": "TS + platform Web/Node APIs; avoid lodash-by-default",
        "owner": "no manual free; watch closures retaining DOM/large buffers",
        "conc": "async/await; AbortSignal; worker threads sparingly",
        "types": "strict; unknown over any; zod/io-ts at edges",
        "test": "vitest/jest; type tests",
        "pack": "npm/pnpm/yarn — one only; lockfile",
    },
    "javascript": {
        "name": "JavaScript",
        "stdlib": "modern ECMAScript; prefer platform APIs",
        "owner": "closure retainers; WeakMap for metadata",
        "conc": "event loop awareness; no sync blocking on main",
        "types": "JSDoc/TS checkJs or migrate to TS for boundaries",
        "test": "node:test/vitest/jest",
        "pack": "one package manager; lockfile",
    },
    "sql": {
        "name": "SQL",
        "stdlib": "declarative set operations; vendor dialect carefully",
        "owner": "transactions own consistency; connection pools own sockets",
        "conc": "avoid long transactions; use SKIP LOCKED / queues wisely",
        "types": "constraints, domains, CHECK; typed columns",
        "test": "migration tests; explain plans in CI for hot queries",
        "pack": "migration tool of record (Flyway/Liquibase/sqitch/etc.)",
    },
    "kotlin": {
        "name": "Kotlin",
        "stdlib": "stdlib + coroutines; prefer sequence/collection wisely",
        "owner": "use/Closeable; avoid leaking coroutine scopes",
        "conc": "structured concurrency; Dispatchers chosen deliberately",
        "types": "null-safety; value classes",
        "test": "JUnit/Kotest",
        "pack": "Gradle version catalogs",
    },
    "swift": {
        "name": "Swift",
        "stdlib": "Swift stdlib; value semantics first",
        "owner": "ARC; weak/unowned deliberately; ~Copyable when fitting",
        "conc": "actors/TaskGroup; MainActor isolation",
        "types": "enums with associated values; Codable at edges",
        "test": "XCTest/Swift Testing",
        "pack": "SwiftPM",
    },
    "zig": {
        "name": "Zig",
        "stdlib": "std; explicit allocators everywhere",
        "owner": "allocator parameter; defer/errdefer",
        "conc": "threads with clear ownership; atomics",
        "types": "error unions; enums; no hidden alloc",
        "test": "zig test",
        "pack": "zig build + zon",
    },
    "elixir": {
        "name": "Elixir",
        "stdlib": "OTP + Elixir stdlib; :erlang when needed",
        "owner": "process ownership of state; ETS carefully",
        "conc": "supervisors; GenServer; Task.async_stream bounded",
        "types": "typespecs + Dialyzer; pattern match exhaustiveness",
        "test": "ExUnit; property tests",
        "pack": "mix + lock",
    },
    "ruby": {
        "name": "Ruby",
        "stdlib": "stdlib first; avoid gem sprawl",
        "owner": "GC tuning awareness; freeze string literals",
        "conc": "Ractors/threads carefully; prefer processes for CPU",
        "types": "rbs/sorbet at boundaries when project uses them",
        "test": "minitest/rspec",
        "pack": "bundler; Gemfile.lock",
    },
    "php": {
        "name": "PHP",
        "stdlib": "SPL + modern PHP; prefer framework pieces already in use",
        "owner": "request lifecycle; unset large vars; generators",
        "conc": "prefer async frameworks deliberately; avoid shared mutable globals",
        "types": "typed properties; strict_types=1",
        "test": "PHPUnit/Pest",
        "pack": "composer.lock",
    },
    "scala": {
        "name": "Scala",
        "stdlib": "collections carefully (views); cats/zio only if already chosen",
        "owner": "immutability default; Resource/Bracket for effects",
        "conc": "Future/IO effect systems consistently — do not mix",
        "types": "ADT exhaustiveness; Opaque types/newtype",
        "test": "ScalaTest/MUnit; ScalaCheck",
        "pack": "sbt/mill lock discipline",
    },
    "haskell": {
        "name": "Haskell",
        "stdlib": "base + well-known libs; purity at the core",
        "owner": "bracket/ResourceT; lazy space leaks vigilance",
        "conc": "STM/async; avoid forkIO without supervision",
        "types": "newtypes; GADTs when earning their keep",
        "test": "Hspec/Tasty + QuickCheck",
        "pack": "cabal/stack freeze files",
    },
    "lua": {
        "name": "Lua",
        "stdlib": "keep tables idiomatic; LuaJIT awareness when used",
        "owner": "GC; table reuse; avoid creating tables in hot loops",
        "conc": "coroutines as iterators/state machines; real threads via host",
        "types": "annotations (Emmy/LuaLS) at boundaries",
        "test": "busted/luassert",
        "pack": "luarocks sparingly; vendor critical deps",
    },
    "shell": {
        "name": "Shell/Bash",
        "stdlib": "POSIX where portable; bashisms only when shebang is bash",
        "owner": "temp files in mktemp; traps for cleanup",
        "conc": "pipelines; xargs -P carefully; avoid racey temp names",
        "types": "quote everything; [[ ]]; integer checks",
        "test": "shellcheck + bats/shunit",
        "pack": "no package sprawl; pin tool versions in CI images",
    },
    "wasm": {
        "name": "WebAssembly",
        "stdlib": "guest language stdlib + WASI carefully",
        "owner": "linear memory; explicit grow; no leaks across calls",
        "conc": "workers/threads only with atomics + shared memory design",
        "types": "interface types / wit when available; strict ABI",
        "test": "wasmtime/wasmer tests; fuzz exports",
        "pack": "wasm-tools; lock guest toolchain",
    },
    "dart": {
        "name": "Dart",
        "stdlib": "dart:core/async/collection; prefer SDK",
        "owner": "GC; dispose controllers/streams",
        "conc": "isolates for CPU; Streams with backpressure",
        "types": "null safety; sound types",
        "test": "package:test; benchmarks",
        "pack": "pubspec.lock",
    },
    "ocaml": {
        "name": "OCaml",
        "stdlib": "Stdlib + preferred modern libs (e.g. Base only if chosen)",
        "owner": "GC; avoid space leaks from laziness; use resources",
        "conc": "Domains/Eio (OCaml 5) consistently",
        "types": "ADTs; abstract types in mli",
        "test": "Alcotest/Crowbar",
        "pack": "opam/dune lock",
    },
    "fortran": {
        "name": "Fortran",
        "stdlib": "intrinsics; array syntax; OpenMP/MPI as project uses",
        "owner": "allocatable arrays; intent(in/out); avoid leaks of pointers",
        "conc": "DO CONCURRENT / OpenMP with clear data scoping",
        "types": "explicit interfaces; kind parameters",
        "test": "pFUnit or project harness",
        "pack": "fpm/CMake as repo uses",
    },
}

LEVEL_PRIORITY = {
    "foundation": 5,
    "idiom": 4,
    "hotpath": 4,
    "antipattern": 5,
}


def specialize(lang: str, pillar: str, level: str, base: dict) -> dict:
    meta = LANG_META[lang]
    title = base["title"]
    principle = base["principle"]
    do = list(base["do"])
    dont = list(base["dont"])
    measure = base["measure"]

    if lang != "universal":
        title = f"{meta['name']}: {title[0].lower()}{title[1:]}" if title else title

    # Inject language-true guidance by pillar
    if pillar == "complexity-algorithms":
        do = [f"Stdlib/algorithms: {meta['stdlib']}", *do]
    elif pillar == "memory-lifetime":
        do = [f"Ownership: {meta['owner']}", *do]
    elif pillar == "concurrency-parallelism":
        do = [f"Concurrency model: {meta['conc']}", *do]
    elif pillar == "type-safety":
        do = [f"Typing approach: {meta['types']}", *do]
    elif pillar == "testing-verification":
        do = [f"Test stack: {meta['test']}", *do]
    elif pillar == "tooling-build":
        do = [f"Packaging: {meta['pack']}", *do]
    elif pillar == "api-contracts" and lang == "sql":
        do = ["Migrations are the API: expand/contract columns", *do]
    elif pillar == "security-hardening" and lang in {"shell", "sql", "php", "python"}:
        dont = ["Interpolate untrusted input into shell/SQL/eval", *dont]
    elif pillar == "io-networking" and lang == "go":
        do = ["Propagate context.Context on every outbound call", *do]
    elif pillar == "io-networking" and lang in {"typescript", "javascript"}:
        do = ["Pass AbortSignal through fetch/streams", *do]
    elif pillar == "memory-lifetime" and lang == "rust":
        do = ["Prefer borrowing and arenas over Rc/RefCell in hot paths", *do]
    elif pillar == "memory-lifetime" and lang == "zig":
        do = ["Pass Allocator explicitly; pair every alloc with free/errdefer", *do]
    elif pillar == "concurrency-parallelism" and lang == "elixir":
        do = ["Put processes under supervisors; bound Task.async_stream", *do]
    elif pillar == "resource-efficiency" and lang == "python":
        do = ["Avoid importing heavyweight modules at startup on cold paths", *do]
    elif pillar == "data-structures" and lang == "cpp":
        do = ["Prefer std::vector / contiguous ranges for hot data", *do]
    elif pillar == "architecture-design" and lang == "haskell":
        do = ["Keep IO at the edges; pure core", *do]

    # Deduplicate while preserving order
    def uniq(xs: list[str]) -> list[str]:
        seen = set()
        out = []
        for x in xs:
            if x not in seen:
                seen.add(x)
                out.append(x)
        return out

    return {
        "title": title,
        "principle": principle,
        "do": uniq(do)[:6],
        "dont": uniq(dont)[:5],
        "measure": measure,
    }


def build_entries() -> list[dict]:
    entries: list[dict] = []
    n = 0
    for lang in LANGUAGES:
        for pillar in PILLARS:
            for level in LEVELS:
                n += 1
                base = PILLAR_KERNELS[pillar][level]
                spec = specialize(lang, pillar, level, base)
                entry = {
                    "id": f"BP-{n:04d}",
                    "title": spec["title"],
                    "pillar": pillar,
                    "language": lang,
                    "level": level,
                    "priority": LEVEL_PRIORITY[level],
                    "principle": spec["principle"],
                    "do": spec["do"],
                    "dont": spec["dont"],
                    "measure": spec["measure"],
                    "tags": [pillar, lang, level, "coding-best-practice"],
                }
                entries.append(entry)
    return entries


def write_index(entries: list[dict]) -> None:
    by_lang: dict[str, int] = {}
    by_pillar: dict[str, int] = {}
    for e in entries:
        by_lang[e["language"]] = by_lang.get(e["language"], 0) + 1
        by_pillar[e["pillar"]] = by_pillar.get(e["pillar"], 0) + 1

    lines = [
        "# Coding Practices Catalog Index",
        "",
        f"**Count:** {len(entries)} practices in `practices.jsonl`",
        "",
        "Load via skill `coding-practices-catalog`. Do not install every practice as a SKILL.md.",
        "",
        "## By language",
        "",
        "| Language | Count |",
        "|---|---:|",
    ]
    for lang in LANGUAGES:
        lines.append(f"| {lang} | {by_lang.get(lang, 0)} |")
    lines += [
        "",
        "## By pillar",
        "",
        "| Pillar | Count |",
        "|---|---:|",
    ]
    for pillar in PILLARS:
        lines.append(f"| {pillar} | {by_pillar.get(pillar, 0)} |")
    lines += [
        "",
        "## Query examples",
        "",
        "```bash",
        "# Rust concurrency practices",
        "rg '\"language\": \"rust\".*concurrency|\"pillar\": \"concurrency' packs/domains/coding/catalog/practices.jsonl",
        "",
        "# All antipatterns",
        "rg '\"level\": \"antipattern\"' packs/domains/coding/catalog/practices.jsonl",
        "",
        "# Python hotpath",
        "rg '\"language\": \"python\".*\"level\": \"hotpath\"|\"level\": \"hotpath\".*\"language\": \"python\"' packs/domains/coding/catalog/practices.jsonl",
        "```",
        "",
        "## Related",
        "",
        "- `taxonomy.yaml` — dimensions and gap map",
        "- `packs/domains/coding/ENGAGE.md` — routing hub",
        "- `packs/domains/algorithms/ENGAGE.md` — algorithm choice before micro-opts",
        "",
    ]
    INDEX.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    entries = build_entries()
    assert len(entries) == 1500, len(entries)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", encoding="utf-8") as f:
        for e in entries:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    write_index(entries)
    print(f"Wrote {len(entries)} practices -> {OUT}")
    print(f"Wrote index -> {INDEX}")


if __name__ == "__main__":
    main()
