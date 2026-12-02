```text
  ██████████████          ██████████          ██████████████
████                    ████      ████      ████
████      ██████      ████          ████      ████████████
████        ████      ██████████████████                ████
████        ████      ████          ████    ████        ████
  ██████████████      ████          ████      ████████████
```

## Welcome

Welcome to Glorious Agent Skills (GAS). This is a Cursor-first harness of skills, rules, and specialist agents that you equip into an application repo, so the agent in that repo follows the same workflows.

New here: start with the [quick start](#easy-install-npx) or the [60-second PowerShell install](#60-second-start-powershell-from-this-repo). Installing into another repo is the [/equip reference](#equip). The vision category, all 201 `/gas-cv-` skills, is [Computer Vision](#computer-vision).

<!-- SKILL_INDEX_TABLE_START -->
## Skill overview

3438 `SKILL.md` files under `packs/`. Each row is one pack. The full list for every row is in [`docs/SKILLS.md`](docs/SKILLS.md).

| Pack | Skills | What it covers | Folder | Equip |
|---|---:|---|---|---|
| Platform | 93 | Shared engineering standards for security, git, testing, and deployment. | [`packs/canonical`](packs/canonical). [list](docs/SKILLS.md#platform) | `standard`, and every profile except `minimal`, copies eight of these. The rest are `--extra`. |
| AWS | 26 | CDK, IAM, compute, serverless, and Bedrock. | [`packs/domains/aws`](packs/domains/aws/ENGAGE.md). [list](docs/SKILLS.md#aws) | `aws` |
| Superpowers | 15 | Planning, test-driven development, and debugging workflows. | [`packs/domains/superpowers`](packs/domains/superpowers/ENGAGE.md). [list](docs/SKILLS.md#superpowers) | No profile. `/equip-inspect` may suggest extras. |
| UI/UX | 39 | Interface design, accessibility, and responsive layout. | [`packs/domains/ui-ux`](packs/domains/ui-ux/ENGAGE.md). [list](docs/SKILLS.md#ui-ux) | `frontend` and `fullstack` |
| Gamedev | 576 | Unity, Unreal, Godot, Roblox, and web game skills. | [`packs/domains/gamedev`](packs/domains/gamedev/ENGAGE.md). [list](docs/SKILLS.md#gamedev) | `gamedev` |
| Coding | 14 | Language choice, coding-loop speed, and stdlib-first habits. | [`packs/domains/coding`](packs/domains/coding/ENGAGE.md). [list](docs/SKILLS.md#coding) | No profile. Install a named skill with `--extra`. |
| Robotics | 7 | Adafruit, Arduino, Raspberry Pi, and general robot loops. | [`packs/domains/robotics`](packs/domains/robotics/ENGAGE.md). [list](docs/SKILLS.md#robotics) | No profile. Install a named skill with `--extra`. |
| Algorithms | 8 | Algorithm selection, pathfinding, dynamic programming, and estimation. | [`packs/domains/algorithms`](packs/domains/algorithms/ENGAGE.md). [list](docs/SKILLS.md#algorithms) | No profile. Install a named skill with `--extra`. |
| Computer vision | 201 | OpenCV, training, deployment, and frontier vision-model design. | [`packs/domains/computer-vision`](packs/domains/computer-vision/ENGAGE.md). [in this README](#computer-vision) and [full list](docs/SKILLS.md#computer-vision) | `computer-vision`, or `-AllComputerVision` / `--all-computer-vision` for every skill. |
| Claude templates | 860 | Specialist catalog used from Cursor. The folder name is historical. | [`packs/domains/claude-templates`](packs/domains/claude-templates/ENGAGE.md). [list](docs/SKILLS.md#claude-templates) | No profile. Install a named skill with `--extra`. |
| CAD router | 0 | Router for SolidCraft, SolidWorks, and Fusion. The skill files are the specialty rows below. | [`packs/domains/cad`](packs/domains/cad/ENGAGE.md). [list](docs/SKILLS.md#cad) | `cad` writes a bridge rule and does not copy the specialty trees. |
| SolidCraft | 362 | SolidCraft parametric CAD methodology. | [`packs/harvested/skills/SolidCraft`](packs/harvested/skills/SolidCraft). [list](docs/SKILLS.md#solidcraft) | Not copied by `/equip`. Open from the pack after sync. |
| SolidWorks Agent | 358 | SolidWorks Agent methodology. Most names also exist in the SolidCraft tree. | [`packs/harvested/skills/SolidWorks Agent`](packs/harvested/skills/SolidWorks Agent). [list](docs/SKILLS.md#solidworks) | Not copied by `/equip`. Open from the pack after sync. |
| Fritzing | 1 | Breadboard and electronics schematic harness. | [`packs/harvested/skills/Fritzing`](packs/harvested/skills/Fritzing). [list](docs/SKILLS.md#fritzing) | No profile. Install a named skill with `--extra`. |
| Reverse Engineer Anything | 5 | Local reverse-engineering workflows. | [`packs/harvested/skills/Reverse Engineer Anything`](packs/harvested/skills/Reverse Engineer Anything). [list](docs/SKILLS.md#rea) | No profile. Install a named skill with `--extra`. |
| Runtime archive | 873 | Claude template archive for non-Cursor adapters. Most names also exist under Claude templates. | [`packs/runtimes`](packs/runtimes). [list](docs/SKILLS.md#runtimes) | Not installed by `/equip`. |
| **Total** | **3438** | Every `SKILL.md` under `packs/` | | |

The SolidWorks Agent count repeats names that also sit in SolidCraft. The runtime archive repeats names that also sit in Claude templates. Those are separate files, so they are both in the total.

## Repo layout

Source of truth is `packs/`. The live Cursor tree is `.cursor/` (generate it with `scripts/sync-cursor-live.ps1`, and do not pass `-SkipHarvested`). Engineer briefing: [`docs/GloriousAgentSkills-Engineer-Report.pdf`](docs/GloriousAgentSkills-Engineer-Report.pdf). License: MIT.

Open this repo, or an equipped app, in Cursor. The agent reads `.cursor/rules`, discovers skills, and follows routing.

<!-- SKILL_INDEX_TABLE_END -->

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

## Equip

`/equip` thin-installs a profile into an app repo. It does not copy the whole library. The slash command is [`.cursor/commands/equip.md`](.cursor/commands/equip.md): it runs `scripts/install-into-repo.ps1`. Omit `-RepoPath` and the script uses the current directory. It refuses to install into the harness repo itself.

`/equip-inspect` is the other slash command ([`.cursor/commands/equip-inspect.md`](.cursor/commands/equip-inspect.md)). It inspects the workspace, proposes a profile and extras, waits for confirmation, then runs the same script. The skill caps extras at about 8 names.

The Node CLI is the same installer for the public pack: `npx glorious-agent-skills` or `node packages/glorious-cli/bin/gas.js`. A bare path is `equip` for that path. `sync` is an alias of `sync-pack`.

### Profiles

`minimal` writes only the pointer rule. Every other profile also copies eight platform skills, and on a non-minimal profile the canonical or harvested always-apply rules named `task-completion-checklist`, `no-destructive-commands`, `sensitive-data-handling`, `project-structure-awareness`, and `git-hygiene`.

| Profile | Also installs |
|---|---|
| `minimal` | Pointer rule only. No platform skills and no always-apply rule pack. |
| `standard` | The eight platform skills. |
| `frontend` | Standard skills, plus `ui-ux-pro-max`, `ui-design`, `ui-component-design`, `frontend-accessibility-standard`, `frontend-responsive-design-standard`, the UI/UX domain rule, and `ui-ux-specialist`. |
| `fullstack` | Frontend set, plus `backend-api-contract-standard`, `backend-error-handling-standard`, `fullstack-environment-config-standard`. |
| `gamedev` | Standard skills, plus `godot-gdscript`, `godot-2d-movement`, `unity-csharp-scripting`, `game-feel`, `create-game-assets`, `phaser-core`, the gamedev rule, and `gamedev-specialist`. |
| `aws` | Standard skills, plus `aws-auth`, `aws-iam`, `aws-compute`, `aws-serverless`, `aws-security`, `signing-in-to-aws`, the AWS rule, and `aws-specialist`. |
| `cad` | Standard skills, a short `cad-domain.mdc` bridge (it does not copy the CAD trees), and `chief-engineer` when that harvested agent file exists. Not in `install-into-repo-public.ps1`. |
| `computer-vision` | Standard skills, plus `gas-cv-assess-existing`, `gas-cv-improve-loop`, `gas-cv-framework-map`, `gas-cv-metrics`, `gas-cv-model-selection`, `gas-cv-foundation-flywheel`, `gas-cv-fm-router`, the computer-vision rule, `computer-vision-specialist`, and `GETTING-STARTED.md`. Each `gas-cv-*` skill also copies its `.cursor/commands` file and any `.py` next to the skill. |

The eight platform skills are `global-task-completion-checklist`, `global-project-structure-awareness`, `global-no-duplicate-implementations`, `security-sensitive-data-handling`, `security-no-destructive-commands`, `testing-test-before-complete`, `deployment-git-hygiene`, and `deployment-project-connections-required`.

### PowerShell: `scripts/install-into-repo.ps1`

Declared parameters: `-RepoPath`, `-Profile` (default `standard`), `-ExtraSkills`, `-Force`, `-AllComputerVision`. `[CmdletBinding()]` also exposes the usual PowerShell common parameters (`-Verbose`, `-Debug`, `-ErrorAction`, and the rest). There is no `-WhatIf`. The pointer file is `.cursor/rules/from-agent-dev-ops.mdc`. Non-minimal profiles copy the five rule names from `packs/harvested/rules/_user-global` when that folder exists. This script does not copy `auto-engage-routing.mdc`.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile standard
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile minimal
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile frontend
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile fullstack
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile gamedev
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile aws
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile cad
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile computer-vision
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile computer-vision -ExtraSkills "gas-cv-error-analysis,gas-cv-calibration"
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile minimal -AllComputerVision
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile frontend -Force
```

`-ExtraSkills` is a comma-separated list. The script searches canonical skills, UI, gamedev, AWS, superpowers, the computer-vision tree, Claude-template skills, and `.cursor/skills`. `-AllComputerVision` runs after the profile switch and copies every `SKILL.md` under `packs/domains/computer-vision`, plus `GETTING-STARTED.md`. It does not remove the profile's other files, and it does not check that `-Profile` is `computer-vision`. `-Force` overwrites files that already exist. Without it, existing targets are skipped.

### PowerShell: `scripts/install-into-repo-public.ps1`

Same parameters, except `-Profile` has no `cad` value. The pointer file is `.cursor/rules/from-glorious-agent-skills.mdc`. Non-minimal profiles copy the five rule names from `packs/canonical/rules`, and copy `.cursor/rules/auto-engage-routing.mdc` when that file exists. Extra-skill search does not include `.cursor/skills`.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo-public.ps1 -RepoPath "C:\path\to\your-app" -Profile computer-vision -AllComputerVision -Force
```

### Node CLI

Commands: `equip` (default path is the current directory), `inspect`, `doctor`, `sync-pack` (`sync` is the same command), `help`.

| Flag | Accepted forms | What it does |
|---|---|---|
| `--profile` | `--profile <name>`, `--profile=<name>` | One of `minimal`, `standard`, `frontend`, `fullstack`, `gamedev`, `aws`, `cad`, `computer-vision`. Default `standard`. |
| `--extra` | `--extra`, `--extras`, `--extra-skills`, `--extra=<list>` | Comma-separated skill folder names, same role as `-ExtraSkills`. |
| `--all-computer-vision` | flag | Copies every computer-vision skill after the profile. Not limited to `--profile computer-vision` in code. |
| `--force` | flag | Overwrite existing files. |
| `--pack` | `--pack <path>`, `--pack=<path>` | Local pack root instead of the cache. |
| `--repo` | `--repo <url>`, `--repo=<url>` | Git remote for the pack cache. |
| `--ref` | `--ref <name>`, `--ref=<name>` | Branch or tag for the pack cache. |
| `--update-pack` | flag | Refresh the cached pack before equip. `sync-pack` always updates. |
| `-h`, `--help` | flag | Print help and exit. |

Environment variables read by the resolver: `GLORIOUS_PACK_ROOT`, `GLORIOUS_PACK_REPO`, `GLORIOUS_PACK_REF`, `GLORIOUS_CACHE_DIR`.

`inspect` prints signals, a suggested profile, suggested extras, and a copy-paste `equip` line. Profile order in `recommendProfile`: `cad`, then gamedev, then `aws`, then `computer-vision`, then `fullstack` when both frontend and backend signals exist, then `frontend`, otherwise `standard`. Extras it may suggest: `gdd-author` and `game-feel` for gamedev, `frontend-motion-standards` when a frontend signal exists, `aws-well-architected-review` when an AWS signal exists.

```bash
npx glorious-agent-skills equip
npx glorious-agent-skills equip ./your-app --profile frontend
npx glorious-agent-skills equip . --profile gamedev --extra gdd-author,game-feel
npx glorious-agent-skills equip ./your-app --profile=computer-vision --extra=gas-cv-error-analysis,gas-cv-calibration --all-computer-vision --force --pack .
npx glorious-agent-skills equip ./your-app --repo https://github.com/SDF-01/GloriousAgentSkills.git --ref main --update-pack
npx glorious-agent-skills inspect .
npx glorious-agent-skills doctor
npx glorious-agent-skills sync-pack
npx glorious-agent-skills help
node packages/glorious-cli/bin/gas.js equip ./your-app --profile computer-vision --pack .
```

A `gas-cv-*` install copies `.cursor/commands/<skill>.md` and text files beside the skill (`.md`, `.mdc`, `.json`, `.yml`, `.yaml`, `.txt`, `.py`).

### Other slash commands

| Command | File |
|---|---|
| `/equip` | [`.cursor/commands/equip.md`](.cursor/commands/equip.md) |
| `/equip-inspect` | [`.cursor/commands/equip-inspect.md`](.cursor/commands/equip-inspect.md) |
| `/gas-cv-<topic>` | [`.cursor/commands/`](.cursor/commands/) (201 files, one per skill in the lists above) |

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

**Also mirrored as domains:** AWS (CDK / Bedrock / well-architected), gamedev engines, coding-language optimization, robotics (Adafruit / Arduino / Pi), algorithms, computer vision (OpenCV through an in-house foundation loop), and the large specialist catalog under `claude-templates/` (consumed from Cursor; name is historical).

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

GAS CV is the computer-vision category: classic OpenCV, open models, training, eval, export, an in-house foundation loop, and a frontier design pack. It is for a new vision project and for a teammate who already has a model. That teammate does not port their trainer. They start from the assessment.

| Doc | What it is |
|---|---|
| [`ENGAGE.md`](packs/domains/computer-vision/ENGAGE.md) | Which skill to open |
| [`GETTING-STARTED.md`](packs/domains/computer-vision/GETTING-STARTED.md) | Install into a repo that already has a model |
| [`AUDIT.md`](packs/domains/computer-vision/AUDIT.md) | Pack audit and what was fixed |
| [`FRONTIER-RESEARCH.md`](packs/domains/computer-vision/FRONTIER-RESEARCH.md) | Verified papers for a frontier vision model |
| [`validate_pack.py`](packs/domains/computer-vision/validate_pack.py) | Fails if a skill name, command, link, or router row drifts |
| [`silhouette_outline.py`](packs/domains/computer-vision/effects/skills/gas-cv-silhouette-outline/silhouette_outline.py) | Reference script for `/gas-cv-silhouette-outline` |
| [`adapters/ENGAGE.md`](packs/domains/computer-vision/adapters/ENGAGE.md) | TensorFlow, JAX, ONNX, OpenMMLab, Paddle, NVIDIA, and the predict template |

Install from this repo into the app repo (not into the pack):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 `
  -RepoPath "C:\path\to\your-app" -Profile computer-vision
```

```bash
npx glorious-agent-skills equip ./your-app --profile computer-vision
node packages/glorious-cli/bin/gas.js equip ./your-app --profile computer-vision --pack .
```

A subset adds names: `--extra gas-cv-error-analysis,gas-cv-calibration` or `-ExtraSkills` with the same list. Every computer-vision skill: `--all-computer-vision` or `-AllComputerVision`. Full flag list: [Equip](#equip).

Every skill is `/gas-cv-<topic>`. The command file, the folder, and the frontmatter `name` are `gas-cv-<topic>` with no leading slash. `201 skills`.

Where to start: a model that already exists opens `/gas-cv-assess-existing`, then `/gas-cv-improve-loop`. An in-house encoder opens `/gas-cv-foundation-flywheel`. A frontier design opens `/gas-cv-frontier-design`. Promotion opens `/gas-cv-responsible`.

<details>
<summary>Applied (24)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-augmentation` | Use when augmenting images for vision training with Albumentations, including bounding boxes, masks, and keypoints, or when choosing Kornia instead. |
| `/gas-cv-classification` | Use when training or running image classification with timm or torchvision, including pretrained backbones and a replaced classification head. |
| `/gas-cv-dataset-formats` | Use when reading or converting COCO, YOLO, or Pascal VOC annotations, writing an Ultralytics data YAML, or checking that boxes survived a format change. |
| `/gas-cv-depth-pointcloud` | Use when estimating monocular depth with Depth Anything or working with point clouds in Open3D. |
| `/gas-cv-detection` | Use when detecting objects with bounding boxes using Ultralytics YOLO, Detectron2, MMDetection, or Grounding DINO. |
| `/gas-cv-edge-deploy` | Use when deploying a vision model to a Raspberry Pi or NVIDIA Jetson, including camera input, ONNX or TensorRT, and install constraints. |
| `/gas-cv-export-runtimes` | Use when exporting a vision model to ONNX, TensorRT, OpenVINO, CoreML, or TFLite, or when quantizing a vision model for inference. |
| `/gas-cv-faces` | Use when detecting faces or matching face embeddings against an enrolled gallery the operator is allowed to process. Use for MediaPipe face tasks and InsightFace. Not for covert identification. |
| `/gas-cv-foundation-flywheel` | Use when running one iteration of an in-house vision foundation platform, from the question and data version through train, gates, shadow deploy, and the next collection pass. |
| `/gas-cv-io-preprocess` | Use when reading or writing images and video, converting BGR and RGB, resizing, normalizing, or preprocessing tensors with OpenCV, Pillow, torchvision, or Kornia. |
| `/gas-cv-labeling` | Use when collecting or labeling images for computer vision with CVAT, Label Studio, Roboflow, or a class and box schema. |
| `/gas-cv-metrics` | Use when evaluating computer vision models with IoU, mAP, precision, recall, mIoU, or classification top-1, including Ultralytics val output. |
| `/gas-cv-model-selection` | Use when choosing a computer vision library or open model for a task, including OpenCV, Ultralytics YOLO, Detectron2, MMDetection, SAM, CLIP, DINOv2, timm, torchvision, MediaPipe, OCR, depth, or an export runtime. |
| `/gas-cv-model-serving` | Use when serving a vision model behind an HTTP API or NVIDIA Triton, including startup loading, limits, and health checks. |
| `/gas-cv-ocr` | Use when reading text in images with PaddleOCR, EasyOCR, or Tesseract, including scene text and document OCR. |
| `/gas-cv-opencv` | Use when doing classic computer vision with OpenCV: filtering, edges, contours, features, camera calibration, geometry, or simple tracking without a trained detector. |
| `/gas-cv-performance` | Use when a computer vision pipeline is too slow or uses too much memory, after a measured baseline, including preprocessing, batching, and GPU sync. |
| `/gas-cv-pose` | Use when estimating body, hand, or other keypoints with Ultralytics YOLO pose or MediaPipe Tasks pose and hand landmarkers. |
| `/gas-cv-realtime-camera` | Use when capturing a webcam, RTSP, or other live video stream for vision inference, including frame drops, threading, GStreamer, and latency. |
| `/gas-cv-segmentation` | Use when predicting or training semantic or instance segmentation masks, including Ultralytics segment models and Segment Anything (SAM and SAM 2). |
| `/gas-cv-system-architecture` | Use when scaffolding a computer vision project, splitting data, train, inference, and serving, or deciding how a vision pipeline is structured. |
| `/gas-cv-tracking` | Use when assigning persistent ids to detected objects across video frames with supervision and ByteTrack. |
| `/gas-cv-training` | Use when training or fine-tuning a computer vision model, including transfer learning, hyperparameters, frozen backbones, and experiment tracking. |
| `/gas-cv-vision-language` | Use when embedding images with CLIP, OpenCLIP, or DINOv2, or when running a vision-language model for captioning, visual question answering, or open-vocabulary description. |

</details>

<details>
<summary>Improve (12)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-ablations` | Use when running ablations on an existing vision training setup so each comparison changes one factor and reports a delta. |
| `/gas-cv-assess-existing` | Use when auditing an existing computer vision model, codebase, and data pipeline to produce a prioritized improvement plan mapped to specific skills. |
| `/gas-cv-bottleneck-diagnosis` | Use when deciding whether an existing vision model is limited by data, labels, or capacity before paying for a long training run. |
| `/gas-cv-calibration` | Use when an existing vision model's scores do not match its accuracy, or when a decision threshold must be set from a calibration split. |
| `/gas-cv-error-analysis` | Use when breaking down an existing vision model's errors by class, object size, or slice before changing the architecture. |
| `/gas-cv-failure-mining` | Use when clustering or grouping an existing model's mistakes so the team can name failure modes and label the next batch. |
| `/gas-cv-framework-map` | Use when applying a computer vision skill to an existing PyTorch, TensorFlow, JAX, ONNX, OpenMMLab, Paddle, TAO, Ultralytics, or custom loop without porting the project. |
| `/gas-cv-improve-loop` | Use when iterating on an existing vision model: measure, hypothesize, run one experiment, evaluate, ship, and monitor. Hands encoder work to the foundation flywheel. |
| `/gas-cv-label-noise` | Use when finding and cleaning wrong or missing labels in an existing vision dataset without deleting labels blindly. |
| `/gas-cv-latency-accuracy` | Use when choosing an accuracy versus latency tradeoff for an existing vision model, including image size, model scale, tiles, and quantization. |
| `/gas-cv-reproducibility` | Use when making an existing vision training or eval run rerunnable: pins, seeds, commands, data versions, and checkpoints. |
| `/gas-cv-robustness` | Use when testing an existing vision model under blur, brightness, compression, resolution, or camera change before calling it ready to deploy. |

</details>

<details>
<summary>Foundation (18)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-fm-adaptation` | Use when adapting an in-house vision encoder with a linear probe, a task head, LoRA, or distillation into a smaller deployable model. |
| `/gas-cv-fm-architecture` | Use when designing an in-house vision foundation model family, the training repo layout, or a compute and cost plan for pretraining. |
| `/gas-cv-fm-checkpoint` | Use when changing a checkpoint's shape, stripping a head, or interpolating positional embeddings so a run can resume. |
| `/gas-cv-fm-continual` | Use when updating a vision model on new data without wiping accuracy on the old distribution. |
| `/gas-cv-fm-continuous-training` | Use when closing the loop on an in-house vision model with production failures, active learning, a model registry, shadow or A/B deploy, and drift checks. |
| `/gas-cv-fm-data-curation` | Use when deduplicating, quality-filtering, removing NSFW or PII, captioning, or setting the data mixture for vision pretraining. |
| `/gas-cv-fm-data-shards` | Use when sharding a vision pretraining set as WebDataset tars, pinning a data version, or checking that train and val shards do not share a source. |
| `/gas-cv-fm-data-sourcing` | Use when licensing, selecting, or ingesting images and video for an in-house vision pretraining set. |
| `/gas-cv-fm-distributed-train` | Use when launching multi-GPU or multi-node vision pretraining with PyTorch DDP, FSDP2, or DeepSpeed, including mixed precision, checkpoints, Slurm, and failure recovery. |
| `/gas-cv-fm-embeddings-platform` | Use when serving an in-house vision encoder as an embeddings platform, including an embeddings API, batch inference, and export of the encoder. |
| `/gas-cv-fm-evaluation` | Use when scoring an in-house vision encoder on standard benchmarks or an internal suite, setting regression gates, or writing a model card. |
| `/gas-cv-fm-merge` | Use when averaging or merging two fine-tuned vision checkpoints that share an architecture. |
| `/gas-cv-fm-patch` | Use when choosing the patch size and positional embedding for an in-house vision transformer. |
| `/gas-cv-fm-pretraining` | Use when choosing or running self-supervised or image-text pretraining for an in-house ViT, including MAE, DINO-style, and CLIP-style objectives. |
| `/gas-cv-fm-release` | Use when publishing an in-house vision checkpoint, including the files a stranger needs to load it. |
| `/gas-cv-fm-router` | Use when deciding which in-house vision foundation skill to open, including data, pretraining, patch size, stability, distributed training, adaptation, eval gates, release, or the embeddings platform. |
| `/gas-cv-fm-scaling` | Use when running a small scaling comparison of model size, data, or compute for an in-house vision encoder. |
| `/gas-cv-fm-stability` | Use when an in-house ViT pretraining loss spikes, goes NaN, or diverges across seeds. |

</details>

<details>
<summary>Tasks (17)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-anomaly-detection` | Use when an existing line or scene should flag defects from mostly normal images, without treating a one-class detector as a finished anomaly model. |
| `/gas-cv-change-detection` | Use when comparing two aligned images of the same place, such as two dates or two inspections, to mark what changed. |
| `/gas-cv-class-imbalance` | Use when an existing classifier or detector has a rare class that headline accuracy or mAP is hiding. |
| `/gas-cv-counting` | Use when the product metric is a count of objects, not detection mAP, including double-counting from tiles or tracks. |
| `/gas-cv-domain-shift` | Use when an existing vision model was trained on one camera, site, or lighting setup and must run on another. |
| `/gas-cv-few-shot` | Use when only a handful of labeled examples exist per class and the protocol is support versus query. |
| `/gas-cv-fine-grained` | Use when classes differ by a small part, such as species, SKU variants, or defect subtypes. |
| `/gas-cv-image-retrieval` | Use when searching a gallery of images by embedding similarity and reporting recall at K. |
| `/gas-cv-keypoint-training` | Use when training a keypoint model, as opposed to running a pretrained pose estimator. |
| `/gas-cv-lane-detection` | Use when marking lane lines in a forward-facing road image. This does not produce a driving command. |
| `/gas-cv-multi-label` | Use when one image can have several labels at once, so softmax and top-1 are the wrong head. |
| `/gas-cv-multicamera-tracking` | Use when associating tracks of the same object across calibrated cameras. |
| `/gas-cv-panoptic` | Use when one model must label both thing instances and stuff regions, and the score is panoptic quality. |
| `/gas-cv-referring-seg` | Use when a text phrase should select one object and return its mask. |
| `/gas-cv-reid` | Use when matching appearance embeddings across cameras for products or vehicles, or for people only under the same limits as face recognition. |
| `/gas-cv-small-objects` | Use when an existing detector misses small objects and you need tiling, image size, or a size-sliced metric before changing the backbone. |
| `/gas-cv-video-data` | Use when an existing video or multi-frame dataset may leak across train and val, or when sampling frames for a vision model. |

</details>

<details>
<summary>Data (10)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-auto-label` | Use when a teacher model proposes boxes, masks, or classes that a person still has to accept. |
| `/gas-cv-data-contract` | Use when a vision dataset needs a versioned schema for each record before training or export. |
| `/gas-cv-data-versioning` | Use when pinning a vision dataset with DVC or LakeFS so a training run can name the exact files. |
| `/gas-cv-dataset-card` | Use when writing a dataset card for a vision set. A model card is a different document. |
| `/gas-cv-dataset-qa` | Use when reviewing a vision dataset in FiftyOne or a similar viewer before you train. |
| `/gas-cv-label-ontology` | Use when defining, versioning, or changing the class list and what each class includes. |
| `/gas-cv-labeler-qa` | Use when measuring whether two labelers agree, before you add more labels. |
| `/gas-cv-long-tail` | Use when mining an unlabeled pool for rare classes before you change the loss. |
| `/gas-cv-privacy-redaction` | Use when blurring or removing faces, plates, or contact text before a vision dataset is stored or shared. |
| `/gas-cv-sim-data` | Use when generating labeled training images in Isaac Sim, Unity Perception, or BlenderProc. |

</details>

<details>
<summary>Geometry (8)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-camera-calibration` | Use when estimating camera intrinsics and distortion from a checkerboard or ChArUco board, beyond a single OpenCV call. |
| `/gas-cv-multicamera-sync` | Use when calibrating extrinsics between two or more cameras, or aligning their frames in time. |
| `/gas-cv-multiview` | Use when reconstructing a sparse point cloud or camera poses from an unordered image set with COLMAP. |
| `/gas-cv-nerf-gaussian` | Use when reconstructing a scene as NeRF or 3D Gaussian splatting from posed images. |
| `/gas-cv-pnp-pose` | Use when estimating the pose of a known 3D object or board from one calibrated image with solvePnP. |
| `/gas-cv-slam` | Use when building or running a visual SLAM system with a map and loop closure, not frame-to-frame odometry alone. |
| `/gas-cv-stereo` | Use when computing disparity or depth from a calibrated stereo pair with OpenCV, not from a single image. |
| `/gas-cv-visual-odometry` | Use when estimating frame-to-frame camera motion from tracked image points, before a full SLAM system. |

</details>

<details>
<summary>Recipes (7)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-recipe-agriculture` | Use when detecting fruit, plants, weeds, or disease spots in field or greenhouse images. |
| `/gas-cv-recipe-documents` | Use when turning photos of pages or forms into text with a geometric unwarp and then OCR. |
| `/gas-cv-recipe-inspection` | Use when building or improving an industrial visual inspection setup with a controlled camera, a normal set, and a small defect set. |
| `/gas-cv-recipe-retail-shelf` | Use when detecting products or gaps on a store shelf from a camera facing the shelf. |
| `/gas-cv-recipe-site-camera` | Use when placing an authorized site camera for intrusion or occupancy alerts, with privacy limits and no covert identification. |
| `/gas-cv-recipe-sports` | Use when tracking players or the ball in sports video for analytics the rights holder allows. |
| `/gas-cv-recipe-traffic` | Use when reading license plates or counting vehicles on a camera the operator is allowed to run. |

</details>

<details>
<summary>Generative (5)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-controlnet` | Use when conditioning a diffusion model on a control image such as edges, depth, or a pose map. |
| `/gas-cv-diffusion-finetune` | Use when fine-tuning a diffusion model to synthesize training images for a vision dataset you have rights to. |
| `/gas-cv-generative-aug` | Use when adding synthetic or generated images to an existing vision training set, and keeping them out of validation. |
| `/gas-cv-inpainting` | Use when filling a masked region of an image with a diffusion inpainter. |
| `/gas-cv-super-resolution` | Use when upscaling or restoring images before a vision model, and checking that the downstream metric actually moves. |

</details>

<details>
<summary>Effects (10)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-ar-overlay` | Use when drawing a 3D graphic on a calibrated camera view of a known object or board. |
| `/gas-cv-background-matting` | Use when replacing or removing the background behind a person or object with an alpha matte. |
| `/gas-cv-compositing` | Use when stacking several visual layers, including an alpha matte, into one frame on a schedule. |
| `/gas-cv-motion-trails` | Use when drawing a fading trail behind a tracked object, not a static outline. |
| `/gas-cv-object-highlight` | Use when filling a detected instance with a translucent color, optionally plus its contour, to point at it. |
| `/gas-cv-pose-effect` | Use when a visual effect is driven by body or hand keypoints. |
| `/gas-cv-rotoscope` | Use when cutting a mask by hand or by correction over time, not only drawing an automatic outline. |
| `/gas-cv-silhouette-outline` | Use when drawing a real-time or offline outline just outside the exact silhouette of a moving person or object, from a per-frame mask, without identifying who they are. |
| `/gas-cv-stabilize` | Use when reducing camera shake in a video without changing the scene. |
| `/gas-cv-style-transfer` | Use when restyling an image or video frame. The result is not a photograph of a real event. |

</details>

<details>
<summary>Evals (12)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-eval-ade20k` | Use when reporting semantic segmentation mIoU on ADE20K. |
| `/gas-cv-eval-cityscapes` | Use when reporting Cityscapes semantic segmentation on the 19 evaluation classes. |
| `/gas-cv-eval-coco` | Use when scoring detection or instance segmentation on COCO with pycocotools or an equivalent COCO eval. |
| `/gas-cv-eval-dashboard` | Use when presenting per-class and per-slice vision metrics from a frozen eval JSON. |
| `/gas-cv-eval-davis` | Use when scoring video object segmentation on DAVIS with region similarity and contour accuracy. |
| `/gas-cv-eval-imagenet` | Use when reporting ImageNet-1k top-1 with a stated crop and resize, not a training-set accuracy. |
| `/gas-cv-eval-kitti` | Use when scoring KITTI object detection with easy, moderate, and hard difficulty. |
| `/gas-cv-eval-lvis` | Use when scoring detection on LVIS, including rare, common, and frequent AP. |
| `/gas-cv-eval-mot` | Use when formatting tracker output for MOT17 or MOT20 and scoring it with TrackEval. |
| `/gas-cv-eval-nuscenes` | Use when scoring 3D detection on nuScenes with mAP and the nuScenes detection score. |
| `/gas-cv-eval-openimages` | Use when scoring detection on Open Images, including hierarchy and group-of boxes. |
| `/gas-cv-significance` | Use when deciding whether a vision metric change is larger than noise on the val set. |

</details>

<details>
<summary>Video (3)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-action-recognition` | Use when classifying an action in a short video clip with a 3D or video model. |
| `/gas-cv-temporal-detection` | Use when localizing an action in time inside a long video, not only classifying a trimmed clip. |
| `/gas-cv-videomae` | Use when loading or fine-tuning a VideoMAE video transformer. |

</details>

<details>
<summary>Training (13)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-amp-debug` | Use when mixed precision produces NaNs or a worse val score than FP32. |
| `/gas-cv-curriculum` | Use when ordering training examples from easier to harder instead of shuffling. |
| `/gas-cv-detector-training` | Use when changing how a detector assigns boxes, computes its loss, or suppresses duplicates. |
| `/gas-cv-ema` | Use when averaging weights with EMA or SWA and evaluating those averages. |
| `/gas-cv-loss-debug` | Use when a vision loss is NaN, stuck at zero, or dominated by one term. |
| `/gas-cv-lr-schedule` | Use when choosing or debugging the learning-rate schedule for a vision training run. |
| `/gas-cv-optimizers` | Use when choosing AdamW or SGD for a vision model, including weight decay. |
| `/gas-cv-overfit` | Use when deciding whether a vision model is memorizing, underfitting, or leaking across splits. |
| `/gas-cv-regularization` | Use when adding weight decay, label smoothing, dropout, or stochastic depth to a vision model. |
| `/gas-cv-segmentation-training` | Use when training a semantic or instance segmentation head and choosing the pixel loss. |
| `/gas-cv-semi-supervised` | Use when training on a small labeled set plus unlabeled images from the same domain. |
| `/gas-cv-tracking-metrics` | Use when scoring a multi-object tracker with HOTA, MOTA, or IDF1, including TrackEval. |
| `/gas-cv-tta` | Use when averaging predictions over flips or scales at evaluation time. |

</details>

<details>
<summary>OCR (2)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-document-layout` | Use when detecting regions on a page such as title, paragraph, table, or figure before OCR. |
| `/gas-cv-ocr-scripts` | Use when choosing an OCR model for a writing system such as Latin, CJK, Arabic or other RTL, or handwriting. |

</details>

<details>
<summary>Runtimes (3)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-openvino` | Use when converting a vision model to OpenVINO and compiling it for an Intel device. |
| `/gas-cv-qat` | Use when training a vision model with quantization-aware training, as opposed to post-training quantization. |
| `/gas-cv-tensorrt` | Use when building a TensorRT engine for a vision model on a specific NVIDIA GPU. |

</details>

<details>
<summary>Verticals (10)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-aerial` | Use when reading GeoTIFF or other aerial imagery, including rotated boxes and tiles. |
| `/gas-cv-clinical-workflow` | Use when moving de-identified medical images through a review queue. This is not a diagnosis and not a medical device. |
| `/gas-cv-construction` | Use when checking PPE or a work zone on a site the operator controls, without identifying workers. |
| `/gas-cv-driving` | Use when scoping camera or lidar perception for a vehicle. This skill does not produce a driving command. |
| `/gas-cv-logistics` | Use when reading parcel codes or checking parcels in a warehouse the operator runs. |
| `/gas-cv-manufacturing` | Use when checking that the right parts are present in an assembly, as opposed to inspecting a surface for defects. |
| `/gas-cv-medical` | Use when loading medical images with MONAI or DICOM for a research or engineering task, without making a diagnostic claim. |
| `/gas-cv-retail-checkout` | Use when recognizing items at a checkout the store operates. |
| `/gas-cv-sports-broadcast` | Use when adding graphics to sports video the rights holder allows. Player analytics stay in the sports recipe. |
| `/gas-cv-wildlife` | Use when classifying species or counting animals in camera-trap images. |

</details>

<details>
<summary>Adapters (7)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-adapter-jax` | Use when the existing vision model is JAX or Flax and eval must not recompile every step. |
| `/gas-cv-adapter-nvidia` | Use when a vision model is exported with NVIDIA TAO and run with DeepStream. |
| `/gas-cv-adapter-onnx` | Use when the only artifact is an ONNX file and the improve skills still need detections or logits. |
| `/gas-cv-adapter-openmmlab` | Use when an OpenMMLab config (MMDetection or MMSegmentation) is the project and improve skills need its outputs. |
| `/gas-cv-adapter-paddle` | Use when the vision model runs in PaddlePaddle or Paddle Inference, not only PaddleOCR. |
| `/gas-cv-adapter-template` | Use when wrapping an in-house vision model so the improve skills can call one predict function. |
| `/gas-cv-adapter-tensorflow` | Use when the existing vision model is TensorFlow or Keras and the improve skills need boxes or logits. |

</details>

<details>
<summary>Deploy (10)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-batch-infer` | Use when scoring or transforming a large image set offline, not one live frame. |
| `/gas-cv-cloud-serve` | Use when hosting a vision model as a managed endpoint on AWS or Google Cloud. |
| `/gas-cv-coreml-app` | Use when putting a Core ML vision model in an iOS or macOS app. |
| `/gas-cv-deepstream` | Use when building a multi-stream NVIDIA DeepStream pipeline around an exported vision model. |
| `/gas-cv-hailo-coral` | Use when compiling and running a vision model on a Hailo accelerator or a Coral Edge TPU. |
| `/gas-cv-infer-cost` | Use when computing the money or GPU-time cost of one vision inference. |
| `/gas-cv-litert-android` | Use when running a TFLite or LiteRT vision model in an Android app. |
| `/gas-cv-stream-scale` | Use when one service must run vision on many camera streams at once. |
| `/gas-cv-triton` | Use when serving a vision model from an NVIDIA Triton model repository. |
| `/gas-cv-web-infer` | Use when running a vision model in the browser with ONNX Runtime Web or WebGPU. |

</details>

<details>
<summary>Spatial (8)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-bev` | Use when predicting a bird's-eye occupancy or detection grid from cameras or lidar. |
| `/gas-cv-depth-sensors` | Use when reading depth from an Intel RealSense or a Stereolabs ZED. |
| `/gas-cv-grasp` | Use when proposing a gripper pose on an object from vision. This does not move a robot. |
| `/gas-cv-lidar` | Use when detecting objects in a LiDAR point cloud. |
| `/gas-cv-lidar-fusion` | Use when combining a LiDAR point cloud with a calibrated camera. |
| `/gas-cv-object-pose` | Use when estimating a full 6DoF object pose from an image and a mesh or a model, beyond solvePnP on known points. |
| `/gas-cv-sim-to-real` | Use when a vision model trained in simulation must be judged on real images. |
| `/gas-cv-tracking-3d` | Use when keeping a 3D identity for objects across frames, not an image-plane id. |

</details>

<details>
<summary>Governance (5)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-adversarial` | Use when measuring how a vision model you operate fails under bounded corruption, as a defense check. |
| `/gas-cv-consent` | Use when deciding whether images of people may be collected, stored, or used to identify them. |
| `/gas-cv-fairness` | Use when comparing a vision model's errors across slices the team already defined, without inferring a person's traits from pixels. |
| `/gas-cv-license` | Use when deciding whether a vision dataset or a checkpoint may be trained on or shipped. |
| `/gas-cv-responsible` | Use when deciding whether a vision system is allowed to ship, as a checklist over the other governance skills. |

</details>

<details>
<summary>Frontier (17)</summary>

| Command | Purpose |
|---|---|
| `/gas-cv-data-filtering` | Use when the experiment is the image-text filter, and the trainer and the eval are held fixed. |
| `/gas-cv-dense-ssl` | Use when a long teacher-student vision run is losing dense feature quality. |
| `/gas-cv-frontier-design` | Use when writing the design doc for an in-house frontier vision or vision-language model before a cluster job. |
| `/gas-cv-frontier-eval` | Use when a frontier model score may be inflated by contamination or by an unstated benchmark list. |
| `/gas-cv-frontier-router` | Use when choosing which frontier-model design skill to open. |
| `/gas-cv-jepa` | Use when pretraining by predicting embeddings of masked target blocks instead of pixels. |
| `/gas-cv-layer-align` | Use when the features you need are in an intermediate layer rather than the final embedding. |
| `/gas-cv-native-resolution` | Use when the vision model should keep each image's aspect ratio instead of resizing every image to one square. |
| `/gas-cv-sam-engine` | Use when building a data loop that collects promptable masks, not when running a released SAM checkpoint. |
| `/gas-cv-siglip` | Use when choosing a sigmoid contrastive loss instead of a softmax batch loss for image-text training. |
| `/gas-cv-token-merge` | Use when shortening a ViT sequence by merging similar tokens. |
| `/gas-cv-video-world` | Use when pretraining a video model that later supports prediction or planning, not only clip classification. |
| `/gas-cv-vision-moe` | Use when replacing dense ViT blocks with sparse experts. |
| `/gas-cv-visual-tokens` | Use when deciding whether a frontier generator should use discrete visual codes or continuous features. |
| `/gas-cv-vit-registers` | Use when ViT feature maps show high-norm tokens on background and dense tasks suffer. |
| `/gas-cv-vlm-design` | Use when designing a vision-language model from an encoder, a connector, and a language model. |
| `/gas-cv-vlm-grounding` | Use when a vision-language answer may be fluent without being tied to the image. |

</details>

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

### Specialist catalog (Claude templates)

| Area | Skills | Open first |
|---|---:|---|
| Deep specialist procedures | ~850 | [`packs/domains/claude-templates/ENGAGE.md`](packs/domains/claude-templates/ENGAGE.md) |

Folder name is historical. Load **one** skill after the category index. Consumed from **Cursor**.

---

## Equip profiles

The full flag list, copy-paste examples, and the difference between the two PowerShell installers and the Node CLI are in [Equip](#equip). Short form:

| Profile | What you get | Use when |
|---|---|---|
| `minimal` | Pointer rule only | You pick skills by hand |
| `standard` | Platform hygiene, security, git, testing | Most application repos |
| `frontend` | standard + UI/UX | Web / product UI |
| `fullstack` | frontend + API contract skills | Full-stack apps |
| `gamedev` | Game starter skills + specialist | Games |
| `aws` | AWS starter skills + specialist | Cloud / CDK / IAM / serverless |
| `cad` | Platform skills plus a CAD bridge rule. Not in the public installer. | SolidCraft / SolidWorks / Fusion |
| `computer-vision` | Platform skills plus the vision starter set and `/gas-cv-` commands | OpenCV, detection, or an in-house vision encoder |

See `.cursor/commands/equip.md` (`/equip`) and `.cursor/commands/equip-inspect.md` (`/equip-inspect`). Prefer thin equip over copying the entire library into every app.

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
