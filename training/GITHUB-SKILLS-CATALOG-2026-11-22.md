# GitHub Cursor skills/rules catalog (research)

Date: 2026-11-22  
Status: **discovery only** (not installed). Review via skill-trust workflow before any install.  
Mapped to Software Projects domains: UI/UX, web, Rust/game engines, 3D, CAD-adjacent, agent efficiency, AWS/backend, RE/electronics.

## Meta packs (start here)

| Repo | Stars | Why |
|---|---:|---|
| [PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules) | 41k | Large curated `.mdc` rules (frontend, Rust, styling, frameworks) |
| [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) | 37k | 1000+ agent skills index (Cursor-compatible); Next/FastAPI pointers |
| [anthropics/skills](https://github.com/anthropics/skills) | 199k | Official Agent Skills public repo |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 35k | Official Vercel agent skills |
| [obra/superpowers](https://github.com/obra/superpowers) | 324k | Superpowers framework (local plugin already mirrored) |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | 309k | Large agent harness (skills, memory, security); Cursor-compatible; review before install |
| [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | 152k | `/graphify` skill: codebase → local knowledge graph |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | 120k | Production engineering skills pack (multi-IDE) |
| [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) | 80k | Claude Skills awesome-list; many entries portable to Cursor `SKILL.md` |
| [spencerpauly/awesome-cursor-skills](https://github.com/spencerpauly/awesome-cursor-skills) | 898 | Curated Cursor skills list (UI stack, Vercel React, shadcn, RN) |
| [sanjeed5/awesome-cursor-rules-mdc](https://github.com/sanjeed5/awesome-cursor-rules-mdc) | 3.6k | Awesome list of `.mdc` rule files |
| [blefnk/awesome-cursor-rules](https://github.com/blefnk/awesome-cursor-rules) | 84 | Frontend-focused rules (Next 15, React 19, Tailwind 4, shadcn) |
| [bergside/awesome-design-skills](https://github.com/bergside/awesome-design-skills) | 3.8k | DESIGN.md / SKILL.md design skills index |
| [tw93/Waza](https://github.com/tw93/Waza) | 7.6k | Engineering-habit skills for Claude/Codex/Cursor |
| [jnMetaCode/superpowers-zh](https://github.com/jnMetaCode/superpowers-zh) | 8.6k | Chinese-enhanced Superpowers port (multi-tool) |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | — | Unreal, Godot, Unity, Three.js/web engines, Bevy, workflows |
| [LLMSecurity/awesome-agent-skills-security](https://github.com/LLMSecurity/awesome-agent-skills-security) | 291 | Skill-ecosystem attack/defense checklist; read before community installs |

Pass note ([efficient agentic packs](f9d86adf-1d73-4070-9125-61ffe2b0cfaf)): nothing installed; prefer file-by-file review over bulk installers.

## UI / UX / design

| Repo | Stars | Why |
|---|---:|---|
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 153k | UI/UX design intelligence skill (matches your local `ui-ux-pro-max`) |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 115k | Design vocabulary / anti-slop critique for coding agents |
| [plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills) | 3.2k | Design-system skills + WCAG gates for Cursor/Claude/Codex |
| [carmahhawwari/ui-design-brain](https://github.com/carmahhawwari/ui-design-brain) | — | Cursor skill: 60+ UI component patterns |
| [aladicf/better-web-ui](https://github.com/aladicf/better-web-ui) | 53 | Frontend design skill library for agents |
| [serafimcloud/21st](https://github.com/serafimcloud/21st) | 5.6k | shadcn marketplace + Cursor rules for design-engineer UI |
| [roedyrustam/vibes-plug](https://github.com/roedyrustam/vibes-plug) | 129 | Multi-agent Cursor skill swarm (design-system-architect, etc.) |
| [oceanbase/oceanbase-design](https://github.com/oceanbase/oceanbase-design) | 53 | Design system + Figma code-connect Cursor skills |
| [MengTo/Skills](https://github.com/MengTo/Skills) | — | Designer/builder skills (anti-slop UI, landing workflows) |
| Local already: `plugins-mirror/ui-ux` | — | Prefer first; already mirrored |

UI sweep note ([GitHub UI UX skills](a20e1787-1b0b-4e33-86c2-f3fa1ebbfdae)): no Mobbin-branded Cursor skill repo found; closest pattern libraries are ui-ux-pro-max and the design-skill awesome lists.

Also listed in awesome-ai-tools-for-ui: Impeccable, Anthropic frontend-design, Refactoring UI skill, Taste skill, Hallmark, Swiss Design System (verify each before install).

## Efficient agentic development

| Repo | Why |
|---|---|
| [TashanGKD/tashan-cursor-skills](https://github.com/TashanGKD/tashan-cursor-skills) | Large skills+rules+subagents pack (review carefully; high surface area) |
| [Asymmetric-al/core](https://github.com/Asymmetric-al/core) | Rigorous agent workflows (`p3-mode`, TDD, interrogate) via `.cursor/skills` |
| [Pluviobyte/jiepi-skill](https://github.com/Pluviobyte/jiepi-skill) | Audit skill usage across Codex/Claude/Cursor |
| [dotdc/cursor-workshop](https://github.com/dotdc/cursor-workshop) | Learn Cursor skills via guided quests |
| [obra/superpowers-marketplace](https://github.com/obra/superpowers-marketplace) | Curated marketplace for superpowers plugins/skills |
| [x-cmd/x-cmd](https://github.com/x-cmd/x-cmd) | Shell tooling layer for agents (DevOps/CLI adjacent) |
| Local: Agent Dev Ops harness + Agent Master + Superpowers mirror | Already your control plane |

### Next.js / FastAPI / AWS (portfolio-shaped)

| Domain | Prefer | Notes |
|---|---|---|
| Next / web | PatrickJS `nextjs*`, blefnk, [Nutlope/hallmark](https://github.com/Nutlope/hallmark), [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Hallmark/taste fight generic UI; already have local ui-ux mirror |
| FastAPI / Python | PatrickJS `fastapi*` / `python-fastapi*`; VoltAgent indexes | Cherry-pick `.mdc`, do not bulk-copy |
| AWS / DevOps | Local AWS skills in `plugins-mirror/user-skills`; ECC as harness reference | No dominant trusted AWS Cursor pack; avoid random `devops-aws-expert` forks |
| RE | [Wholiver/metis-reverse](https://github.com/Wholiver/metis-reverse) only after MCP audit | Prefer local REA MCP; skip swarm RE packs |
| Fritzing / SolidCraft / Habblaud / training sims | **No strong public packs** | Keep first-party MCP, Engawa rules, training-simulator profiles |

## Rust / Unreal / Three.js / Godot / 3D / CAD

From [GitHub Rust 3D Unreal](4b99598b-eb5a-4d0f-801f-ad331005066a) + earlier passes:

| Repo | Domain | Stars | Why |
|---|---|---:|---|
| [leonardomso/rust-skills](https://github.com/leonardomso/rust-skills) | rust | — | 265 idiomatic Rust rules; Cursor `.cursor/skills/rust-skills` |
| [Newmcpe/rust-coding-skill](https://github.com/Newmcpe/rust-coding-skill) | rust | — | Idiomatic Rust + `.cursor/rules/idiomatic-rust.mdc` |
| [tyrchen/rust-lib-template](https://github.com/tyrchen/rust-lib-template) | rust | 51 | Rust template with Cursor rules |
| [arjun988/blender-skills](https://github.com/arjun988/blender-skills) | blender | 4.6k | 94 Blender skills + MCP docs (Cursor/Claude/Codex) |
| [img2threejs/img2threejs](https://github.com/img2threejs/img2threejs) | three.js | 22k | Image → procedural Three.js agent skill |
| [scottstts/Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills) | three.js | 1k | Graphics/effects Three.js skill pack |
| [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills) | three.js | — | 24 Three.js / R3F / WebGPU / XR skills |
| [chongdashu/unreal-mcp](https://github.com/chongdashu/unreal-mcp) | unreal | 2.1k | Unreal MCP + `.cursor/rules` (high privilege) |
| [flopperam/unreal-engine-mcp](https://github.com/flopperam/unreal-engine-mcp) | unreal | 1.1k | UE MCP + Cursor rules (audit ownership) |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | unreal/godot/three.js | — | UE/Godot/Unity/web-engine skills |
| [BlueBirdBack/godot-cursorrules](https://github.com/BlueBirdBack/godot-cursorrules) | godot | 119 | Godot 4.4 Cursor rules |
| [bgrenat/godot-game-dev-studio](https://github.com/bgrenat/godot-game-dev-studio) | godot | 28 | Portable Godot skills for Cursor/Claude |
| [OpenCesium/Cesium-Skills](https://github.com/OpenCesium/Cesium-Skills) | cesium/3D | 53 | Explicit `.cursor/skills` install path |
| [ModelRift/openscad-skill](https://github.com/ModelRift/openscad-skill) | cad | 34 | OpenSCAD parametric/print skill (thin public CAD market) |
| PatrickJS awesome-cursorrules | rust/blender | 41k | Includes `rust.mdc`, `blender-python-addon.mdc` (cherry-pick) |
| Local harvest: SolidCraft / SolidWorks Agent | cad | — | Prefer harvested CAD skills; SolidWorks Cursor packs were scarce |

## Portfolio extras (your Software Projects)

| Domain (your folders) | Suggested external + local |
|---|---|
| Next/web apps (Bill Tracker, Bishop, Plane Seat, …) | blefnk + spencerpauly Vercel/React skills; [link2004/cursorrules-nextjs](https://github.com/link2004/cursorrules-nextjs); local frontend pack |
| Training sims / PACAF | Keep project harvest; add little third-party |
| Fritzing / ERD MCP | Keep project-local MCP; no random EE skill packs |
| Reverse Engineer Anything | Keep REA MCP; do not auto-add offensive skill packs |
| Habblaud / Engawa | Local office rules already; no need for random “office” skills |
| AWS / backend | Your `plugins-mirror/user-skills` AWS + backend pack (dedicated FastAPI/AWS cursorrules search still thin / rate-limited) |
| Cesium / geospatial 3D | OpenCesium/Cesium-Skills if you do globe work |
| Meta agent-skills indexes | [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) (37k★), [heilcheng/awesome-agent-skills](https://github.com/heilcheng/awesome-agent-skills) (6.4k★), [LLMSecurity/awesome-agent-skills-security](https://github.com/LLMSecurity/awesome-agent-skills-security) (291★; read before installing community skills) |

## Trust gates (mandatory)

1. Do **not** `npx skills add` / copy into always-apply without review.
2. Quarantine → static read of `SKILL.md` / rules for exfil, infinite delegation, secret asks.
3. Prefer translating useful bits into Agent Dev Ops `cursor-*-pack` over wholesale install.
4. GitHub search hit rate-limit during this pass; subagent sweeps may add more rows later.

### Do not install blindly

| Item | Risk |
|---|---|
| [freellms/awesome-freellm-apis](https://github.com/freellms/awesome-freellm-apis) | Free LLM endpoints / API-key bait |
| [beilunyang/vscode-cursor-rules](https://github.com/beilunyang/vscode-cursor-rules) | Auto-pulls remote rules (supply chain) |
| [XD3an/awesome-ai-coding-all-in-one](https://github.com/XD3an/awesome-ai-coding-all-in-one) | Claims automatic sync from upstream |
| [roedyrustam/vibes-plug](https://github.com/roedyrustam/vibes-plug) | Large MCP + swarm skills; high blast radius |
| Remote `curl …/SKILL.md` install patterns | Unauthenticated fetch = easy tampering |
| “Detect all assistants and install” CLIs | Cross-tool auto-install without review |

## Suggested next installs (only after you approve)

1. Sample rules from PatrickJS (Rust + one frontend FastAPI/Next stack), not the whole tree.
2. `cesartevisual/threejs-skills` if Three.js work is active.
3. Selected Unreal skills from `gamedev-skills/awesome-gamedev-agent-skills` if UE work is active.
4. Skip mega-packs (`tashan-cursor-skills`, ECC wholesale, vibes-plug) until reviewed file-by-file.
5. Optional design polish: hallmark / taste-skill as quarantined reads only.
