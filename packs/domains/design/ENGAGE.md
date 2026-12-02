# Design domain

Use for frontend and product design work that needs real design theory, not just a component: React and shadcn/ui architecture, Tailwind systems, visual design, Apple HIG and button design, interaction patterns, 3D websites, art direction, architecture principles applied to interfaces, human-centered research and accessibility, and design systems.

## When to open this first

User mentions design theory, visual hierarchy, typography, type scale, color palette, OKLCH, contrast, spacing, grid, Gestalt, React component design, Server Components, Suspense, shadcn, shadcn registry, Tailwind v4, design tokens, dark mode, Apple HIG, Human Interface Guidelines, Liquid Glass, SF Symbols, Apple-style buttons, interaction design, microinteractions, Fitts's law, forms, validation, dialogs, toasts, drag and drop, command palette, motion, springs, view transitions, scroll-driven animation, Three.js, React Three Fiber, WebGPU, glTF, 3D website, art direction, Bauhaus, Swiss Style, brutalism, moodboard, Vitruvius, pattern language, wayfinding, Dieter Rams, human-centered design, usability testing, heuristic evaluation, WCAG 2.2, screen readers, inclusive design, dark patterns, UX metrics, Storybook, visual regression, or a design-system audit.

The older taste and landing-page skills stay in `packs/domains/ui-ux/ENGAGE.md` (anti-slop, bold landing pages, frontend-atlas effects). Game-specific Three.js skills stay in `packs/domains/gamedev/ENGAGE.md`. Hot-path code tuning stays in `packs/domains/coding/ENGAGE.md`.

Invoke a skill with `/gas-design-<topic>`. The command file is `.cursor/commands/gas-design-<topic>.md`. The skill folder and frontmatter `name` are the same string without the slash.

## Load order

1. This file, then `gas-design-start` to read the existing stack and design system. Teammates new to the pack: `GETTING-STARTED.md`.
2. One sub-pack router from the table below. Open one or two skills from it, not the whole sub-pack.
3. Theory before pixels when the problem is unclear: `human-centered/ENGAGE.md` (research and testing) or `gui-visual/ENGAGE.md` (hierarchy, type, color).
4. Build with the stack's own sub-pack: `react/`, `shadcn/`, `tailwind/`, `3d-web/`.
5. Accessibility is not a final step: open `gas-design-hcd-wcag` while designing.
6. Before shipping: `gas-design-critique`.

## Top-level skills

| Skill | Use when |
|---|---|
| `gas-design-start` | Starting any frontend or design task in an existing app |
| `gas-design-critique` | Reviewing a finished screen or PR for design quality before shipping |

## Sub-packs

| Router | Covers |
|---|---|
| `react/ENGAGE.md` | Component boundaries, state, effects, Server Components, Suspense, forms with Actions, composition, accessible widgets, Motion, transitions, testing |
| `shadcn/ENGAGE.md` | shadcn/ui setup, theming, registries, customization, forms, data tables, primitives, blocks and charts |
| `tailwind/ENGAGE.md` | Tailwind v4 setup, theme tokens, responsive and container queries, state variants, class management, dark mode, typography, motion |
| `gui-visual/ENGAGE.md` | Visual hierarchy, type scale and pairing, color theory, OKLCH, contrast, spacing, grids, Gestalt, icons, elevation, data viz, dark themes |
| `apple-hig/ENGAGE.md` | HIG principles, Apple button design, Apple-quality web buttons, SF Symbols, typography, Liquid Glass and materials, layout, navigation, motion and haptics, accessibility |
| `interaction/ENGAGE.md` | 32 interaction patterns and laws: Norman, Fitts, Hick, response time, states, microinteractions, forms, validation, dialogs, popovers, toasts, navigation, search, command palette, drag, gestures, keyboard, motion, springs, view transitions, scroll, onboarding, tables, wizards, pagination, carousels, microcopy |
| `3d-web/ENGAGE.md` | 3D strategy, Three.js, R3F, drei, PBR lighting, glTF pipeline, shaders, WebGPU and TSL, post-processing, performance, scroll scenes, physics, accessibility, product viewers |
| `art-design/ENGAGE.md` | Art direction, design movements, Swiss Style, Bauhaus, Albers color, composition, brutalism, generative art, editorial layout, moodboards |
| `architecture-design/ENGAGE.md` | Vitruvian triad, pattern languages, form follows function, proportion, wayfinding, shearing layers, Rams's principles, spatial rhythm |
| `human-centered/ENGAGE.md` | HCD process, research planning, interviews, usability testing, heuristic review, cognitive load, mental models, Jobs to Be Done, journey maps, WCAG 2.2, screen readers, inclusive design, deceptive patterns, UX metrics |
| `design-systems/ENGAGE.md` | Audit, tokens, token pipeline, component APIs, Storybook, visual regression, theming, governance, Figma handoff, accessibility CI |

## Rules for every skill here

- Stay in the project's existing design system. Extend it; do not add a second one.
- Cite and follow official docs (React, Tailwind, shadcn, Apple, W3C). Read the installed version's docs when an API call fails instead of guessing.
- No em dashes in pack text. Each skill ends with a checklist and a Sources section of verifiable references.
- Check the pack: `python3 packs/domains/design/validate_pack.py`.
