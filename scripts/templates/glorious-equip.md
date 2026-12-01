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

Profiles: `minimal` | `standard` | `frontend` | `fullstack` | `gamedev` | `aws`

This copies a **thin** `.cursor` slice (rules, selected skills, domain agents). It does not copy the full 1602-skill library. For the full tree, run `scripts/sync-cursor-live.ps1 -SkipHarvested` inside this repo first, then open the app repo in Cursor and @ mention skills from `.cursor/skills/` after sync.

Report copied vs skipped paths, then reload the Cursor window in the app repo.