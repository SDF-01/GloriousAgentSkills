# GloriousAgentSkills by SDF-01

**Primary runtime: Cursor.**  
Portable agent harness: skills, rules, specialist agents, and auto-engage routing you equip into application repos. Built and driven day-to-day in **Cursor**. Other IDEs and agent CLIs are secondary live entrypoints for the same pack library.

| | |
|---|---|
| Public skills | **~2358** (platform + domains + CAD niches + coding / robotics / algorithms + electronics / ERD / RE) |
| CAD specialty alone | **720** SolidCraft + SolidWorks / Fusion methodology skills |
| CAD rules | **~100** under `.cursor/rules/cad/` |
| CAD specialist agents | chief-engineer, mechanism, manufacturing, verification, mesh reverse, builders |
| Source of truth | `packs/` |
| Live Cursor tree | `.cursor/` (`sync-cursor-live.ps1`, **do not** `-SkipHarvested`) |
| Engineer briefing (PDF) | [`docs/GloriousAgentSkills-Engineer-Report.pdf`](docs/GloriousAgentSkills-Engineer-Report.pdf) |
| License | MIT |

---

## What this is

GloriousAgentSkills is not a SaaS product and not a Vercel app. It is the **full public harness layout**: the same folder shape as the private Agent Dev Ops control plane, minus personal app packs and machine-local runners.

You get:

- **CAD methodology at scale**: SolidCraft, SolidWorks, and Fusion harnesses; mechanism / manufacturing / verification agents; print, vehicle, loft, mesh-reverse, assembly, and verify skill trees.
- **Niche specialties**: Fritzing breadboard harness, ERD / schema diagram skills, Reverse Engineer Anything workflows.
- **Platform + product domains**: security, git, testing, deploy; AWS; UI/UX; gamedev; coding language optimization / loop / speed; robotics (Adafruit, Arduino, Pi); algorithms; Superpowers planning/TDD/debug; large specialist catalog (`claude-templates/`).
- **Rules**: always-on guardrails, including a deep `.cursor/rules/cad/` tree.
- **Auto-engage routing**: intent signals → open the matching `ENGAGE.md` or skill first, then act.
- **All IDE / CLI live roots**: `.cursor`, `.claude`, `.codex`, Antigravity, Gemini, Devin, Hermes, Kimi, Muse, OpenCode, plus `packs/runtimes/`.
- **Thin equip**: copy a profile slice into an app repo instead of dumping the entire library into every app.

Open this repo (or an equipped app) in **Cursor** and work normally. The agent reads `.cursor/rules`, discovers skills, and follows routing.

---

## CAD and specialty niches (the dense part)

This is the largest reusable specialty surface in the package. Personal product apps (AFOQT, Plane Seat, Bill Tracker, ATAK, …) stay private. The **methodology** ships.

### CAD (SolidCraft + SolidWorks + Fusion)

| Pack | Skills | Live after sync | Open first |
|---|---:|---|---|
| SolidCraft | 362 | `.cursor/skills/cad/solidcraft/` (+ `cad/fusion/` for `fusion-*`) | `packs/domains/cad/ENGAGE.md` |
| SolidWorks Agent | 358 | `.cursor/skills/cad/solidworks/` | same |
| CAD rules | ~100 | `.cursor/rules/cad/` | harness + construction / claims / capability |
| CAD agents | dozen+ | `.cursor/agents/` | `chief-engineer`, `mechanism-architect`, `manufacturing-engineer`, `verification-engineer`, `cad-builder-*`, `reverse-engineering-specialist` |

**Tracks (pick one per request; do not mix runners):**

1. **SolidCraft** parametric solids (preferred when SolidCraft MCP / app is available).
2. **SolidWorks** native jobs via host runner when you have it locally (runner binaries and host paths are not in this repo).
3. **Fusion 360** live session via Fusion MCP when that server is on (`fusion-harness` first).

**What the CAD trees cover (examples):**

- Design harness / prompt-to-parametric / catalog rows
- Assemblies: tree, skeleton, sequence, joints, check
- Print / FDM fits, inserts, living hinges (when you said printed)
- Vehicle layout, corner, wing loft / surface
- Mesh reverse: read → reconstruct → capture / deviation
- Theory, form, school/style, verify claims
- Function register: action, load, interface, motion, material, acceptance

**Acceptance mindset:** missing sizes stay questions. Clearance-fit pins must not overlap hole material. A green build report is not proof the open model matches the picture. Prefer measure / screenshot / verify skills.

### Other niches

| Niche | Skills | Live path | Use when |
|---|---:|---|---|
| Fritzing | 1+ | `.cursor/skills/electronics/fritzing/` | Breadboard / Fritzing schematic work |
| ERD MCP | 2 | synced under data / ERD category | Entity-relationship / schema diagrams |
| Reverse Engineer Anything | 5 | `.cursor/skills/reverse-engineering/` | Binary / artifact RE workflows |

