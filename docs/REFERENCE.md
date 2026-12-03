# Repository reference

Material moved out of the README so the front page stays short. File counts live in the [skill overview](../README.md#skill-overview). This page keeps collaborators, the work-type catalog, architecture, and safety.

## Collaborators and upstreams

This harness is built with (and ships methodology for) these projects. Use their repos and sites for product install, MCP, and upstream updates. Credits belong with the upstream authors; this pack is the Cursor-oriented assembly and routing layer.

| Project | Links | What lands here |
|---|---|---|
| **[Superpowers](https://github.com/obra/superpowers)** | [obra/superpowers](https://github.com/obra/superpowers) · [Prime Radiant](https://primeradiant.com) · Jesse Vincent | Full workflow suite under `packs/domains/superpowers/`: `using-superpowers`, `brainstorming`, `writing-plans`, `executing-plans`, `test-driven-development`, `systematic-debugging`, `subagent-driven-development`, `dispatching-parallel-agents`, `verification-before-completion`, `requesting-code-review`, `receiving-code-review`, `using-git-worktrees`, `finishing-a-development-branch`, `writing-skills`, `diagnosing-superpowers` |
| **[REA](https://rea.tools)** (Reverse Engineer Anything) | [morluto/rea](https://github.com/morluto/rea) · [rea.tools](https://rea.tools) | Local RE workflows and analysis skills (`packs/harvested/skills/Reverse Engineer Anything/`) |
| **[SolidCraft](https://solidcraft.io)** | [tangency-labs/solidcraft](https://github.com/tangency-labs/solidcraft) · [solidcraft.io](https://solidcraft.io) | Parametric CAD methodology + SolidCraft / Fusion harness skills |
| **SolidWorks / Fusion harness** | Host apps + optional Fusion MCP (local) | Parallel SolidWorks Agent skill/rule trees for native SW and live Fusion builds |
| **[Fritzing](https://fritzing.org)** | [fritzing.org](https://fritzing.org) · [fritzing/fritzing-app](https://github.com/fritzing/fritzing-app) | Breadboard / electronics harness skill |
| **[Cursor](https://cursor.com)** | [cursor.com](https://cursor.com) · [docs](https://docs.cursor.com) | Primary runtime: rules, skills, agents, commands, MCP |
| **Agent Skills** | [agentskills.io](https://agentskills.io) · [Anthropic skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) | Skill format and progressive-disclosure conventions used across the pack |

**Design / UI upstreams** (skills and plugins you wire beside this pack; not vendored as app code): **[Mobbin](https://mobbin.com)**, **[Figma](https://www.figma.com)** (+ Figma MCP), **superdesign**, **[shadcn](https://ui.shadcn.com)**, plus selected frontend design skill sources listed in [`packs/domains/ui-ux/ENGAGE.md`](../packs/domains/ui-ux/ENGAGE.md).

**Also mirrored as domains:** AWS (CDK / Bedrock / well-architected), gamedev engines, coding-language optimization, robotics (Adafruit / Arduino / Pi), algorithms, computer vision (OpenCV through an in-house foundation loop), and the large specialist catalog under `claude-templates/` (LLM/IDE-agnostic; folder name is historical).

---

## Catalog by work type

Browse by the job you are doing. Rules live under `.cursor/rules/` and `packs/canonical/rules/`. Open the linked `ENGAGE.md` first when one exists. Pack file counts are in the [skill overview](../README.md#skill-overview).

### Software development (platform)

Engineering hygiene for every app repo: security, testing, git, deploy safety, docs, shared globals.

| Area | Open first |
|---|---|
| Security | `security-*` and `.cursor/rules/security/` |
| Testing | `testing-test-before-complete` |
| Deployment / git | `deployment-*`, then project connections before a push |
| Backend / API | `backend-*` |
| Database | `database-*` |
| Documentation | `documentation-*` |
| AI safety / eval | `ai-*` |
| Global quality | task completion, structure, dependencies, content style |
| Platform | [skill overview](../README.md#skill-overview) and `packs/canonical/` |

### Frontend

| Area | Open first |
|---|---|
| Frontend standards | `frontend-*` (accessibility, components, motion, state, performance) |
| Full-stack product flows | `fullstack-*` |
| UI/UX domain | [skill overview](../README.md#skill-overview) and [`packs/domains/ui-ux/ENGAGE.md`](../packs/domains/ui-ux/ENGAGE.md) |
| Project profiles (Next, React, PWA) | `project-profile-*` |

Equip profile: `frontend` or `fullstack`.

### Backend and data

| Area | Open first |
|---|---|
| API contracts / auth / validation | `backend-*` |
| Database integrity / migrations / ORM | `database-*` |
| Python / FastAPI | `python-*` |

### Cloud (AWS)

| Area | Skills | Open first |
|---|---:|---|
| AWS | [skill overview](../README.md#skill-overview) | [`packs/domains/aws/ENGAGE.md`](../packs/domains/aws/ENGAGE.md) |

IAM, compute, serverless, CDK, CloudFormation, Bedrock, observability, well-architected checks. Equip profile: `aws`.

### CAD (SolidCraft · SolidWorks · Fusion)

Largest specialty surface. Personal product apps stay private; **methodology** ships.

| Pack | Count | Rules / agents | Open first |
|---|---|---|---|
| SolidCraft | [skill overview](../README.md#skill-overview) | shared CAD rules + agents | [`packs/domains/cad/ENGAGE.md`](../packs/domains/cad/ENGAGE.md) |
| SolidWorks Agent (SW + Fusion) | [skill overview](../README.md#skill-overview) | rules under `.cursor/rules/cad/` | same |
| Both CAD trees | [skill overview](../README.md#skill-overview) | chief-engineer, mechanism, manufacturing, verification, builders, mesh reverse | Pick one track per request |

**Tracks (do not mix runners in one job):**

1. **SolidCraft** parametric solids (preferred when SolidCraft MCP / app is available).
2. **SolidWorks** native jobs via host runner when you have it locally.
3. **Fusion 360** live session via Fusion MCP when that server is on (`fusion-harness` first).

Coverage includes harness / prompt-to-parametric, assemblies, print DFM, vehicle / loft / surface, mesh reverse, theory / form / verify, and the function register (action, load, interface, motion, material, acceptance).

**Acceptance:** missing sizes stay questions. Clearance-fit pins must not overlap hole material. Measure and screenshots beat a green report alone.

### Electronics

| Niche | Skills | Path |
|---|---:|---|
| Fritzing / breadboard | [skill overview](../README.md#skill-overview) | `.cursor/skills/electronics/fritzing/` |

### Reverse engineering

| Niche | Skills | Path |
|---|---:|---|
| Reverse Engineer Anything (REA) | [skill overview](../README.md#skill-overview) | `.cursor/skills/reverse-engineering/` · upstream [morluto/rea](https://github.com/morluto/rea) |

### Coding languages and agent loop

| Area | Skills | Open first |
|---|---:|---|
| Language optimization, coding loop, speed, stdlib-first | [skill overview](../README.md#skill-overview) | [`packs/domains/coding/ENGAGE.md`](../packs/domains/coding/ENGAGE.md) |

### Robotics

| Area | Skills | Open first |
|---|---:|---|
| Adafruit, Arduino, Pi, sense-plan-act | [skill overview](../README.md#skill-overview) | [`packs/domains/robotics/ENGAGE.md`](../packs/domains/robotics/ENGAGE.md) |


The computer vision lists moved to [COMPUTER-VISION.md](COMPUTER-VISION.md).

### Algorithms

| Area | Skills | Open first |
|---|---:|---|
| Selection, pathfinding, DP, filters, concurrency, geometry | [skill overview](../README.md#skill-overview) | [`packs/domains/algorithms/ENGAGE.md`](../packs/domains/algorithms/ENGAGE.md) |

### Workflows (Superpowers)

| Area | Skills | Open first |
|---|---:|---|
| Superpowers methodology | [skill overview](../README.md#skill-overview) | [`packs/domains/superpowers/ENGAGE.md`](../packs/domains/superpowers/ENGAGE.md) · upstream [obra/superpowers](https://github.com/obra/superpowers) · [Prime Radiant](https://primeradiant.com) |

Process skills first: `using-superpowers` → `brainstorming` / `writing-plans` → `test-driven-development` or `systematic-debugging` → `verification-before-completion`. Also: subagent-driven development, parallel agents, git worktrees, code review request/receive, finishing a branch.

### Gamedev

| Area | Skills | Open first |
|---|---:|---|
| Unity, Unreal, Godot, Roblox, web games, feel, systems | [skill overview](../README.md#skill-overview) | [`packs/domains/gamedev/ENGAGE.md`](../packs/domains/gamedev/ENGAGE.md) |

Equip profile: `gamedev`. Vendor binaries omitted; skill markdown is materialized.

### Specialist catalog (`claude-templates/`)

| Area | Skills | Open first |
|---|---:|---|
| Deep specialist procedures | [skill overview](../README.md#skill-overview) | [`packs/domains/claude-templates/ENGAGE.md`](../packs/domains/claude-templates/ENGAGE.md) |

Folder name is historical. Load **one** skill after the category index. Skills are LLM- and IDE-agnostic (Cursor, Copilot/VS Code, Gemini/Antigravity, Codex, GrokBuild, and others).

---

## Equip profiles

Profiles, flags, and slash commands are in the [README Equip table](../README.md#equip). Copy-paste examples for every flag are in [EQUIP.md](EQUIP.md).

---

## Primary engine: Cursor

| Piece | Path | Role |
|---|---|---|
| Rules | `.cursor/rules/` (incl. `cad/`) | Always-on behavior |
| Skills | `.cursor/skills/<category>/.../SKILL.md` | Task playbooks |
| Agents | `.cursor/agents/` | CAD + platform specialists |
| Commands | `.cursor/commands/` (e.g. `/equip`) | Operator shortcuts |
| Routing | `.cursor/rules/auto-engage-routing.mdc` | Intent → pack |

**Auto-engage:** user intent → routing rule → domain `ENGAGE.md` → one `SKILL.md` + targeted rules → implement and verify.

### Typical first opens

| Intent | First open |
|---|---|
| CAD part / assembly / print / Fusion | `packs/domains/cad/ENGAGE.md` |
| Fritzing / breadboard | Fritzing skill under electronics |
| Binary / artifact RE | Reverse Engineer Anything (REA) |
| Plan a feature | Superpowers brainstorming → writing-plans |
| Fix a bug systematically | Superpowers systematic-debugging |
| Ship UI / landing | `packs/domains/ui-ux/ENGAGE.md` |
| AWS / CDK / IAM | `packs/domains/aws/ENGAGE.md` |
| Gameplay / engine | `packs/domains/gamedev/ENGAGE.md` |
| Language / coding loop / speed | `packs/domains/coding/ENGAGE.md` |
| Arduino / Adafruit / Pi | `packs/domains/robotics/ENGAGE.md` |
| Computer vision / foundation model | `packs/domains/computer-vision/ENGAGE.md` |
| Algorithm choice | `packs/domains/algorithms/ENGAGE.md` |
| Niche specialist procedure | `packs/domains/claude-templates/ENGAGE.md` → one skill |
| Ready to merge / deploy | `testing-test-before-complete` + `deployment-*` + `security-*` |

---

## Supported runtimes

Cursor is primary. The same pack library is wired for Claude Code, Codex, Antigravity, Gemini CLI, Devin, Hermes, Kimi, Muse, and OpenCode. See [`RUNTIMES.md`](../RUNTIMES.md).

---

## Architecture (brief)

```text
.agents/  .antigravity-plugin/  .claude/  .claude-plugin/
.codex/   .codex-plugin/        .cursor/  .devin-plugin/
.gemini/  .hermes-plugin/       .kimi-plugin/  .muse-plugin/  .opencode/
packs/                          ← source of truth
  canonical/                    ← platform skills + rules
  domains/                      ← aws, ui-ux, gamedev, coding, robotics,
                                  algorithms, computer-vision, superpowers,
                                  claude-templates, cad
  harvested/                    ← SolidCraft, SolidWorks Agent, Fritzing, REA
  runtimes/                     ← adapters + template archive
scripts/                        ← sync, equip, doctor, report, export
AGENTS.md  RUNTIMES.md  START_HERE.md
docs/*-Engineer-Report.pdf
```

After clone, specialties sync into `.cursor/skills/cad/`, `electronics/`, `reverse-engineering/`, and sibling category folders.

### What is excluded (on purpose)

- Personal app packs (AFOQT, Plane Seat, Bill Tracker, ATAK, PACAF, DevAssist, Bishop, …)
- Host-only CAD runners, private MCP allowlists, machine credentials
- Domain `vendor/` trees (skill markdown is materialized)
- Engawa / Habblaud office automation
- Secrets, `.env`, production keys

Your local SolidWorks / Fusion / SolidCraft / REA install is still required to drive those tools on your machine.

---

## Engineer report

- HTML: `GloriousAgentSkills-Engineer-Report.html`
- PDF: `GloriousAgentSkills-Engineer-Report.pdf`

```powershell
python .\scripts\build-glorious-report.py --out-dir .\docs
```

Refresh the public tree from the private harness:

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

