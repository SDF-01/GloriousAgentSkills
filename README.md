<p align="center">
  <img src="assets/gas-banner.svg" alt="GAS: Glorious Agent Skills" width="100%">
</p>

<!-- BADGES_START -->
<p align="center">
  <img alt="3438 skills" src="https://img.shields.io/badge/skills-3438-7C5CFF?style=for-the-badge&labelColor=16141f">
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

Flags, profiles, and the public script are in the [Equip](#equip) table. The long examples are in [docs/EQUIP.md](docs/EQUIP.md).

<!-- SKILL_INDEX_TABLE_START -->
<p align="center"><img src="assets/headers/overview.svg" alt="Skill overview" width="100%"></p>

## Skill overview

3438 `SKILL.md` files under `packs/`. Open a row's list in [`docs/SKILLS.md`](docs/SKILLS.md).

> [!NOTE]
> SolidWorks Agent repeats most SolidCraft names. The runtime archive repeats most Claude template names. The total counts files, so those copies are included twice.

| | Pack | What it covers | Folder | Equip |
|---|---|---|---|---|
| <img src="assets/dots/platform.svg" alt="" width="16" height="16"> | <img alt="Platform 93" src="https://img.shields.io/badge/Platform-93-7C5CFF?style=flat-square&labelColor=16141f"> | Shared engineering standards for security, git, testing, and deployment. [list](docs/SKILLS.md#platform) | [`packs/canonical`](packs/canonical) | `standard`, and every profile except `minimal`, copies eight of these. The rest are `--extra`. |
| <img src="assets/dots/aws.svg" alt="" width="16" height="16"> | <img alt="AWS 26" src="https://img.shields.io/badge/AWS-26-F5A524?style=flat-square&labelColor=16141f"> | CDK, IAM, compute, serverless, and Bedrock. [list](docs/SKILLS.md#aws) | [`packs/domains/aws`](packs/domains/aws/ENGAGE.md) | `aws` |
| <img src="assets/dots/superpowers.svg" alt="" width="16" height="16"> | <img alt="Superpowers 15" src="https://img.shields.io/badge/Superpowers-15-E8C547?style=flat-square&labelColor=16141f"> | Planning, test-driven development, and debugging workflows. [list](docs/SKILLS.md#superpowers) | [`packs/domains/superpowers`](packs/domains/superpowers/ENGAGE.md) | No profile. `/equip-inspect` may suggest extras. |
| <img src="assets/dots/ui-ux.svg" alt="" width="16" height="16"> | <img alt="UI/UX 39" src="https://img.shields.io/badge/UI%2FUX-39-FF6B9D?style=flat-square&labelColor=16141f"> | Interface design, accessibility, and responsive layout. [list](docs/SKILLS.md#ui-ux) | [`packs/domains/ui-ux`](packs/domains/ui-ux/ENGAGE.md) | `frontend` and `fullstack` |
| <img src="assets/dots/gamedev.svg" alt="" width="16" height="16"> | <img alt="Gamedev 576" src="https://img.shields.io/badge/Gamedev-576-A855F7?style=flat-square&labelColor=16141f"> | Unity, Unreal, Godot, Roblox, and web game skills. [list](docs/SKILLS.md#gamedev) | [`packs/domains/gamedev`](packs/domains/gamedev/ENGAGE.md) | `gamedev` |
| <img src="assets/dots/coding.svg" alt="" width="16" height="16"> | <img alt="Coding 14" src="https://img.shields.io/badge/Coding-14-E040FB?style=flat-square&labelColor=16141f"> | Language choice, coding-loop speed, and stdlib-first habits. [list](docs/SKILLS.md#coding) | [`packs/domains/coding`](packs/domains/coding/ENGAGE.md) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/robotics.svg" alt="" width="16" height="16"> | <img alt="Robotics 7" src="https://img.shields.io/badge/Robotics-7-3DD68C?style=flat-square&labelColor=16141f"> | Adafruit, Arduino, Raspberry Pi, and general robot loops. [list](docs/SKILLS.md#robotics) | [`packs/domains/robotics`](packs/domains/robotics/ENGAGE.md) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/algorithms.svg" alt="" width="16" height="16"> | <img alt="Algorithms 8" src="https://img.shields.io/badge/Algorithms-8-2DD4BF?style=flat-square&labelColor=16141f"> | Algorithm selection, pathfinding, dynamic programming, and estimation. [list](docs/SKILLS.md#algorithms) | [`packs/domains/algorithms`](packs/domains/algorithms/ENGAGE.md) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/computer-vision.svg" alt="" width="16" height="16"> | <img alt="Computer vision 201" src="https://img.shields.io/badge/Computer_vision-201-22D3EE?style=flat-square&labelColor=16141f"> | OpenCV, training, deployment, and frontier vision-model design. [highlight](#computer-vision) and [list](docs/SKILLS.md#computer-vision) | [`packs/domains/computer-vision`](packs/domains/computer-vision/ENGAGE.md) | `computer-vision`, or `-AllComputerVision` / `--all-computer-vision` for every skill. |
| <img src="assets/dots/claude-templates.svg" alt="" width="16" height="16"> | <img alt="Claude templates 860" src="https://img.shields.io/badge/Claude_templates-860-60A5FA?style=flat-square&labelColor=16141f"> | Specialist catalog used from Cursor. The folder name is historical. [list](docs/SKILLS.md#claude-templates) | [`packs/domains/claude-templates`](packs/domains/claude-templates/ENGAGE.md) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/cad.svg" alt="" width="16" height="16"> | <img alt="CAD router 0" src="https://img.shields.io/badge/CAD_router-0-FF8A3D?style=flat-square&labelColor=16141f"> | Router for SolidCraft, SolidWorks, and Fusion. The skill files are the specialty rows below. [list](docs/SKILLS.md#cad) | [`packs/domains/cad`](packs/domains/cad/ENGAGE.md) | `cad` writes a bridge rule and does not copy the specialty trees. |
| <img src="assets/dots/solidcraft.svg" alt="" width="16" height="16"> | <img alt="SolidCraft 362" src="https://img.shields.io/badge/SolidCraft-362-FF7A45?style=flat-square&labelColor=16141f"> | SolidCraft parametric CAD methodology. [list](docs/SKILLS.md#solidcraft) | [`packs/harvested/skills/SolidCraft`](packs/harvested/skills/SolidCraft) | Not copied by `/equip`. Open from the pack after sync. |
| <img src="assets/dots/solidworks.svg" alt="" width="16" height="16"> | <img alt="SolidWorks Agent 358" src="https://img.shields.io/badge/SolidWorks_Agent-358-F0B429?style=flat-square&labelColor=16141f"> | SolidWorks Agent methodology. Most names also exist in the SolidCraft tree. [list](docs/SKILLS.md#solidworks) | [`packs/harvested/skills/SolidWorks Agent`](packs/harvested/skills/SolidWorks Agent) | Not copied by `/equip`. Open from the pack after sync. |
| <img src="assets/dots/fritzing.svg" alt="" width="16" height="16"> | <img alt="Fritzing 1" src="https://img.shields.io/badge/Fritzing-1-A3E635?style=flat-square&labelColor=16141f"> | Breadboard and electronics schematic harness. [list](docs/SKILLS.md#fritzing) | [`packs/harvested/skills/Fritzing`](packs/harvested/skills/Fritzing) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/rea.svg" alt="" width="16" height="16"> | <img alt="Reverse Engineer Anything 5" src="https://img.shields.io/badge/Reverse_Engineer_Anything-5-FB7185?style=flat-square&labelColor=16141f"> | Local reverse-engineering workflows. [list](docs/SKILLS.md#rea) | [`packs/harvested/skills/Reverse Engineer Anything`](packs/harvested/skills/Reverse Engineer Anything) | No profile. Install a named skill with `--extra`. |
| <img src="assets/dots/runtimes.svg" alt="" width="16" height="16"> | <img alt="Runtime archive 873" src="https://img.shields.io/badge/Runtime_archive-873-818CF8?style=flat-square&labelColor=16141f"> | Claude template archive for non-Cursor adapters. Most names also exist under Claude templates. [list](docs/SKILLS.md#runtimes) | [`packs/runtimes`](packs/runtimes) | Not installed by `/equip`. |

<p align="center"><img src="assets/stats.svg" alt="Skill counts by pack" width="100%"></p>


<!-- SKILL_INDEX_TABLE_END -->
<p align="center"><img src="assets/headers/equip.svg" alt="" width="100%"></p>

## Equip

`/equip` copies one profile into the app repo's `.cursor/` tree. `/equip-inspect` reads the repo and proposes a profile first. Every computer vision skill also has `/gas-cv-<topic>`.

| Profile | What you get |
|---|---|
| `minimal` | A pointer rule only. |
| `standard` | Pointer, eight platform skills, and the always-on rules. |
| `frontend` | `standard`, plus frontend skills. |
| `fullstack` | `frontend`, plus backend skills. |
| `gamedev` | `standard`, plus gamedev skills. |
| `aws` | `standard`, plus AWS skills. |
| `cad` | `standard`, plus CAD skills. The public script has no `cad` profile. |
| `computer-vision` | `standard`, plus the vision starter set. |

| Flag | Where | What it does |
|---|---|---|
| `-Profile` / `--profile` | script and CLI | Chooses the row above. Default is `standard`. |
| `-ExtraSkills` / `--extra` | script and CLI | Adds skill folder names. Repeat the CLI flag. |
| `-AllComputerVision` / `--all-computer-vision` | script and CLI | Adds every computer vision skill. It does not remove the profile. |
| `-Force` / `--force` | script and CLI | Overwrites files the installer already wrote. |
| `-RepoPath` | script | Target repo. Default is the current directory. |
| `--repo` / `--ref` | CLI | Pack git URL and ref, when the CLI downloads the pack. |
| `--update-pack` | CLI | Refreshes the cached pack clone. |
| `--pack` | CLI | Uses a local pack root. |

> [!IMPORTANT]
> `-AllComputerVision` is not limited to the `computer-vision` profile. It adds those skills on top of whatever profile you chose.

> [!WARNING]
> Do not pass `-SkipHarvested` to `scripts/sync-cursor-live.ps1`. That flag drops CAD, Fritzing, and reverse-engineering skills from the live tree.

Copy-paste examples for every flag: [docs/EQUIP.md](docs/EQUIP.md).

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
| `docs/EQUIP.md` | Installer flags and examples. |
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
