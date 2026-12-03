# GloriousAgentSkills by SDF-01

**Cursor-first agent harness.** Skills, rules, specialist agents, and auto-engage routing you equip into application repos.

| | |
|---|---|
| Public skills | **~3240** across platform, domains, and CAD specialties |
| CAD methodology | **720** skills · **~100** rules · chief-engineer / mechanism / manufacturing / verification agents |
| Source of truth | `packs/` |
| Live Cursor tree | `.cursor/` (run `sync-cursor-live.ps1`, do **not** `-SkipHarvested`) |
| Engineer briefing | [`docs/GloriousAgentSkills-Engineer-Report.pdf`](docs/GloriousAgentSkills-Engineer-Report.pdf) |
| License | MIT |

Open this repo (or an equipped app) in **Cursor**. The agent reads `.cursor/rules`, discovers skills, and follows routing.

---

## Easy install (npx)

From any app repo (Node 18+):

```bash
npx glorious-agent-skills equip --profile standard
npx glorious-agent-skills inspect .
npx glorious-agent-skills doctor
```

Profiles: `minimal` · `standard` · `frontend` · `fullstack` · `gamedev` · `aws` · `cad` · `computer-vision`

```bash
npx glorious-agent-skills equip . --profile gamedev --extra gdd-author,game-feel
```

The CLI is a thin installer. On first run it clones this repo into a local cache, then writes a profile into the target app’s `.cursor/`. Global install: `npm i -g glorious-agent-skills` (bins: `glorious-agent-skills`, `gas`).

Local checkout without npm:

```bash
node ./packages/glorious-cli/bin/gas.js equip "C:\path\to\your-app" --profile standard --pack .
```

---

## 60-second start (PowerShell, from this repo)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\doctor.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 `
  -RepoPath "C:\path\to\your-app" `
  -Profile standard
```

Then open the **app** in Cursor. For CAD-heavy work, stay in this package (or equip with CAD extras) so `.cursor/skills/cad/` and `.cursor/rules/cad/` are present.

Full layout: [`START_HERE.md`](START_HERE.md) · category map: [`packs/CATEGORIES.md`](packs/CATEGORIES.md) · runtimes: [`RUNTIMES.md`](RUNTIMES.md) · CLI: [`packages/glorious-cli/README.md`](packages/glorious-cli/README.md)

---

## Collaborators and upstreams

This harness is built with (and ships methodology for) these projects. Use their repos and sites for product install, MCP, and upstream updates. Credits belong with the upstream authors; this pack is the Cursor-oriented assembly and routing layer.