After clone:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
```

Do **not** pass `-SkipHarvested`. Specialty packs live under `packs/harvested/skills/{SolidCraft,SolidWorks Agent,Fritzing,ERD MCP,Reverse Engineer Anything}` and sync into `.cursor/skills/cad/` (and sibling niche folders).

---

## Primary engine: Cursor

| Piece | Path | Role |
|---|---|---|
| Rules | `.cursor/rules/` (incl. `cad/`) | Always-on behavior |
| Skills | `.cursor/skills/<category>/.../SKILL.md` | Task playbooks |
| Agents | `.cursor/agents/` | Specialist agents (CAD + platform) |
| Commands | `.cursor/commands/` (e.g. `/equip`) | Operator shortcuts |
| Routing | `.cursor/rules/auto-engage-routing.mdc` | Intent → pack |

Equip an application repo (recommended for daily non-CAD app work):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 `
  -RepoPath "C:\path\to\your-app" `
  -Profile standard
```

For CAD-heavy work, open **this** package (or equip with extras that include CAD) so `.cursor/skills/cad/` and `.cursor/rules/cad/` are present. Profile choices: `.cursor/commands/equip.md`.

### Install profiles

| Profile | What you get | Use when |
|---|---|---|
| `minimal` | Pointer / routing only | You pick skills by hand |
| `standard` | Platform hygiene, security, git, testing | Most application repos |
| `frontend` | standard + UI/UX skills and domain rule | Web / product UI |
| `fullstack` | frontend + API contract skills | Full-stack apps |
| `gamedev` | Game starter skills + gamedev specialist | Unity / Unreal / Godot / Roblox / web games |
| `aws` | AWS starter skills + aws specialist | Cloud / CDK / IAM / serverless |

---

## Supported agent runtimes (IDEs and CLIs)

Cursor is the **primary** development engine. The same pack library is wired for these additional runtimes.

| Runtime | Live folder(s) | Notes |
|---|---|---|
| **Cursor** (primary) | `.cursor/` | Full rules + skills + agents mirror |
| Claude Code | `.claude/`, `.claude-plugin/` | Claude-native entry; packs remain shared |
| OpenAI Codex | `.codex/`, `.codex-plugin/`, `AGENTS.md` | Codex live config + this `AGENTS.md` |
| Google Antigravity | `.antigravity-plugin/`, root `skills/` | Antigravity plugin surface |
| Gemini CLI | `.gemini/` | Gemini CLI live folder |
| Devin | `.devin-plugin/` | Devin plugin entry |
| Hermes | `.hermes-plugin/` | Hermes plugin entry |
| Kimi Code | `.kimi-plugin/` | Kimi plugin entry |
| Muse | `.muse-plugin/` | Muse plugin entry |
| OpenCode | `.opencode/` | OpenCode live folder |
| Cross-runtime | `.agents/skills/`, root `skills/` | Thin junctions into `packs/` |

See `RUNTIMES.md`. Adapters under `packs/runtimes/*/adapters/` are for non-Cursor CLIs only.

> **About “Claude templates”:** that category name is a **skill catalog folder** (~850 specialized procedures). Consumed from **Cursor** via `packs/domains/claude-templates/ENGAGE.md`. Cursor remains the primary engine.

---

## Skill inventory (public)

| Category | Skills | Source | Open first |
|---|---:|---|---|
| **CAD (SolidCraft)** | **362** | `packs/harvested/skills/SolidCraft/` | `packs/domains/cad/ENGAGE.md` |
| **CAD (SolidWorks / Fusion)** | **358** | `packs/harvested/skills/SolidWorks Agent/` | same |
| Fritzing / electronics | 1+ | `packs/harvested/skills/Fritzing/` | Fritzing skill |
| ERD / schema | 2 | `packs/harvested/skills/ERD MCP/` | ERD skill |
| Reverse engineering | 5 | `packs/harvested/skills/Reverse Engineer Anything/` | RE skill |
| Platform | 93 | `packs/canonical/` | Matching platform skill or rule |
| AWS | 26 | `packs/domains/aws/` | `packs/domains/aws/ENGAGE.md` |
| Superpowers | 15 | `packs/domains/superpowers/` | `packs/domains/superpowers/ENGAGE.md` |
| UI/UX | 40 | `packs/domains/ui-ux/` | `packs/domains/ui-ux/ENGAGE.md` |
| Gamedev | 578 | `packs/domains/gamedev/` | `packs/domains/gamedev/ENGAGE.md` |
| Coding (lang + loop + speed) | 13 | `packs/domains/coding/` | `packs/domains/coding/ENGAGE.md` |
| Robotics | 7 | `packs/domains/robotics/` | `packs/domains/robotics/ENGAGE.md` |
| Algorithms | 8 | `packs/domains/algorithms/` | `packs/domains/algorithms/ENGAGE.md` |
| Claude templates (catalog) | 850 | `packs/domains/claude-templates/` | `packs/domains/claude-templates/ENGAGE.md` |

**Total: ~2358** public skills (plus CAD rules and specialist agents). Category detail: `packs/CATEGORIES.md`.

### Domain brief

