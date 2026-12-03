<p align="center">
  <img src="assets/gas-banner.svg" alt="GAS: Glorious Agent Skills" width="100%">
</p>

<!-- BADGES_START -->
<p align="center">
  <img alt="3504 skills" src="https://img.shields.io/badge/skills-3504-7C5CFF?style=for-the-badge&labelColor=16141f">
  <img alt="201 computer vision skills" src="https://img.shields.io/badge/computer_vision-201-22D3EE?style=for-the-badge&labelColor=16141f">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-E8C547?style=for-the-badge&labelColor=16141f">
  <img alt="Node 18 or newer" src="https://img.shields.io/badge/node-%3E%3D18-3DD68C?style=for-the-badge&labelColor=16141f">
  <img alt="Cursor first" src="https://img.shields.io/badge/Cursor-first-A855F7?style=for-the-badge&labelColor=16141f">
  <img alt="8 profiles" src="https://img.shields.io/badge/profiles-8-F5A524?style=for-the-badge&labelColor=16141f">
</p>
<!-- BADGES_END -->

## Contents

- [Welcome](#welcome)
- [Quick start](#quick-start)
- [Skill overview](#skill-overview)
- [Equip](#equip)
- [Computer vision](#computer-vision)
- [Repo layout](#repo-layout)
- [Contributing](#contributing)
- [License](#license)

<p align="center"><img src="assets/headers/welcome.svg" alt="" width="100%"></p>

## Welcome

Glorious Agent Skills (GAS) is a public Cursor skill pack. The source of truth is `packs/`. Equip copies one profile into an app repo.

<p align="center"><img src="assets/headers/quick-start.svg" alt="" width="100%"></p>

## Quick start

> [!TIP]
> Start in an app repo, not in this harness. The installer refuses to write into this repo.

Node 18 or newer, from the app repo:

```bash
npx github:SDF-01/GloriousAgentSkills equip . --profile standard
```

PowerShell, from a clone of this repo:

```powershell
.\scripts\install-into-repo.ps1 -RepoPath C:\path\to\app -Profile standard
```

Profiles, commands, and flags are in [Equip](#equip). The same notes, written out, are in [docs/EQUIP.md](docs/EQUIP.md).

<!-- SKILL_INDEX_TABLE_START -->
<p align="center"><img src="assets/headers/overview.svg" alt="Skill overview" width="100%"></p>

## Skill overview

3504 `SKILL.md` files under `packs/`. Open a row's list in [`docs/SKILLS.md`](docs/SKILLS.md).

> [!NOTE]
> SolidWorks Agent repeats most SolidCraft names. The runtime archive repeats most specialist-catalog names. The total counts files, so those copies are included twice.

| | Pack | What it covers | Folder | Equip |
|---|---|---|---|---|
| <img src="assets/dots/platform.svg" alt="" width="16" height="16"> | <img alt="Platform 93" src="https://img.shields.io/badge/Platform-93-7C5CFF?style=flat-square&labelColor=16141f"> | Shared engineering standards for security, git, testing, and deployment. [list](docs/SKILLS.md#platform) | [`packs/canonical`](packs/canonical) | `standard`, and every profile except `minimal`, copies eight of these. The rest are `--extra`. |
| <img src="assets/dots/aws.svg" alt="" width="16" height="16"> | <img alt="AWS 26" src="https://img.shields.io/badge/AWS-26-F5A524?style=flat-square&labelColor=16141f"> | CDK, IAM, compute, serverless, and Bedrock. [list](docs/SKILLS.md#aws) | [`packs/domains/aws`](packs/domains/aws/ENGAGE.md) | `aws` |
| <img src="assets/dots/superpowers.svg" alt="" width="16" height="16"> | <img alt="Superpowers 15" src="https://img.shields.io/badge/Superpowers-15-E8C547?style=flat-square&labelColor=16141f"> | Planning, test-driven development, and debugging workflows. [list](docs/SKILLS.md#superpowers) | [`packs/domains/superpowers`](packs/domains/superpowers/ENGAGE.md) | No profile. `/equip-inspect` may suggest extras. |
| <img src="assets/dots/ui-ux.svg" alt="" width="16" height="16"> | <img alt="UI/UX 39" src="https://img.shields.io/badge/UI%2FUX-39-FF6B9D?style=flat-square&labelColor=16141f"> | Interface design, accessibility, and responsive layout. [list](docs/SKILLS.md#ui-ux) | [`packs/domains/ui-ux`](packs/domains/ui-ux/ENGAGE.md) | `frontend` and `fullstack` |
| <img src="assets/dots/gamedev.svg" alt="" width="16" height="16"> | <img alt="Gamedev 576" src="https://img.shields.io/badge/Gamedev-576-A855F7?style=flat-square&labelColor=16141f"> | Unity, Unreal, Godot, Roblox, and web game skills. [list](docs/SKILLS.md#gamedev) | [`packs/domains/gamedev`](packs/domains/gamedev/ENGAGE.md) | `gamedev` |
| <img src="assets/dots/coding.svg" alt="" width="16" height="16"> | <img alt="Coding 80" src="https://img.shields.io/badge/Coding-80-E040FB?style=flat-square&labelColor=16141f"> | Language choice, coding-loop speed, stdlib-first habits, and /gas-code- performance skills. [list](docs/SKILLS.md#coding) | [`packs/domains/coding`](packs/domains/coding/ENGAGE.md) | No profile. Install a named `/gas-code-` skill with `--extra`. |
| <img src="assets/dots/robotics.svg" alt="" width="16" height="16"> | <img alt="Robotics 7" src="https://img.shields.io/badge/Robotics-7-3DD68C?style=flat-square&labelColor=16141f"> | Adafruit, Arduino, Raspberry Pi, and general robot loops. [list](docs/SKILLS.md#robotics) | [`packs/domains/robotics`](packs/domains/robotics/ENGAGE.md) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/algorithms.svg" alt="" width="16" height="16"> | <img alt="Algorithms 8" src="https://img.shields.io/badge/Algorithms-8-2DD4BF?style=flat-square&labelColor=16141f"> | Algorithm selection, pathfinding, dynamic programming, and estimation. [list](docs/SKILLS.md#algorithms) | [`packs/domains/algorithms`](packs/domains/algorithms/ENGAGE.md) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/computer-vision.svg" alt="" width="16" height="16"> | <img alt="Computer vision 201" src="https://img.shields.io/badge/Computer_vision-201-22D3EE?style=flat-square&labelColor=16141f"> | OpenCV, training, deployment, and frontier vision-model design. [highlight](#computer-vision) and [list](docs/SKILLS.md#computer-vision) | [`packs/domains/computer-vision`](packs/domains/computer-vision/ENGAGE.md) | `computer-vision`, or `-AllComputerVision` / `--all-computer-vision` for every skill. |
| <img src="assets/dots/claude-templates.svg" alt="" width="16" height="16"> | <img alt="Specialist catalog 860" src="https://img.shields.io/badge/Specialist_catalog-860-60A5FA?style=flat-square&labelColor=16141f"> | LLM/IDE-agnostic specialist skills (Cursor, Copilot, Codex, Gemini/Antigravity, GrokBuild). Folder name is historical. [list](docs/SKILLS.md#claude-templates) | [`packs/domains/claude-templates`](packs/domains/claude-templates/ENGAGE.md) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/cad.svg" alt="" width="16" height="16"> | <img alt="CAD router 0" src="https://img.shields.io/badge/CAD_router-0-FF8A3D?style=flat-square&labelColor=16141f"> | Router for SolidCraft, SolidWorks, and Fusion. The skill files are the specialty rows below. [list](docs/SKILLS.md#cad) | [`packs/domains/cad`](packs/domains/cad/ENGAGE.md) | `cad` writes a bridge rule and does not copy the specialty trees. |
| <img src="assets/dots/solidcraft.svg" alt="" width="16" height="16"> | <img alt="SolidCraft 362" src="https://img.shields.io/badge/SolidCraft-362-FF7A45?style=flat-square&labelColor=16141f"> | SolidCraft parametric CAD methodology. [list](docs/SKILLS.md#solidcraft) | [`packs/harvested/skills/SolidCraft`](packs/harvested/skills/SolidCraft) | Not copied by `/equip`. Open from the pack after sync. |
| <img src="assets/dots/solidworks.svg" alt="" width="16" height="16"> | <img alt="SolidWorks Agent 358" src="https://img.shields.io/badge/SolidWorks_Agent-358-F0B429?style=flat-square&labelColor=16141f"> | SolidWorks Agent methodology. Most names also exist in the SolidCraft tree. [list](docs/SKILLS.md#solidworks) | [`packs/harvested/skills/SolidWorks Agent`](packs/harvested/skills/SolidWorks Agent) | Not copied by `/equip`. Open from the pack after sync. |
| <img src="assets/dots/fritzing.svg" alt="" width="16" height="16"> | <img alt="Fritzing 1" src="https://img.shields.io/badge/Fritzing-1-A3E635?style=flat-square&labelColor=16141f"> | Breadboard and electronics schematic harness. [list](docs/SKILLS.md#fritzing) | [`packs/harvested/skills/Fritzing`](packs/harvested/skills/Fritzing) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/rea.svg" alt="" width="16" height="16"> | <img alt="Reverse Engineer Anything 5" src="https://img.shields.io/badge/Reverse_Engineer_Anything-5-FB7185?style=flat-square&labelColor=16141f"> | Local reverse-engineering workflows. [list](docs/SKILLS.md#rea) | [`packs/harvested/skills/Reverse Engineer Anything`](packs/harvested/skills/Reverse Engineer Anything) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/runtimes.svg" alt="" width="16" height="16"> | <img alt="Runtime archive 873" src="https://img.shields.io/badge/Runtime_archive-873-818CF8?style=flat-square&labelColor=16141f"> | Upstream template archive for non-Cursor adapters. Most names also exist under the specialist catalog. [list](docs/SKILLS.md#runtimes) | [`packs/runtimes`](packs/runtimes) | Not installed by `/equip`. |

<p align="center"><img src="assets/stats.svg" alt="Skill counts by pack" width="100%"></p>


<!-- SKILL_INDEX_TABLE_END -->
<p align="center"><img src="assets/headers/equip.svg" alt="" width="100%"></p>

## Equip

`/equip` copies one profile into the app repo's `.cursor/` tree. The counts and the computer vision lists stay in the [skill overview](#skill-overview) and [docs/COMPUTER-VISION.md](docs/COMPUTER-VISION.md). Longer notes for the same commands are in [docs/EQUIP.md](docs/EQUIP.md).

Every profile writes a pointer rule. `minimal` stops there. Every other profile also copies eight platform skills and five always-apply rules.

The eight platform skills are `global-task-completion-checklist`, `global-project-structure-awareness`, `global-no-duplicate-implementations`, `security-sensitive-data-handling`, `security-no-destructive-commands`, `testing-test-before-complete`, `deployment-git-hygiene`, and `deployment-project-connections-required`.

The five rules are `task-completion-checklist`, `no-destructive-commands`, `sensitive-data-handling`, `project-structure-awareness`, and `git-hygiene`.

| Profile | What it installs | Use when |
|---|---|---|
| `minimal` | Pointer rule only. | You add skills by name. |
| `standard` | The eight platform skills and the five rules. | Most app repos. |
| `frontend` | `standard`, plus `ui-ux-pro-max`, `ui-design`, `ui-component-design`, `frontend-accessibility-standard`, `frontend-responsive-design-standard`, `ui-ux-domain.mdc`, and `ui-ux-specialist`. | The repo is a web UI. |
| `fullstack` | `frontend`, plus `backend-api-contract-standard`, `backend-error-handling-standard`, and `fullstack-environment-config-standard`. | The repo has a UI and an API. |
| `gamedev` | `standard`, plus `godot-gdscript`, `godot-2d-movement`, `unity-csharp-scripting`, `game-feel`, `create-game-assets`, `phaser-core`, `gamedev-domain.mdc`, and `gamedev-specialist`. | The repo is a game. |
| `aws` | `standard`, plus `aws-auth`, `aws-iam`, `aws-compute`, `aws-serverless`, `aws-security`, `signing-in-to-aws`, `aws-domain.mdc`, and `aws-specialist`. | The repo uses CDK, IAM, or serverless. |
| `cad` | `standard`, plus `cad-domain.mdc`, and `chief-engineer` when `packs/harvested/agents/SolidCraft/chief-engineer.md` exists. It leaves the CAD trees in the pack. `install-into-repo-public.ps1` rejects this profile. | The repo is SolidCraft, SolidWorks, or Fusion. |
| `computer-vision` | `standard`, plus `gas-cv-assess-existing`, `gas-cv-improve-loop`, `gas-cv-framework-map`, `gas-cv-metrics`, `gas-cv-model-selection`, `gas-cv-foundation-flywheel`, `gas-cv-fm-router`, `computer-vision-domain.mdc`, `computer-vision-specialist`, and `GETTING-STARTED.md`. A `gas-cv-*` copy also copies its command file and any `.py` beside the skill. | The repo is OpenCV, detection, or an in-house vision model. |

### Node CLI

`npx glorious-agent-skills` and `node packages/glorious-cli/bin/gas.js` run the same parser. A bare path is `equip` for that path. Any dashed token that is not in this table throws `Unknown option`.

| Command | What it does | Flags it reads | Example |
|---|---|---|---|
| `equip` | Installs one profile into a repo. The default path is the current directory. | `--profile`, `--profile=`, `--extra`, `--extras`, `--extra-skills`, `--extra=`, `--all-computer-vision`, `--force`, `--pack`, `--pack=`, `--repo`, `--repo=`, `--ref`, `--ref=`, `--update-pack` | `npx glorious-agent-skills equip . --profile standard` |
| `inspect` | Prints repo signals, a profile, extras, and an equip line. Profile order: `cad`, gamedev, `aws`, `computer-vision`, `fullstack`, `frontend`, otherwise `standard`. Extras it may add: `gdd-author`, `game-feel`, `frontend-motion-standards`, `aws-well-architected-review`. | Path only. | `npx glorious-agent-skills inspect .` |
| `doctor` | Checks Node 18, git, the pack root, the cache path, and `.cursor/`. | `--pack`, `--pack=` | `npx glorious-agent-skills doctor` |
| `sync-pack` | Clones or updates the cached pack. It always fetches. | `--repo`, `--repo=`, `--ref`, `--ref=` | `npx glorious-agent-skills sync-pack` |
| `sync` | Same command as `sync-pack`. | `--repo`, `--repo=`, `--ref`, `--ref=` | `npx glorious-agent-skills sync` |
| `help` | Prints help and exits. | `-h`, `--help` | `npx glorious-agent-skills help` |

| Environment variable | What it does |
|---|---|
| `GLORIOUS_PACK_ROOT` | Prefer this local pack root. |
| `GLORIOUS_PACK_REPO` | Git URL for the pack cache. Default `https://github.com/SDF-01/GloriousAgentSkills.git`. |
| `GLORIOUS_PACK_REF` | Branch or tag for the pack cache. Default `main`. |
| `GLORIOUS_CACHE_DIR` | Cache directory. Default `~/.cache/glorious-agent-skills`. |

<details>
<summary>Node CLI examples</summary>

```bash
npx glorious-agent-skills equip
npx glorious-agent-skills ./your-app
npx glorious-agent-skills equip ./your-app --profile frontend
npx glorious-agent-skills equip . --profile gamedev --extra gdd-author,game-feel
npx glorious-agent-skills equip ./your-app --profile=computer-vision --extra=gas-cv-error-analysis,gas-cv-calibration --all-computer-vision --force --pack .
npx glorious-agent-skills equip ./your-app --repo https://github.com/SDF-01/GloriousAgentSkills.git --ref main --update-pack
npx glorious-agent-skills inspect .
npx glorious-agent-skills doctor
npx glorious-agent-skills doctor --pack .
npx glorious-agent-skills sync-pack
npx glorious-agent-skills sync --repo https://github.com/SDF-01/GloriousAgentSkills.git --ref main
npx glorious-agent-skills help
node packages/glorious-cli/bin/gas.js equip ./your-app --profile computer-vision --pack .
```

</details>

### PowerShell installers

Both scripts refuse to install into this repo. `-AllComputerVision` runs after the profile and adds every computer vision skill. It does not delete the rest of the profile, and it does not require `-Profile computer-vision`.

| | `install-into-repo.ps1` | `install-into-repo-public.ps1` |
|---|---|---|
| Pointer file | `.cursor/rules/from-agent-dev-ops.mdc` | `.cursor/rules/from-glorious-agent-skills.mdc` |
| Always-apply rules | `packs/harvested/rules/_user-global` when that folder exists | `packs/canonical/rules` |
| `auto-engage-routing.mdc` | Not copied | Copied when the file exists |
| `-Profile cad` | Accepted | Rejected |
| Extra-skill search | Includes `.cursor/skills` | Omits `.cursor/skills` |

The Node CLI uses the public pointer file, copies `auto-engage-routing.mdc`, accepts `cad`, and searches `.cursor/skills`.

| Flag | What it does | Example |
|---|---|---|
| `-RepoPath` | Target repo. Default is the current directory. | `-RepoPath "C:\path\to\your-app"` |
| `-Profile` | One profile from the table above. Default `standard`. | `-Profile frontend` |
| `-ExtraSkills` | Comma-separated skill folder names. | `-ExtraSkills "gas-cv-error-analysis,gas-cv-calibration"` |
| `-Force` | Overwrite files that already exist. Without it, existing files are skipped. | `-Force` |
| `-AllComputerVision` | Copy every computer vision skill and `GETTING-STARTED.md`. | `-Profile minimal -AllComputerVision` |
| `-Verbose` | CmdletBinding common parameter. Also `-Debug`, `-ErrorAction`, `-WarningAction`, `-InformationAction`, `-ErrorVariable`, `-WarningVariable`, `-InformationVariable`, `-OutVariable`, `-OutBuffer`, `-PipelineVariable`, and `-ProgressAction`. There is no `-WhatIf` and no `-Confirm`. | `-Verbose` |

<details>
<summary>PowerShell examples</summary>

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile standard
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile minimal
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile frontend
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile fullstack
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile gamedev
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile aws
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile cad
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile computer-vision
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile computer-vision -ExtraSkills "gas-cv-error-analysis,gas-cv-calibration"
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile minimal -AllComputerVision
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\your-app" -Profile frontend -Force
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo-public.ps1 -RepoPath "C:\path\to\your-app" -Profile computer-vision -AllComputerVision -Force
```

</details>

### Slash commands

There is no other `/equip-*` file besides the two below. `/gas-cv-<topic>` is one command file per computer vision skill.

| Command | Purpose | Arguments |
|---|---|---|
| `/equip` | Install now with [`.cursor/commands/equip.md`](.cursor/commands/equip.md). It runs `scripts/install-into-repo.ps1`. | `-RepoPath`, `-Profile`, `-ExtraSkills`, `-Force`, `-AllComputerVision`. Omit `-RepoPath` to use the current workspace. |
| `/equip-inspect` | Read the repo, propose a profile and extras, wait for confirmation, then run the same script. The skill caps extras at about 8 names. File: [`.cursor/commands/equip-inspect.md`](.cursor/commands/equip-inspect.md). | `-Profile`, optional `-ExtraSkills`. |
| `/gas-cv-<topic>` | Open that computer vision skill. One file per skill in [`.cursor/commands/`](.cursor/commands/). | The topic name. The file, the folder, and the frontmatter `name` are `gas-cv-<topic>`. |

> [!IMPORTANT]
> `-AllComputerVision` and `--all-computer-vision` are not limited to the `computer-vision` profile. They add those skills on top of whatever profile you chose.

> [!WARNING]
> Do not pass `-SkipHarvested` to `scripts/sync-cursor-live.ps1`. That flag drops CAD, Fritzing, and reverse-engineering skills from the live tree.

```mermaid
%%{init: {"theme": "dark", "themeVariables": {"background": "#08080e", "primaryColor": "#16141f", "primaryTextColor": "#f4f0ff", "lineColor": "#a78bfa"}}}%%
flowchart LR
  packs["packs/"] --> profiles["profile"]
  profiles --> cursor[".cursor/"]
  cursor --> app["app repo"]
```

<p align="center"><img src="assets/headers/computer-vision.svg" alt="" width="100%"></p>

## Computer vision

Each skill is `/gas-cv-<topic>`. The folder name, the frontmatter name, and the command file match. The count is in the [skill overview](#skill-overview).

Open the grouped lists in [docs/COMPUTER-VISION.md](docs/COMPUTER-VISION.md). The same rows are in the [skill index](docs/SKILLS.md#computer-vision).

| Start here | Path |
|---|---|
| Router | [ENGAGE.md](packs/domains/computer-vision/ENGAGE.md) |
| First session | [GETTING-STARTED.md](packs/domains/computer-vision/GETTING-STARTED.md) |
| Check the pack | `python3 packs/domains/computer-vision/validate_pack.py` |

<p align="center"><img src="assets/headers/repo-layout.svg" alt="" width="100%"></p>

## Repo layout

| Path | Role |
|---|---|
| `packs/` | Source of truth for skills, rules, and domain playbooks. |
| `.cursor/` | Live Cursor tree. Generate it. Do not edit it by hand. |
| `docs/SKILLS.md` | One row per `SKILL.md` file. |
| `docs/EQUIP.md` | Equip deep dive. The same commands are in [Equip](#equip). |
| `docs/COMPUTER-VISION.md` | Computer vision lists by sub-pack. |
| `docs/REFERENCE.md` | Collaborators, catalog, architecture, and safety. |
| `START_HERE.md` | Short map of the repo. |
| `RUNTIMES.md` | How other agent runtimes attach. |
| `docs/GloriousAgentSkills-Engineer-Report.pdf` | Engineer briefing. |

<p align="center"><img src="assets/headers/contributing.svg" alt="" width="100%"></p>

## Contributing

Regenerate the index, the banner, and the README art from the repo root:

```bash
python3 scripts/gen_skill_index.py
python3 scripts/gen_banner.py
python3 scripts/gen_readme_art.py
python3 packs/domains/computer-vision/validate_pack.py
```

On Windows, refresh the live Cursor tree after you change `packs/`:

```powershell
.\scripts\sync-cursor-live.ps1
```

`gen_skill_index.py` counts every `SKILL.md` under `packs/`, writes `docs/SKILLS.md`, and replaces the skill overview in this file. `gen_readme_art.py` writes the section headers, the colored dots, and `assets/stats.svg`. Leave `assets/gas-banner.svg` as the banner generator writes it.

<p align="center"><img src="assets/headers/license.svg" alt="" width="100%"></p>

## License

MIT. See [LICENSE](LICENSE).
