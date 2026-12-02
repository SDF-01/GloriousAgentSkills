---
description: Equip another repo with a thin GloriousAgentSkills slice
---

# Equip a project

Use the **target app repo** path, or omit `-RepoPath` to use the current workspace.

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\install-into-repo.ps1" -Profile standard
```

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\install-into-repo.ps1" -RepoPath "C:\path\to\your-app" -Profile frontend -Force
```

Profiles: `minimal` | `standard` | `frontend` | `fullstack` | `gamedev` | `aws` | `cad` | `computer-vision`

`computer-vision` copies a starter set (assessment, improvement loop, framework map, metrics, flywheel). Invoke them as `/gas-cv-assess-existing`, `/gas-cv-improve-loop`, and the other `/gas-cv-` commands. Add `-ExtraSkills gas-cv-error-analysis,gas-cv-calibration` for a named subset. Add `-AllComputerVision` to copy every skill in the computer-vision category and no other domain.

This copies a **thin** `.cursor` slice (rules, selected skills, domain agents). It does not copy the full 1602-skill library. For the full tree, run `scripts/sync-cursor-live.ps1 -SkipHarvested` inside this repo first, then open the app repo in Cursor and @ mention skills from `.cursor/skills/` after sync.

Report copied vs skipped paths, then reload the Cursor window in the app repo.