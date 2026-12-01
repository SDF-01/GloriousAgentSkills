# Skill and rule enhancement + auto-engage

Date: 2026-11-22  
Scope: harvest from `Software Projects` (excluding this folder) plus Cursor user skills, global rules, Superpowers, and UI/UX plugins.

## What we found

- Most app repos already carry a duplicated “platform pack” (security, testing, deployment, documentation). Those belong once in the master packs, not N times per repo.
- High-value **project-native** skills cluster by domain:
  - SolidCraft / CAD: `asm-*`, `cad-*`, `design-intent`, `build123d`
  - Art / visual systems: `art-*`
  - Domain apps: `afoqt-*`, `atak-emulator`, Fritzing/ERD MCP skills, Habblaud/Engawa office rules
  - Orchestration: Agent Master `delegate-workers`, office ops
- Cursor plugins worth treating as first-class engage targets: **Superpowers** (local), **superdesign**, **Mobbin**, Figma, shadcn, plus user skills `ui-design`, `ui-ux-pro-max`, `ui-component-design`.

## Enhancement themes (apply when editing a skill)

1. **Trigger clarity**: every `SKILL.md` / rule frontmatter should state when to load it in one line (verbs + file globs + product nouns). Prefer “open this when…” over vague “use for frontend”.
2. **Auto-engage hooks**: pair each skill with a thin always-apply or glob rule that only says “read skill X when glob matches”, not the full skill body. Keeps context cheap.
3. **Plugin bridge**: UI tasks should name the plugin/MCP to open first (Mobbin / Figma / superdesign) before inventing UI from scratch.
4. **Supervisor contract**: Agent Master skills should declare owned_paths, acceptance_tests, and “do not claim Freebuff is headless”.
5. **Dedup**: merge identical platform skills into `packs/canonical/skills`; leave only deltas under `packs/harvested/skills/<project>/`.
6. **Safety**: keep security and no-destructive rules always-on; never auto-engage destructive deploy/delete skills.

## More intuitive auto-engage patterns

| Signal | Engage |
|---|---|
| User mentions layout, landing, component, Mobbin, Figma | `packs/domains/ui-ux/ENGAGE.md` |
| Game / Unity / Unreal / Godot / Roblox / GDD / balance / systems / narrative / level design | `packs/domains/gamedev/ENGAGE.md` |
| AWS / CDK / IAM / Bedrock | `packs/domains/aws/ENGAGE.md` |
| `*.tsx` / `app/**` / `components/**` edits | frontend design-system + accessibility + no-duplicate |
| CAD / SolidCraft / assembly language | harvested `asm-*` / SolidCraft agents |
| ENGAWA ON | Start Habblaud server + inbox-watch (manual only) |
| ENGAWA OFF | Stop Habblaud server + inbox-watch |
| "office", Engawa, Habblaud (without ENGAWA ON) | Docs/status only; do not auto-arm |
| task board / Freebuff / Inkling | Agent Master `delegate-workers` + `HABBLAUD_OPS` |
| PR / push / deploy language | deployment-git-hygiene + project-connections (manual approve) |
| Superpowers slash or "brainstorm / write plan" | `packs/domains/superpowers/ENGAGE.md` |
| `/equip` | Thin install via `equip.md` + `install-into-repo.ps1` |
| `/equip-inspect` / smart equip / tailored harness | `equip-inspect` skill → propose Profile + ExtraSkills → confirm → install |

## Recommended master layout (after harvest)

```text
Agent Dev Ops/
  .cursor/                         # live thin harness for this repo
  packs/canonical/{skills,rules,agents}
  packs/domains/{gamedev,ui-ux,superpowers,aws}/ENGAGE.md
  packs/harvested/{skills,rules,agents}
  plugins-mirror/                  # pointer; sources in domain vendor/
  reference/                       # upstream archives
  training/                        # this guide + inventory
```

## Next edit passes (priority)

1. Collapse duplicate platform skills in harvested trees into a single pack pointer README.
2. Add `ENGAGE.md` next to each domain cluster (CAD, UI, PACAF, Agent Master) with trigger phrases.
3. Wire Agent Master / Habblaud repos to prefer master packs via symlink or install script instead of copying 100 skills into every repo.
4. For UI: one always-apply stub rule that only routes to `ui-ux-pro-max` + Mobbin when design nouns appear.