| Project | Links | What lands here |
|---|---|---|
| **[Superpowers](https://github.com/obra/superpowers)** | [obra/superpowers](https://github.com/obra/superpowers) · [Prime Radiant](https://primeradiant.com) · Jesse Vincent | Full workflow suite under `packs/domains/superpowers/` (15 skills): `using-superpowers`, `brainstorming`, `writing-plans`, `executing-plans`, `test-driven-development`, `systematic-debugging`, `subagent-driven-development`, `dispatching-parallel-agents`, `verification-before-completion`, `requesting-code-review`, `receiving-code-review`, `using-git-worktrees`, `finishing-a-development-branch`, `writing-skills`, `diagnosing-superpowers` |
| **[REA](https://rea.tools)** (Reverse Engineer Anything) | [morluto/rea](https://github.com/morluto/rea) · [rea.tools](https://rea.tools) | Local RE workflows and analysis skills (`packs/harvested/skills/Reverse Engineer Anything/`) |
| **[SolidCraft](https://solidcraft.io)** | [tangency-labs/solidcraft](https://github.com/tangency-labs/solidcraft) · [solidcraft.io](https://solidcraft.io) | Parametric CAD methodology + SolidCraft / Fusion harness skills |
| **SolidWorks / Fusion harness** | Host apps + optional Fusion MCP (local) | Parallel SolidWorks Agent skill/rule trees for native SW and live Fusion builds |
| **[Fritzing](https://fritzing.org)** | [fritzing.org](https://fritzing.org) · [fritzing/fritzing-app](https://github.com/fritzing/fritzing-app) | Breadboard / electronics harness skill |
| **[Cursor](https://cursor.com)** | [cursor.com](https://cursor.com) · [docs](https://docs.cursor.com) | Primary runtime: rules, skills, agents, commands, MCP |
| **Agent Skills** | [agentskills.io](https://agentskills.io) · [Anthropic skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) | Skill format and progressive-disclosure conventions used across the pack |

**Design / UI upstreams** (skills and plugins you wire beside this pack; not vendored as app code): **[Mobbin](https://mobbin.com)**, **[Figma](https://www.figma.com)** (+ Figma MCP), **superdesign**, **[shadcn](https://ui.shadcn.com)**, plus selected frontend design skill sources listed in [`packs/domains/ui-ux/ENGAGE.md`](packs/domains/ui-ux/ENGAGE.md).

**Also mirrored as domains:** AWS (CDK / Bedrock / well-architected), gamedev engines, coding-language optimization, robotics (Adafruit / Arduino / Pi), algorithms, computer vision (OpenCV through an in-house foundation loop), and the large specialist catalog under `claude-templates/` (LLM/IDE-agnostic; folder name is historical).

---

## Catalog by work type

Browse by the job you are doing. Counts are approximate public skill totals after export. Rules live under `.cursor/rules/` (and `packs/canonical/rules/`). Open the linked `ENGAGE.md` first when one exists; auto-engage routing does the same from intent.

### Software development (platform)

Engineering hygiene for every app repo: security, testing, git, deploy safety, docs, shared globals.

| Area | Skills (approx.) | Open first / live path |
|---|---:|---|
| Security | 8 | `security-*` · `.cursor/rules/security/` |
| Testing | 7 | `testing-test-before-complete` |
| Deployment / git | 9 | `deployment-*` · project-connections before push |
| Backend / API | 8 | `backend-*` |
| Database | 5 | `database-*` |
| Documentation | 6 | `documentation-*` |
| AI safety / eval | 8 | `ai-*` |
| Global quality | 5 | task completion, structure, deps, content style |
| **Platform total** | **~93** | `packs/canonical/` |

### Frontend

| Area | Skills (approx.) | Open first |
|---|---:|---|
| Frontend standards | 10 | `frontend-*` (a11y, components, motion, state, performance) |
| Full-stack product flows | 7 | `fullstack-*` |
| UI/UX domain | 40 | [`packs/domains/ui-ux/ENGAGE.md`](packs/domains/ui-ux/ENGAGE.md) |
| Project profiles (Next, React, PWA, …) | 9 | `project-profile-*` |

Equip profile: `frontend` or `fullstack`.

### Backend and data

| Area | Skills (approx.) | Open first |
|---|---:|---|
| API contracts / auth / validation | 8 | `backend-*` |
| Database integrity / migrations / ORM | 5 | `database-*` |
| Python / FastAPI | 8 | `python-*` |

### Cloud (AWS)

| Area | Skills | Open first |
|---|---:|---|
| AWS | 26 | [`packs/domains/aws/ENGAGE.md`](packs/domains/aws/ENGAGE.md) |

IAM, compute, serverless, CDK, CloudFormation, Bedrock, observability, well-architected checks. Equip profile: `aws`.

### CAD (SolidCraft · SolidWorks · Fusion)

Largest specialty surface. Personal product apps stay private; **methodology** ships.

| Pack | Skills | Rules / agents | Open first |
|---|---:|---|---|
| SolidCraft | 362 | shared CAD rules + agents | [`packs/domains/cad/ENGAGE.md`](packs/domains/cad/ENGAGE.md) |
| SolidWorks Agent (SW + Fusion) | 358 | ~100 under `.cursor/rules/cad/` | same |
| **CAD total** | **720** | chief-engineer, mechanism, manufacturing, verification, builders, mesh reverse | Pick **one** track per request |

**Tracks (do not mix runners in one job):**

1. **SolidCraft** parametric solids (preferred when SolidCraft MCP / app is available).
2. **SolidWorks** native jobs via host runner when you have it locally.
3. **Fusion 360** live session via Fusion MCP when that server is on (`fusion-harness` first).

Coverage includes harness / prompt-to-parametric, assemblies, print DFM, vehicle / loft / surface, mesh reverse, theory / form / verify, and the function register (action, load, interface, motion, material, acceptance).

**Acceptance:** missing sizes stay questions. Clearance-fit pins must not overlap hole material. Measure and screenshots beat a green report alone.

### Electronics

| Niche | Skills | Path |
|---|---:|---|
| Fritzing / breadboard | 1+ | `.cursor/skills/electronics/fritzing/` |

### Reverse engineering

| Niche | Skills | Path |
|---|---:|---|
| Reverse Engineer Anything (REA) | 5 | `.cursor/skills/reverse-engineering/` · upstream [morluto/rea](https://github.com/morluto/rea) |

### Coding languages and agent loop

| Area | Skills | Open first |
|---|---:|---|
| Language optimization, coding loop, speed, stdlib-first | 13 | [`packs/domains/coding/ENGAGE.md`](packs/domains/coding/ENGAGE.md) |

### Robotics

| Area | Skills | Open first |
|---|---:|---|
| Adafruit, Arduino, Pi, sense-plan-act | 7 | [`packs/domains/robotics/ENGAGE.md`](packs/domains/robotics/ENGAGE.md) |

### Computer vision

| Area | Skills | Open first |
|---|---:|---|
| OpenCV, YOLO and other open models, training, export, plus an in-house foundation loop | 201 | [`packs/domains/computer-vision/ENGAGE.md`](packs/domains/computer-vision/ENGAGE.md) |

GAS CV is the computer-vision category: classic OpenCV, open models, training, eval, export, and an in-house foundation loop an agent can repeat. It is for a new vision project and for a teammate who already has a model. That teammate does not port their trainer. They start from the assessment.

Install from this repo into the app repo (not into the pack):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 `
  -RepoPath "C:\path\to\your-app" -Profile computer-vision
```

```bash
npx glorious-agent-skills equip ./your-app --profile computer-vision
node packages/glorious-cli/bin/gas.js equip ./your-app --profile computer-vision --pack .
```

A subset adds names: `--extra gas-cv-error-analysis,gas-cv-calibration` or `-ExtraSkills` with the same list. The whole category and nothing else: `--all-computer-vision` or `-AllComputerVision`.

Every skill is `/gas-cv-<topic>`. The command file, the folder, and the frontmatter `name` are `gas-cv-<topic>` with no leading slash.

Where to start: a model that already exists opens `/gas-cv-assess-existing`, then `/gas-cv-improve-loop`. An in-house encoder opens `/gas-cv-foundation-flywheel`. Promotion opens `/gas-cv-responsible`. Details: [`GETTING-STARTED.md`](packs/domains/computer-vision/GETTING-STARTED.md). Index: [`ENGAGE.md`](packs/domains/computer-vision/ENGAGE.md). Findings: [`AUDIT.md`](packs/domains/computer-vision/AUDIT.md).

| Sub-pack | Skills | Key skills |
|---|---:|---|
| Applied | 24 | `/gas-cv-model-selection`, `/gas-cv-detection`, `/gas-cv-training`, `/gas-cv-metrics` |
| Improve | 12 | `/gas-cv-assess-existing`, `/gas-cv-improve-loop`, `/gas-cv-framework-map` |
| Foundation | 18 | `/gas-cv-foundation-flywheel`, `/gas-cv-fm-pretraining`, `/gas-cv-fm-release` |
| Tasks | 17 | `/gas-cv-panoptic`, `/gas-cv-tracking`, `/gas-cv-image-retrieval` |
| Data | 10 | `/gas-cv-auto-label`, `/gas-cv-dataset-qa`, `/gas-cv-data-versioning` |
| Geometry | 8 | `/gas-cv-camera-calibration`, `/gas-cv-stereo`, `/gas-cv-slam` |
| Recipes | 7 | `/gas-cv-recipe-inspection`, `/gas-cv-recipe-documents`, `/gas-cv-recipe-retail-shelf` |
| Generative | 5 | `/gas-cv-generative-aug`, `/gas-cv-controlnet`, `/gas-cv-inpainting` |
| Effects | 10 | `/gas-cv-silhouette-outline`, `/gas-cv-background-matting`, `/gas-cv-rotoscope` |
| Evals | 12 | `/gas-cv-eval-coco`, `/gas-cv-eval-imagenet`, `/gas-cv-significance` |
| Video | 3 | `/gas-cv-action-recognition`, `/gas-cv-videomae`, `/gas-cv-temporal-detection` |
| Training | 13 | `/gas-cv-detector-training`, `/gas-cv-lr-schedule`, `/gas-cv-overfit` |
| OCR | 2 | `/gas-cv-ocr-scripts`, `/gas-cv-document-layout` |
| Runtimes | 3 | `/gas-cv-tensorrt`, `/gas-cv-openvino`, `/gas-cv-qat` |
| Verticals | 10 | `/gas-cv-medical`, `/gas-cv-aerial`, `/gas-cv-driving` |
| Adapters | 7 | `/gas-cv-adapter-template`, `/gas-cv-adapter-onnx`, `/gas-cv-adapter-tensorflow` |
| Deploy | 10 | `/gas-cv-triton`, `/gas-cv-deepstream`, `/gas-cv-infer-cost` |
| Spatial | 8 | `/gas-cv-lidar`, `/gas-cv-object-pose`, `/gas-cv-depth-sensors` |
| Governance | 5 | `/gas-cv-license`, `/gas-cv-consent`, `/gas-cv-responsible` |
| Frontier | 17 | `/gas-cv-frontier-design`, `/gas-cv-siglip`, `/gas-cv-vlm-design` |

201 skills. The short catalog row above this section is the same count. The paper list is [`FRONTIER-RESEARCH.md`](packs/domains/computer-vision/FRONTIER-RESEARCH.md).

### Algorithms

| Area | Skills | Open first |
|---|---:|---|
| Selection, pathfinding, DP, filters, concurrency, geometry | 8 | [`packs/domains/algorithms/ENGAGE.md`](packs/domains/algorithms/ENGAGE.md) |

### Workflows (Superpowers)

| Area | Skills | Open first |
|---|---:|---|
| Superpowers methodology | 15 | [`packs/domains/superpowers/ENGAGE.md`](packs/domains/superpowers/ENGAGE.md) · upstream [obra/superpowers](https://github.com/obra/superpowers) · [Prime Radiant](https://primeradiant.com) |

Process skills first: `using-superpowers` → `brainstorming` / `writing-plans` → `test-driven-development` or `systematic-debugging` → `verification-before-completion`. Also: subagent-driven development, parallel agents, git worktrees, code review request/receive, finishing a branch.

### Gamedev

| Area | Skills | Open first |
|---|---:|---|
| Unity, Unreal, Godot, Roblox, web games, feel, systems | 578 | [`packs/domains/gamedev/ENGAGE.md`](packs/domains/gamedev/ENGAGE.md) |

Equip profile: `gamedev`. Vendor binaries omitted; skill markdown is materialized.

### Specialist catalog (`claude-templates/`)

| Area | Skills | Open first |
|---|---:|---|
| Deep specialist procedures | ~850 | [`packs/domains/claude-templates/ENGAGE.md`](packs/domains/claude-templates/ENGAGE.md) |

Folder name is historical. Load **one** skill after the category index. Consumed from **Cursor**.

---

## Equip profiles

| Profile | What you get | Use when |
|---|---|---|
| `minimal` | Pointer / routing only | You pick skills by hand |
| `standard` | Platform hygiene, security, git, testing | Most application repos |
| `frontend` | standard + UI/UX | Web / product UI |
| `fullstack` | frontend + API contract skills | Full-stack apps |
| `gamedev` | Game starter skills + specialist | Games |
| `aws` | AWS starter skills + specialist | Cloud / CDK / IAM / serverless |
| `computer-vision` | Platform hygiene plus vision starter skills and the foundation flywheel | OpenCV, detection, or an in-house vision encoder |

See `.cursor/commands/equip.md` (`/equip`). Prefer thin equip over copying the entire library into every app.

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

Cursor is primary. The same pack library is wired for Claude Code, Codex, Antigravity, Gemini CLI, Devin, Hermes, Kimi, Muse, and OpenCode. See [`RUNTIMES.md`](RUNTIMES.md).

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

- HTML: `docs/GloriousAgentSkills-Engineer-Report.html`
- PDF: `docs/GloriousAgentSkills-Engineer-Report.pdf`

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

---

## License

MIT. See `LICENSE`.

Upstream projects keep their own licenses (Superpowers MIT; see REA, SolidCraft, and Fritzing repos for theirs).
