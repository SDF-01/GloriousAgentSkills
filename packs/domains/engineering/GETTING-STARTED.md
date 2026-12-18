# Getting started: engineering skills

## Install into an app repo

```bash
npx github:SDF-01/GloriousAgentSkills equip . --profile engineer
```

```powershell
.\scripts\install-into-repo.ps1 -RepoPath C:\path\to\app -Profile engineer
```

`engineer` installs the `standard` profile plus:

- every `gas-eng-*` skill under `.cursor/skills/`, with its `/gas-eng-*` command
- `.cursor/rules/gas-eng-prompt-refiner.mdc` and `gas-eng-de-slop.mdc` (`alwaysApply: true`)
- `.cursor/agents/engineer-specialist.md`
- `.claude/hooks/gas-eng-always-on.js`, and `.claude/settings.json` wiring it to
  `UserPromptSubmit` when that file does not exist yet. If it exists, merge
  `.claude/hooks/claude-settings.snippet.json` into it by hand.

Add single skills to another profile with `--extra gas-eng-de-slop,gas-eng-prompt-refiner`.

## What happens after install

Nothing to type. On every turn the agent refines the request before acting and
de-slops the result before delivering. Use the slash commands for a visible, deeper pass:

| Command | Does |
|---|---|
| `/gas-eng-prompt-refiner` | Prints the refined request (goal, scope, constraints, done-when) |
| `/gas-eng-de-slop` | Runs all seven checks on the last output and fixes it |
| `/gas-eng-de-slop-scan` | Scans files for slop phrases with `slop_scan.py` |

## Turn it off

Delete the two `gas-eng-*.mdc` rules (Cursor) or remove the hook entry from
`.claude/settings.json` (Claude Code).
