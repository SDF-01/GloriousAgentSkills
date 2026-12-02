# Design pack audit

Audit date: 2026-12-02. Scope: every `SKILL.md` under `packs/` on `main` at `a049a789` (3,438 files) that touches frontend, UI, design, React, Tailwind, shadcn, 3D web, accessibility, interaction, or design systems. Counts are `SKILL.md` files found by folder-name search, so they include the copies the runtime archive (`packs/runtimes/claude`) keeps of the Claude templates.

## Existing coverage before this pack

| Area | Where it lived | Files | Gap |
|---|---|---|---|
| Taste, anti-slop, landing pages | `packs/domains/ui-ux` | 39 | Strong on bold marketing looks and effects. No theory layer (hierarchy, type scale, color science, Gestalt) and no research methods |
| React | `claude-templates` (9) and runtime copies (10) | 19 | Patterns and performance tips. Nothing on Server Components boundaries, Suspense as a reveal-order tool, React 19 Actions, `useOptimistic`, or the React Compiler |
| Tailwind | `claude-templates` (2), runtime copies (2), `gamedev` (1) | 5 | v3-era patterns. No v4 CSS-first config, `@theme` tokens, `@custom-variant`, container queries, or upgrade path |
| shadcn/ui | `claude-templates` (1) and runtime copy (1) | 2 | One general skill. No theming contract, registry, forms with Field, data table, or primitives guidance |
| Three.js and WebGL | `gamedev` (40), `claude-templates` (1), runtime copy (1) | 42 | Good for games. Little for websites: when 3D is justified, glTF compression pipeline, product viewers, scroll storytelling with HTML text, 3D accessibility fallbacks |
| Accessibility | `canonical` and `ui-ux` (`frontend-accessibility-standard`), `claude-templates` (2), runtime copies (2) | 6 | General checklists. No WCAG 2.2 new criteria, screen reader test script, or CI layering |
| Apple HIG, SF Symbols, Liquid Glass, Apple button design | none | 0 | Missing entirely (name matches for "hig" were gamedev "high-*" skills) |
| Interaction patterns | Scattered motion skills (`ui-animation`, `gsap`, `frontend-motion-standards`), harvested form skills | about 20 loosely related | No pattern library: Fitts, Hick, response-time limits, state matrix, undo, dialogs, toasts, drag, keyboard, command palette, view transitions, scroll-driven CSS |
| Design systems and tokens | `claude-templates` and runtime copies (`design-system-starter`, `ui-design-system`, `tailwind-design-system`), `canonical` enforcement | 9 | No DTCG token format, Style Dictionary pipeline, governance and semver, visual regression, Figma handoff |
| Art direction and design movements | none beyond taste skills | 0 | No Bauhaus, Swiss Style, Albers, composition, brutalism, generative art, editorial |
| Architecture principles for UI | none | 0 | No Vitruvius, Alexander, Lynch, Brand, Rams |
| Human-centered design | `claude-templates` and runtime copies (`ux-researcher-designer`) | 2 | No ISO 9241-210 process, interviews, usability testing, heuristic evaluation, JTBD, journey maps, deceptive patterns, UX metrics |

## Decision

Create a new domain `packs/domains/design/` instead of renaming or rewriting `ui-ux`. The existing `ui-ux` skills are kept as is and cross-referenced from the new router; the gamedev Three.js skills stay where they are and the new `3d-web/` sub-pack is website-focused.

## What this pack adds

141 `/gas-design-` skills: 2 top-level (`gas-design-start`, `gas-design-critique`) and 11 sub-packs: react 12, shadcn 8, tailwind 8, gui-visual 13, apple-hig 10, interaction 32, 3d-web 14, art-design 10, architecture-design 8, human-centered 14, design-systems 10.

## Method and checks

- Every skill has a workflow, code where relevant, pitfalls or rules, a `## Checklist`, and a `## Sources` section.
- Every cited URL was fetched with curl on 2026-12-02 and returned HTTP 200. Sites that block automated fetches (some publishers, ISO, Britannica, MoMA) were replaced with reachable references (Tate, W3C, Wikipedia, publisher pages that load).
- API claims were checked against the official docs (React 19 hooks, Tailwind v4 directives, shadcn CLI and registry, Apple HIG buttons and materials, SwiftUI glass and button styles). Version-sensitive details tell the agent to read the installed version's docs.
- `validate_pack.py` enforces names, command files, router listings, links, checklist, sources, em dashes, and `docs/DESIGN.md` freshness.

## Known limits

- HIG pages change with each OS release. Liquid Glass guidance reflects the 2025 design language as published on 2026-12-02.
- Wikipedia is cited for historical and theory overviews where the primary publisher blocks automated checks. Primary books are named in the text.
