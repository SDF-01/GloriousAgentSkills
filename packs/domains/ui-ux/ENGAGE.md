# UI / UX domain

Domain pack for Agent Dev Ops. Open skills from `skills/` when signals match.

## Engage when

- User mentions UI, UX, landing, layout, component visual, Mobbin, Figma, design system
- User wants **pop / viral / DTC / social-ad / bold launch** marketing sites
- Editing app/**, components/**, *.tsx presentation code

Start with `ui-ux-pro-max` or `ui-design`, then Mobbin/Figma/superdesign when available.

For **scroll-stopping / social-ad / pop** landings, start with `viral-pop-landing`, then layer `bold-launch` or `typeui-bold`, `landing-page-design`, `finesse-ui`, and `frontend-atlas` for effects.

## Skills

### Core (existing)

| Skill | Description |
|---|---|
| `frontend-accessibility-standard` | Semantic markup, keyboard, focus, contrast, SR |
| `frontend-component-architecture` | Small composable typed components |
| `frontend-design` | Distinctive production-grade frontend |
| `frontend-design-system-enforcement` | Existing tokens/primitives first |
| `frontend-motion-standards` | Motion for clarity and hierarchy |
| `frontend-responsive-design-standard` | Mobile/tablet/desktop layouts |
| `frontend-ui-component-research` | Research approved UI libraries |
| `superdesign` | Superdesign canvas workflows |
| `ui-component-design` | Component pattern research |
| `ui-design` | Design tokens / system toolkit |
| `ui-ux-pro-max` | UI/UX pro max search + design system |

### Pop / bold / landing (ingested)

| Skill | Description |
|---|---|
| `viral-pop-landing` | DTC / Meta-ad continuity, packshot heroes, sticky CTA |
| `bold-launch` | Saturated canvas, oversized condensed type, one proposition |
| `typeui-bold` | Dark #111 scoreboard energy, Archivo Black, cerulean/teal |
| `bold-designs` | Anti-generic / bold-over-safe principles |
| `landing-page-design` | Elaya conversion + visual system |
| `landing-page-ui` | Quegenx marketing site motion/structure |
| `finesse-ui` | High-craft brand spectacle vs product UI |
| `frontend-atlas` | GOATED effects cookbook (motion, scroll, shaders) |
| `tactile-ui` | Craft motion, OKLCH, anti-slop polish |
| `awesome-frontend-design` | AFD router + presets |
| `afd-static-sites` / `afd-motion` / `afd-*` | AFD direction, motion, themes, review |
| `social-canvas` / `warm-commerce` / `narrative-pitch` / `gallery-focus` | build.host visual systems |
| `design-taste` | Taste / anti-slop judgment |
| `anti-slop` / `anti-slop-ui` / `anti-slop-copy` | Kill AI-generic UI and copy |
| `ui-animation` / `gsap` / `modern-css` / `color-system` | Motion and CSS craft |
| `figma-designer` | Figma-oriented design skill |

## Layout

```text
packs/domains/ui-ux/
  ENGAGE.md
  skills/     # flat index (junctions into vendor)
  rules/
  agents/
  vendor/     # upstream + ado-authored trees
```

## Vendor provenance

| Vendor folder | Upstream |
|---|---|
| `elayadesign-ai-design-skills` | github.com/elayadesign/ai-design-skills |
| `HocVoNgThai-awesome-frontend-design` | github.com/HocVoNgThai/awesome-frontend-design |
| `mouse-lin-finesse-skill` | github.com/mouse-lin/finesse-skill |
| `flash-hero-GOATED-UI-SKILL` | github.com/flash-hero/GOATED-UI-SKILL |
| `jaxels1-tactile-ui` | github.com/jaxels1/tactile-ui |
| `erphq-design-skills` | github.com/erphq/design-skills (Bold Launch et al.) |
| `Quegenx-agent-skills` | github.com/Quegenx/agent-skills (selected web-ui only) |
| `ado-authored/` | Local: `viral-pop-landing`, `typeui-bold`, `bold-designs` |

Re-link after vendor updates: `scripts/ingest-pop-ui-skills.ps1 -Force` then `scripts/sync-cursor-live.ps1`.
