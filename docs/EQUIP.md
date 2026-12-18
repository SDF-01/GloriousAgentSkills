# Equip reference

The [README Equip section](../README.md#equip) lists every profile, command, and flag. This page keeps the same installer notes and the long examples.

`/equip` thin-installs a profile into an app repo. It does not copy the whole library. The slash command is [`.cursor/commands/equip.md`](../.cursor/commands/equip.md): it runs `scripts/install-into-repo.ps1`. Omit `-RepoPath` and the script uses the current directory. It refuses to install into the harness repo itself.

`/equip-inspect` is the other slash command ([`.cursor/commands/equip-inspect.md`](../.cursor/commands/equip-inspect.md)). It inspects the workspace, proposes a profile and extras, waits for confirmation, then runs the same script. The skill caps extras at about 8 names.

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
| `engineer` | Standard skills, plus every `gas-eng-*` skill and its `.cursor/commands` file, the always-on rules `gas-eng-prompt-refiner.mdc` and `gas-eng-de-slop.mdc`, `engineering-domain.mdc`, `engineer-specialist`, and `.claude/hooks/gas-eng-always-on.js`. It writes `.claude/settings.json` from `claude-settings.snippet.json` only when that file does not exist; otherwise merge the snippet by hand. |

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
| `--profile` | `--profile <name>`, `--profile=<name>` | One of `minimal`, `standard`, `frontend`, `fullstack`, `gamedev`, `aws`, `cad`, `computer-vision`, `engineer`. Default `standard`. |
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
| `/equip` | [`.cursor/commands/equip.md`](../.cursor/commands/equip.md) |
| `/equip-inspect` | [`.cursor/commands/equip-inspect.md`](../.cursor/commands/equip-inspect.md) |
| `/gas-cv-<topic>` | [`.cursor/commands/`](../.cursor/commands/) has one file per computer vision skill |
