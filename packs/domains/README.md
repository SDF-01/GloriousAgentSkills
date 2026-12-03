# Domain packs

Specialized libraries ingested from `plugins-mirror`. Use these **by intent**, not by dumping into every repo.

| Domain | Path | Engage file | Approx skills |
|---|---|---|---|
| Platform (default) | `../canonical/` | (platform standards) | 92 |
| Gamedev | `gamedev/` | `gamedev/ENGAGE.md` | 355 |
| UI / UX | `ui-ux/` | `ui-ux/ENGAGE.md` | 40 |
| Superpowers | `superpowers/` | `superpowers/ENGAGE.md` | 15 |
| AWS | `aws/` | `aws/ENGAGE.md` | 26 |
| Specialist catalog (LLM/IDE-agnostic; path historical) | `claude-templates/` | `claude-templates/ENGAGE.md` | ~850 |
| Coding (lang + loop + `/gas-code-`) | `coding/` | `coding/ENGAGE.md` | 80 |
| Robotics | `robotics/` | `robotics/ENGAGE.md` | 7 |
| Algorithms | `algorithms/` | `algorithms/ENGAGE.md` | 8 |
| Computer vision | `computer-vision/` | `computer-vision/ENGAGE.md` | 201 |

## Efficient engage

1. Match the user intent to a domain row in `.cursor/rules/auto-engage-routing.mdc`.
2. Open that domain's `ENGAGE.md`.
3. Load only the matching skill folders under `skills/` (junctions into `vendor/`).

Do **not** install an entire domain into an app unless the project is that domain. Prefer:

```powershell
.\scripts\install-into-repo.ps1 -RepoPath <app> -Profile gamedev
```

## Layout per domain

```text
packs/domains/<domain>/
  ENGAGE.md      # trigger phrases + skill index
  skills/        # flat skill names (junctions)
  rules/         # thin domain rules
  agents/        # domain specialist agents
  vendor/        # upstream plugin source trees
```

`user-skills` vendor is retained for provenance. Skills already in `packs/canonical` were not duplicated; AWS extras live under `aws/`.
