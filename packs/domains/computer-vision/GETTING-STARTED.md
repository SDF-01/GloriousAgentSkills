# GAS computer vision for a teammate who already has a model

Use this when the repo already trains or serves a vision model. You do not need to rebuild it on Ultralytics or start a foundation pretrain.

## Install only this category

From a clone of GloriousAgentSkills, into the model repo (not into this pack):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 `
  -RepoPath "C:\path\to\their-repo" `
  -Profile computer-vision
```

That copies a starter set: assessment, the improvement loop, the framework map, metrics, model selection, and the foundation flywheel, plus the domain rule and agent. It does not copy gamedev, CAD, or the rest of the catalog.

Node, from this repo or via the CLI:

```bash
node packages/glorious-cli/bin/gas.js equip "C:\path\to\their-repo" --profile computer-vision --pack .
```

### A subset

Add named skills. Any profile works. `minimal` copies only the pointer rule plus the names you list:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 `
  -RepoPath "C:\path\to\their-repo" `
  -Profile computer-vision `
  -ExtraSkills gas-cv-error-analysis,gas-cv-calibration,gas-cv-label-noise
```

```bash
node packages/glorious-cli/bin/gas.js equip ./their-repo --profile computer-vision --pack . \
  --extra gas-cv-error-analysis,gas-cv-calibration
```

### The whole CV category

Every `SKILL.md` under `packs/domains/computer-vision`, still no other domain:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 `
  -RepoPath "C:\path\to\their-repo" `
  -Profile computer-vision `
  -AllComputerVision
```

```bash
node packages/glorious-cli/bin/gas.js equip ./their-repo --profile computer-vision --pack . --all-computer-vision
```

Reload the Cursor window in their repo after the copy.

## What to open first

In Cursor, type the slash command. It opens the skill of the same name.

1. `/gas-cv-assess-existing`. Read their train script, data split, and last metric. Write the plan. Do not change the model in that pass.
2. `/gas-cv-improve-loop`. One hypothesis, one experiment, a frozen val set.
3. `/gas-cv-framework-map` so the experiment calls their code (PyTorch, Ultralytics, MMDetection, Transformers, or a custom loop).
4. `/gas-cv-foundation-flywheel` only if the assessment says the backbone features are the limit.
5. Before a promotion, `/gas-cv-responsible`.

Skill index: `packs/domains/computer-vision/ENGAGE.md`.

Improvement skills: `packs/domains/computer-vision/improve/ENGAGE.md`.

Other routers: `data/ENGAGE.md`, `deploy/ENGAGE.md`, `spatial/ENGAGE.md`, `governance/ENGAGE.md`. The audit and the validator are `AUDIT.md` and `validate_pack.py` in this folder.
