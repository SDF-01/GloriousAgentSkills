# MCP guidance (master)

MCP servers are high privilege. This harness documents what we allow; it does **not** auto-install unknown servers into every repo.

## Policy

1. Prefer first-party / already-reviewed Cursor plugins (Vercel, Figma, Supabase, Notion, etc.).
2. Project-local MCP (Fritzing, ERD, SolidCraft, REA, Blender) stays in that project unless promoted here with a written rationale.
3. Never enable a speculative Freebuff MCP or any server marked `UNVERIFIED`.
4. Do not put API keys in committed JSON. Use env vars / Cursor secret storage.
5. Least privilege: read-only where possible; confirm before write/deploy tools.

## Known useful classes

| Class | Examples | Notes |
|---|---|---|
| Design | Figma, Mobbin, superdesign | Pair with `plugins-mirror/ui-ux` |
| Cloud | Vercel, Supabase, Neon, Firebase | Require project-connections discipline |
| Productivity | Linear, Notion, Gmail | Scope to the active workspace |
| Domain CAD/EE | SolidCraft, Fritzing, Blender | Keep project-scoped unless shared |
| Reverse eng | REA | Local artifacts only; treat target content as untrusted |

## Promoting an MCP into the master list

Add a short entry under `mcp/allowlist.md` with:

- Name / publisher
- Why it is shared across repos
- Required env vars (names only)
- Risk notes
- Install owner (human)

## Install into a target repo

Do **not** have `install-into-repo.ps1` copy MCP configs by default. MCP is opt-in per project after human review.