- **CAD:** parametric parts, assemblies, print DFM, vehicle, loft/surface, mesh reverse, verify gates, Fusion harness. See `packs/domains/cad/ENGAGE.md`.
- **Platform:** security, secrets hygiene, testing before complete, git hygiene, deployment safety, dependency control, content style, project structure.
- **AWS:** IAM, compute, serverless, CDK, CloudFormation, Bedrock, observability, well-architected checks.
- **Superpowers:** brainstorming, writing plans, TDD, systematic debugging, subagent-driven development.
- **UI/UX:** landing and product UI, design systems, Mobbin/Figma/superdesign, accessibility and motion.
- **Gamedev:** Unity, Unreal, Godot, Roblox, Phaser/Three.js, feel, VFX, systems design (vendor binaries omitted).
- **Coding:** language optimization, agent coding loop / speed, stdlib-first, per-language tactics (`language-c` … `language-sql`). Pair with one Claude-templates `*-pro` skill when deep mastery is needed.
- **Robotics:** generalized sense-plan-act; Arduino; Adafruit / CircuitPython; Raspberry Pi; PID; sensors/buses; actuators.
- **Algorithms:** selection by constraints; sorting/searching; graph pathfinding (A*/Dijkstra/D*/RRT); DP; Kalman/EKF/UKF; concurrency scheduling; hashing/caching; numerical geometry.
- **Claude templates catalog:** large specialized catalog. Load **one** skill after the category index.

### What is excluded (on purpose)

- Harvested **personal app** packs (Repotia, AFOQT, ATAK, Plane Seat, Bill Tracker, PACAF, DevAssist, Bishop, Project AK, TOEIC, Agent Master, …)
- Host-only CAD runners (`swa.cmd`, private COM paths), private MCP URLs, and machine credentials
- Domain `vendor/` trees (large third-party dumps; skill markdown is materialized)
- Training simulators tied to personal course content
- Engawa / Habblaud office automation
- Secrets, `.env`, production keys

Reusable CAD **skills, rules, and agents** are included. Your local SolidWorks / Fusion / SolidCraft install is still required to build on your machine.

---

## Architecture (brief)

```text
.agents/  .antigravity-plugin/  .claude/  .claude-plugin/
.codex/   .codex-plugin/        .cursor/  .devin-plugin/
.gemini/  .hermes-plugin/       .kimi-plugin/  .muse-plugin/  .opencode/
packs/                          ← source of truth
  canonical/                    ← platform rules + skills
  domains/                      ← cad, aws, ui-ux, gamedev, coding, robotics, algorithms, superpowers, claude-templates
  harvested/                    ← SolidCraft, SolidWorks Agent, Fritzing, ERD, RE (specialty only)
  runtimes/                     ← adapters + Claude template archive
mcp/                            ← MCP allow/deny guidance
scripts/                        ← sync, equip, doctor, report, export
skills/                         ← Antigravity / cross-runtime skill surface
training/  reference/  plugins-mirror/
AGENTS.md  RUNTIMES.md  START_HERE.md
docs/*-Engineer-Report.pdf
```

**Auto-engage flow:** user intent → `auto-engage-routing.mdc` → domain `ENGAGE.md` → one `SKILL.md` + targeted rules → implement and verify.

---

## Typical workflows (Cursor)

| Intent | First open |
|---|---|
| CAD part / assembly / print / Fusion | `packs/domains/cad/ENGAGE.md` → one catalog skill |
| Fritzing / breadboard | Fritzing harvested skill |
| ERD / schema diagram | ERD MCP skill |
| Binary / artifact RE | Reverse Engineer Anything |
| Plan a feature | Superpowers brainstorming → writing-plans |
| Fix a bug systematically | Superpowers systematic-debugging |
| Ship UI / landing | `packs/domains/ui-ux/ENGAGE.md` |
| AWS / CDK / IAM | `packs/domains/aws/ENGAGE.md` |
| Gameplay / engine work | `packs/domains/gamedev/ENGAGE.md` |
| Language optimization / coding loop / speed | `packs/domains/coding/ENGAGE.md` |
| Arduino / Adafruit / Pi / robotics | `packs/domains/robotics/ENGAGE.md` |
| Algorithm choice / pathfinding / filters | `packs/domains/algorithms/ENGAGE.md` |
| Niche specialist procedure | `packs/domains/claude-templates/ENGAGE.md` → one category skill |
| Ready to merge / deploy | testing-test-before-complete + deployment-* + security-* |

---

## Engineer report

Black-background printable briefing:

- HTML: `docs/GloriousAgentSkills-Engineer-Report.html`
- PDF: `docs/GloriousAgentSkills-Engineer-Report.pdf`

Regenerate after inventory changes:

```powershell
python .\scripts\build-glorious-report.py --out-dir .\docs
```

Or refresh the whole public export from the private harness:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\export-glorious-agent-skills.ps1 -Force
```

---

## Safety defaults

- No secrets, `.env`, or production keys in git.
- No production deploy, force-push, or destructive data ops without explicit human approval.
- Prefer thin equip profiles over copying the entire library into every app.
- Run applicable lint / typecheck / test / build before calling work done.
- For CAD: measure and screenshots beat report-only claims.

---

## License

MIT. See `LICENSE`.
