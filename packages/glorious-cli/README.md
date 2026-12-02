# glorious-agent-skills

CLI to **install and equip** the [GloriousAgentSkills](https://github.com/SDF-01/GloriousAgentSkills) harness into any application repo.

Primary runtime: **Cursor**. Also works with Claude Code / Codex pack layouts after equip.

## Quick start

```bash
# Equip the current directory (standard profile)
npx glorious-agent-skills equip

# Equip another repo
npx glorious-agent-skills equip ./my-app --profile frontend

# Inspect and get a suggested command
npx glorious-agent-skills inspect ./my-app

# Check readiness
npx glorious-agent-skills doctor
```

Aliases: `npx gas equip` after global install, or `npm i -g glorious-agent-skills`.

### Before the package is on npm

From this monorepo / a local checkout:

```bash
node packages/glorious-cli/bin/gas.js equip ./my-app --profile standard
```

Or point at a local pack:

```bash
npx --yes file:./packages/glorious-cli equip . --pack "C:/path/to/GloriousAgentSkills"
```

Once published:

```bash
npx glorious-agent-skills@latest equip .
```

## What it does

1. Resolves a pack root (local harness, `GLORIOUS_PACK_ROOT`, or a shallow clone under `~/.cache/glorious-agent-skills/repo`).
2. Thin-copies a **profile** of skills/rules/agents into the target's `.cursor/`.
3. Optionally adds `--extra` skill folders (same idea as `/equip-inspect`).

It does **not** dump the entire multi-thousand skill library into every app.

## Profiles

| Profile | Contents |
|---|---|
| `minimal` | Pointer rule only |
| `standard` | Security, testing, git hygiene, task completion |
| `frontend` | standard + UI/UX skills |
| `fullstack` | frontend + API contract skills |
| `gamedev` | standard + engine starters + gamedev agent/rule |
| `aws` | standard + AWS starters + aws agent/rule |
| `cad` | standard + CAD bridge rule (full CAD trees stay in the pack) |
| `computer-vision` | standard + CV starter skills, rule, agent, and getting-started note |

`--extra gas-cv-error-analysis,gas-cv-calibration` adds a named subset (any profile, including `minimal`).

`--all-computer-vision` with `--profile computer-vision` copies every skill under `packs/domains/computer-vision` and no other domain.

## Options

```text
--profile <name>
--extra skill-a,skill-b
--all-computer-vision
--force
--pack <local-pack-root>
--repo <git-url>
--ref <branch-or-tag>
--update-pack
```

## Publish (maintainers)

```bash
cd packages/glorious-cli
npm login
npm publish --access public
```

Keep this package **thin** (CLI only). Pack content lives on GitHub and is cloned on demand.

## License

MIT
