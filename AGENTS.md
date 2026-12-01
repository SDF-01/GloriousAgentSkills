# Agent instructions (GloriousAgentSkills)

You are working with the **GloriousAgentSkills** public pack. Source of truth is `packs/`.

## Priorities

1. Prefer `packs/canonical/` for cross-cutting standards (security, git, testing, deployment).
2. Open `packs/domains/<domain>/ENGAGE.md` when the task matches a domain (UI, gamedev, AWS, superpowers, claude-templates).
3. Use `scripts/install-into-repo.ps1` to copy a thin slice into an app repo. Do not copy the entire library into every project.
4. Do not invent secrets, production deploy targets, or machine-local paths.
5. Run applicable tests before claiming work is complete.

## Layout

| Need | Location |
|---|---|
| Platform rules and skills | `packs/canonical/` |
| Domain playbooks | `packs/domains/*/ENGAGE.md` |
| Live Cursor tree (after sync) | `.cursor/skills/`, `.cursor/rules/` |
| Category counts | `packs/CATEGORIES.md` |
| Equip command | `.cursor/commands/equip.md` |

## Output expectations

Small diffs, honest verification, and clear reporting when checks are skipped or fail.