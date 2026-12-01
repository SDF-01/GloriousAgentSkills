# Gamedev domain

Domain pack for Agent Dev Ops. Open skills from `skills/` when signals match.

## Engage when

- User mentions game, Unity, Unreal, Godot, Roblox, Three.js, Phaser, Ebitengine, gameplay, VFX, level design, game audio, HUD, GDD, game theme, balance, systems design, narrative design, core loop, pillars
- Working under a Game Dev / Labyrinth / SpiritWish style repo
- Files like `*.unity`, `*.uasset`, `*.gd`, `*.tscn`, `project.godot`, Phaser/Three.js game entrypoints

Prefer engine-specific skills (`godot-*`, `unity-*`, `unreal-*`, `roblox-*`, `phaser-*`) over generic illustration packs when the stack is known. Prefer design-discipline skills (`core-loop-*`, `gdd-*`, `*-design`, `balance*`) over engine shipping when the ask is GDD, mechanics, balance, theme, or systems.

## Start here (design / systems / ship)

| Need | Skills |
|---|---|
| Vision / pillars / pitch | `game-vision-architect`, `design-pillars-architect`, `high-concept-pitch-writer`, `game-themes`, `game-designer` |
| GDD / docs / coherence | `gdd-author`, `game-design-document`, `design-coherence-engine`, `review-all-gdds`, `design-review`, `propagate-design-change` |
| Core loop / rules / systems | `core-loop-designer`, `rules-formalizer`, `systems-interaction-mapper`, `game-systems-design`, `systems-design`, `mechanic-design` |
| Balance / economy / progression | `game-balance-analyst`, `balance`, `balance-check`, `economy-progression-designer`, `game-economy-design`, `progression-design`, `progression-systems`, `skill-progression-trees` |
| Level / encounter / space | `level-encounter-planner`, `scouten-level-design`, `level-design`, `team-level`, `map-systems`, `author-game-levels` |
| Narrative / world / quest | `narrative-systems-designer`, `narrative-design`, `game-world-narrative-design`, `quest-narrative-coherence`, `team-narrative`, `character-design-narrative`, `game-storytelling` |
| Genre specialists | `board-game-design`, `card-game-design`, `combat-design`, `puzzle-design`, `tabletop-rpg-design`, `deckbuilder-roguelike`, `galgame-master`, `weapon-design`, `creature-design` |
| Player experience / playtest | `player-experience-modeler`, `playtest-protocol-designer`, `playtest-report`, `design-lenses`, `ux-design` |
| Scope / prototype / slice | `prototype-scope-definer`, `scope-feature-prioritizer`, `scope-check`, `prototype`, `quick-design`, `vertical-slice`, `game-architect` |
| Theme, tone, HUD | `game-themes`, `game-sequencing`, `game-hud-panels`, `game-ui-design`, `ui-ux-systems-designer`, `team-ui` |
| Feel / juice | `game-feel`, `vg-game-feel`, `flxn-game-feel`, `vfx` |
| Web / Unity / Godot / Unreal / mobile | `web-game-architecture`, `phaser-*`, `new-unity-project`, `godot4-gdscript`, `unreal-cpp-gameplay`, `android-game-ship`, `ios-game-ship` |
| Re-ingest vendors | `scripts/ingest-gamedev-skills.ps1` (see `GAMEDEV-INGEST.md`) |

## Skills (578)

| Skill | Description |
|---|---|| `3d-cloth-material` | Build convincing woven cloth in Three.js, with a thread-level weave normal map, sheen and anisotropic highlights, fol... |
| `3d-construction-sequence` | Animate existing Three.js architecture or equipment assembling from a structural wireframe into finished solids. Use ... |
| `3d-falling-leaves` | Build recognizable falling leaves in world space using instanced geometry, independent tumble, coupled sideways drift... |
| `3d-four-seasons` | Add coordinated spring, summer, fall, and winter states to a 3D scene, blending foliage, sunlight, sky, ground materi... |
| `3d-harbour-water` | Build sheltered waterfronts in Three.js with depth-aware reflections of docks and signs, rain rings, boats that ride ... |
| `3d-high-poly-models` | Create or integrate highly detailed 3D models with smooth silhouettes, shaped surfaces, believable bevels, and close-... |
| `3d-high-resolution-textures` | Build sharp, physically coherent high-resolution materials for 3D rendering with appropriate PBR maps, texel density,... |
| `3d-kasumidera-ultra-realism` | Build or art-direct walkable Three.js environments in Kasumidera’s painterly ultra-realism style. Use for warm weathe... |
| `3d-metal-material` | Build hyperrealistic PBR metal in Three.js: steel, brass, gold, copper and iron as true conductors (metalness 1, meas... |
| `3d-modular-buildings` | Model human-scale buildings for a real-time 3D environment. Use for believable streets, waterfront districts, modular... |
| `3d-orbit-inspect-demo` | Make a 3D object lean around on hover and open a full inspect view on click. Hover is a damped, bounded camera lean; ... |
| `3d-paper-material` | Build a paper sheet in Three.js that reads as paper up close — washi, cotton rag or kraft with baked fibre and tooth ... |
| `3d-retina-resolution` | Render a 3D canvas sharply on Retina and HiDPI displays, including explicit 200 percent resolution, synchronized rend... |
| `3d-sky-background` | Create a camera-correct sky background for a 3D scene with a procedural atmosphere or panorama, horizon haze, aligned... |
| `3d-sky-rays` | Add sun shafts and crepuscular rays to a Three.js or equivalent 3D scene, using scene occlusion, a projected sun posi... |
| `3d-survey-scan` | Add a replayable world-space survey pulse to an existing Three.js scene. Use for a cyan scanner that briefly traces m... |
| `3d-ultra-realistic-water` | Build an ultra-realistic open ocean in Three.js with a deep-water Gerstner spectrum shaded per pixel from analytic de... |
| `3d-underwater-god-rays` | Add volumetric underwater god rays to a Three.js scene, marching one drifting swell field along every view ray at hal... |
| `3d-virtual-tour` | Build guided and interactive virtual tours through a 3D environment with authored camera paths, room and floor-plan n... |
| `3d-wood-lighting-scorecard` | Light carved wood in a dark room in three.js, with procedural grain and pores, one warm key through a window, soft sh... |
| `3d-wood-material` | Build convincing timber for Three.js as one procedural MeshPhysicalMaterial with growth rings, cathedral figure, pore... |
| `action-3d` | Make a 3D action game hold up: enemies and bots that reach, recover and read, bosses that telegraph, first-person wea... |
| `add-mouse-driven-orbit` | Add restrained mouse-driven orbit and parallax depth to a Three.js hero by damping one pointer target and splitting i... |
| `add-shader-cursor-trail` | Add the Shaders WebGPU mouse effect used for the Tidal Commons hero: a white twinkling halftone cursor trail driven b... |
| `ado-android-game-ship` | - Ship games on Android: Capacitor/Cordova wrappers, native Kotlin/Java activity, Unity/Godot Android export, touch i... |
| `ado-game-hud-panels` | - Design and implement game HUD panels, inventories, skill trees, dialog boxes, pause menus, and layered UI. Use for ... |
| `ado-game-logic-architecture` | - Structure game logic: loops, state machines, ECS/components, events, saves, and deterministic simulation. Use for g... |
| `ado-game-sequencing` | - Design beat maps, tutorials, mission sequences, cutscene timing, and onboarding flows. Use for level order, difficu... |
| `ado-game-themes` | - Choose and lock a game theme (setting, tone, fantasy rules, visual/audio pillars, player fantasy). Use when the use... |
| `ado-ios-game-ship` | - Ship games on Apple platforms: iOS/iPadOS Capacitor or native, Unity/Godot iOS export, Game Center, safe areas, App... |
| `ado-web-game-architecture` | - Architecture for browser games: game loop, input, asset loading, audio, networking, and UI shell. Use for Phaser, T... |
| `aesthetic-direction-framework` | Define the sensory identity of a game — how it looks, sounds, and feels in service of the vision and pillars. The bri... |
| `agency-grid-layout-minimal` | Create a minimal agency design system with a disciplined editorial grid, oversized typography, quiet uppercase utilit... |
| `ai-behavior-trees-utility-ai` | Build a production behavior-tree runtime (Blackboard, action/condition leaves, sequence/selector/parallel composites,... |
| `ambient-section-particles` | Add a restrained particle atmosphere inside one section with configurable shapes, density, gravity, wind, sway, rotat... |
| `android-game-ship` | - Ship games on Android: Capacitor/Cordova wrappers, native Kotlin/Java activity, Unity/Godot Android export, touch i... |
| `animate-procedural-birds` | Build and animate a small bird in Three.js with a recognizable species silhouette, folding wings, independent head an... |
| `animated-spritesheets` | Generate a character's animation frames (idle, run, attack, death…) as one labeled pose board, then slice, key and pa... |
| `animation` | Make 2D sprite animation read well: frame budgets per clip, timing and spacing, cancel windows, smears, secondary mot... |
| `animation-on-scroll` | Create an on-scroll animation trigger using IntersectionObserver with Tailwind-friendly animation classes and keyfram... |
| `animation-systems` | Use when designing or implementing product-grade web motion like Stripe, Linear, Apple, and Vercel. Covers motion pri... |
| `art-bible` | Author the Art Bible — visual identity gating asset production. Run before /map-systems. |
| `article-prompts-to-skills` | Convert an article, tutorial, or prompt pack into focused reusable AgentSkills, one independent capability per skill,... |
| `aseprite` | Parse Aseprite files (.ase/.aseprite) — layers, cels, tags, slices, palettes, tilesets — into JSON, durations and bou... |
| `ask-me` | Interview the user about a fuzzy game idea, one question at a time, until it is build-ready. Skip when they already k... |
| `asset-pipeline` | Audit 2D game art on disk: validate an asset manifest against PNGs, probe sprite sheets and tilesets for occupied fra... |
| `atmosphere-background` | Create a dark atmospheric background with drifting vertical light folds, screen-blended glow, and a concentrated lumi... |
| `audio` | Give a browser game its sound: a sound effect, music or voice line is generated with `vg generate sound/music/speech`... |
| `audio-design` | Implement game audio practice — bus/mixer architecture and gain in decibels, ducking (sidechain), adaptive/dynamic mu... |
| `audit-ai-design-slop` | Audit websites, apps, screenshots, mockups, and design code for harmful AI-design clichés, generic generated defaults... |
| `audit-reference-originality` | Audit a website or digital experience against its supplied source references for originality and plagiarism risk. Use... |
| `audit-verify-explain-grade-5` | Audit work, verify claims with concrete evidence, and explain the result in simple grade-5 language. Use when the use... |
| `aura-asset-images` | Use when you need high-quality stock-style images from Aura Assets (aura.build/assets) similar to Unsplash for design... |
| `author-game-levels` | Author or revise readable, flat-world Three.js game levels. Use for movement and camera routes, collision and navigat... |
| `background-grid-webgl` | Create a perspective WebGL background grid with fading lines, subtle particle haze, slow forward drift, and gentle ca... |
| `balance` | Tune a game to be fair and engaging - define balance goals, identify tuning knobs, compare options with spreadsheets ... |
| `balance-check` | Find balance outliers, broken progressions, degenerate strategies, economy imbalances in formulas and data. 'Check ga... |
| `beam-glow-states` | Create React loading, processing, selected, current, focus, and pressed states with the border-beam package's animate... |
| `beautiful-shadows` | Apply exact Tailwind arbitrary shadow utilities for polished, layered neutral elevation. Use when compact cards, cont... |
| `bevy-ecs` | Structure a Bevy app around its Entity Component System: build the App with plugins, define Component/Resource types,... |
| `blender-export-to-engine` | Exports models from Blender with the correct per-engine settings in one command - .glb for Godot and web, .fbx tuned ... |
| `blender-scene-audit` | Audits a Blender scene or .blend file for game-engine readiness and reports problems as JSON - unapplied or negative ... |
| `blue-cloudy-clean-modern` | Create a clean modern design system with a luminous blue sky atmosphere, soft drifting cloud light, minimal white fra... |
| `blue-laser-clean-glass-layout` | Create a clean dark glass layout system with a thin blue laser atmosphere, frosted premium shells, and polished dashb... |
| `board-game-design` | Designing tabletop games - from core mechanics to manufacturing, from prototyping to KickstarterUse when "board game,... |
| `book-serif-index` | Create an archival book-reader design system with serif-led pages, mono index navigation, aged paper surfaces, margin... |
| `brainstorm` | Divergent ideation and option-generation engine that breaks LLM mode collapse using symmetry-breaking algorithms and ... |
| `bright-green-tech-system-webgl` | Create a bright-green technical design system with structured split layouts, hard-framed dark surfaces, mono utility ... |
| `browser-video-recording` | Create polished 60 fps 4:3 4K browser screen-recording style videos from Codex in-app browser captures, with browser-... |
| `build-3d-character-selector` | Make an original 3D cast from identity and full-body references, prepare textured GLBs for the browser, and build a f... |
| `build-awwwards-quality-sites` | Art-direct and implement distinctive, motion-rich marketing, editorial, portfolio, and landing websites with original... |
| `build-daily-inspiration-sites` | Turn a completed daily UI inspiration capture into exactly five original landing-page builds, one per separate Codex ... |
| `build-game-audio-feedback` | Design or implement responsive audio feedback for a Three.js or web game. Use for action sounds, combat layers, music... |
| `build-game-camera-controls` | Implement or tune Three.js game cameras. Use for isometric framing, follow behavior, orbit/zoom limits, occlusion, lo... |
| `build-game-changelog` | Design, implement, backfill, audit, and release in-game changelogs with contiguous versioning, deployment provenance,... |
| `build-game-inventory` | Build or repair game inventory, loot, equipment, tooltips, drag-and-drop, persistence, and progression systems. Use f... |
| `build-game-map-editor` | Build, extend, or audit production-linked browser map editors for Three.js and isometric games. Use when Codex needs ... |
| `build-game-monster-system` | Build, integrate, audit, or refactor rigged monsters for Three.js and web action games. Use for monster asset contrac... |
| `build-gtk` | - Builds graph tools with Unity Graph Toolkit (GTK) on 6.6+, state machines on 6.7+, and importers for runtime assets... |
| `build-hybrid-game-assets` | Plan, create, integrate, or audit a hybrid asset pipeline for a Three.js or web game. Use when choosing among importe... |
| `build-interactive-particle-trail` | Build a cursor or touch particle interaction that emits by distance along the traveled segment into a recycled GPU po... |
| `build-isometric-arpg` | Build or extend a playable isometric action RPG in Three.js, React, or similar web technology. Use for game-loop arch... |
| `build-lens-raindrops` | Add camera-space water drops, rain on glass and windshield beads that bend the live scene. Use for a rain-soaked driv... |
| `build-live-game` | Builds and operates a live game backend on Unity Gaming Services. Make sure to use this skill when the user wants sig... |
| `build-mobile-threejs-games` | Build, tune, or test a Three.js game for mobile web. Use for touch movement, action controls, target selection, touch... |
| `build-multiplayer-game` | - Builds Unity online multiplayer, from matchmaking to gameplay sync. Make sure to use this skill when the user asks ... |
| `build-point-cloud-scan` | Build animated 3D scans from actual mesh topology in Three.js or WebGL. Use for a city survey pulse, a staged constru... |
| `build-rigged-game-assets` | Create, integrate, or audit production-ready rigged 3D characters and monsters with a main model, skeleton, animation... |
| `build-threejs-enemy-systems` | Build or refactor reusable, data-driven enemy archetype and moveset systems for Three.js action games. Use for enemy ... |
| `build-threejs-scroll-worlds` | Build rich, scroll-controlled real-time Three.js experiences as one persistent 3D world whose camera, lighting, atmos... |
| `build-ultra-realistic-game-interiors` | Build or refine photoreal, walkable first-person interiors in Three.js. Use for the worn cyberpunk look of Nocturne H... |
| `build-vesperfall-review-assets` | Build truthful Vesperfall asset-library review pairs from transparent PNG references and live Three.js, FBX, or img2t... |
| `build-wireframe-scan-reveal` | Reveal Three.js geometry with an expanding world-space scan whose wire cage leads the solid surface, then burns away.... |
| `camera-systems` | Build game cameras that feel good — 2D follow with a deadzone, look-ahead, smoothing, and level-bounds clamping; 3D t... |
| `capacitor-ios` | Ship a Three.js + Vite app on Capacitor iOS: GLTF loading, animation UI, OrbitControls touch mapping, Swift Package M... |
| `card-game` | Build a card game: card data, deck/hand/discard zones, draw/shuffle/reshuffle, a turn structure, |
| `card-game-design` | World-class expertise in TCG/CCG design, resource systems, and metagame balanceUse when "card game design, TCG design... |
| `card-grass` | Use when a large terrain needs ground cover (meadow, hill grass, snow tufts) that reads well from a road or a walking... |
| `character-camera` | First-person look and third-person orbit cameras for a walking character in Three.js 0.187.0, with drag or pointer-lo... |
| `character-design` | Create consistent characters with `vg generate`: reference and expression sheets, outfit variants, identity-preservin... |
| `character-design-narrative` | - Covers designing game characters: NPCs, companions, antagonists, player avatars, character bibles and branching dia... |
| `character-input` | Keyboard actions and pointer look for a character controller in the browser: rebindable action map, edge-triggered pr... |
| `character-kit` | Put a playable walking character into any Three.js 0.187.0 WebGPU scene. Use when a scene, game or simulation needs a... |
| `character-model` | A procedural blocky humanoid for Three.js 0.187.0 WebGPU, built from boxes with hip, knee and shoulder joints, with a... |
| `character-walking` | Walking, running, crouching and jumping on a physics capsule in Three.js 0.187.0 with Jolt 1.1.0. Use when a characte... |
| `cinematic-gsap-lenis-motion-system` | Create premium cinematic web motion systems with GSAP, ScrollTrigger, and Lenis. Use for luxury editorial websites, c... |
| `cinematic-scroll-storytelling` | Create cinematic scroll-driven landing pages with Lenis smooth scrolling, GSAP ScrollTrigger, scroll-linked progressi... |
| `cinematography` | Write cinematic image and video prompts for `vg generate`: shot language, camera movement, lighting, lenses, colour g... |
| `clean-minimal-beige-light-mode` | Create a clean minimal beige light-mode design system with warm neutral shells, quiet process grids, restrained accen... |
| `cobejs` | Use when adding a lightweight interactive globe with cobe (canvas setup, markers, interaction, performance, integrati... |
| `codex-gpt-image-2-5-flare` | Generate or edit artwork with built-in Codex image gen, especially transparent PNG ornaments, game sprites, emblems, ... |
| `combat-design` | Expert in designing and implementing visceral, satisfying combat systems. Masters hitbox/hurtbox design, frame data, ... |
| `company-logos` | Use Iconify Simple Icons logos (64x64) instead of text logos. |
| `compose-a-woodland-landing-page` | Compose a Sylva-style botanical landing page as a six-chapter field guide, alternating light editorial spreads, dark ... |
| `configure-2d-pixel-perfect` | Sets up, diagnoses, and fixes pixel perfect 2D rendering with PixelPerfectCamera in URP or Built-in. Use when a retro... |
| `consistency-check` | Scan GDDs against the entity registry for cross-document conflicts. Grep-first approach targets conflicting sections,... |
| `container-lines` | Add vertical container-size guide lines with mini corner squares for precise, structured web layouts. Use when asked ... |
| `content-audit` | Audit GDD content counts against what's implemented — planned vs built. |
| `control-camera-lenses` | Add photographic focal length, sensor fit, subject tracking and depth-aware shallow focus to a Three.js scene. Use fo... |
| `core-loop-designer` | Define the fundamental action cycle — what the player does repeatedly and why it stays engaging. The heartbeat of the... |
| `corner-diagonals` | Apply diagonal-cut corners and chamfered edges to buttons, cards, panels, and container shells. Use when a design nee... |
| `corner-lasers` | Create a corner-anchored laser composition with thin beams, a bright emitter node, bloom, and atmospheric glow or fog. |
| `craft-game-floors` | Makes a Unity game playable and finished: core loop, art style, lighting, juice, sound, menus, saves, look scoring. U... |
| `create-2d-physics` | Creates and fixes Unity 2D physics in both systems, 2D Physics Core and the legacy Rigidbody 2D system. Use when the ... |
| `create-ai-avatar` | Make an AI avatar of yourself that looks and sounds like you. A HeyGen digital twin trained on a couple of minutes of... |
| `create-game-assets` | Plan, generate, source, normalize, and validate cohesive visual game assets. Use for art direction, style bibles, spr... |
| `create-game-vfx` | Create readable, performance-safe Three.js game visual effects. Use for attacks, impacts, damage feedback, status eff... |
| `create-tile-palette-or-rule-tiles` | Creates a 2D tile palette from sprites or textures, or makes tiles change based on their neighbours. Use when the use... |
| `create-ui` | Creates, edits, and explains Unity game and editor UI in UI Toolkit, uGUI, or IMGUI, matching the framework the proje... |
| `create-xr` | - Sets up a Unity project for XR. Use when user asks for XR, OpenXR, Quest graphics or XR rig. |
| `creature-design` | Designing anatomically plausible, visually distinctive creatures that communicate threat, personality, and role throu... |
| `css-alpha-masking` | Apply CSS alpha masking with linear-gradient for horizontal or vertical edge fades (mask-image and -webkit-mask-image... |
| `css-border-gradient` | Apply subtle gradient-border treatments for premium web surfaces. Use when cards, pricing panels, nav bars, modals, b... |
| `daily-ui-inspiration-capture` | Create a recurring daily UI inspiration capture. Use when the user asks to run, refresh, package, or validate dated U... |
| `danicat-brainstorm` | Divergent ideation and option-generation engine that breaks LLM mode collapse using symmetry-breaking algorithms and ... |
| `danicat-design-docs` | Author and manage Request for Comments (RFC) proposals and Architecture Decision Records (ADRs). Covers collaborative... |
| `danicat-deslopify` | Editorial guide and rewriting workflow for removing AI cliches, tropes, and formulaic filler from prose. Flags overus... |
| `danicat-discovery` | Scientific and procedural problem-space exploration workflow that widens the investigative aperture across any domain... |
| `danicat-double-diamond` | Universal multi-agent orchestration workflow based on the Double Diamond framework (Inception -> Discovery -> Definit... |
| `danicat-ebitengineer` | Engineering architecture and best practices for building 2D games in Go using Ebitengine (v2). Covers modular game ar... |
| `danicat-game-design` | Interactive 2D game design workflow and Game Design Document (GDD) authoring guide. Structures co-creation through on... |
| `danicat-godoctor` | Developer tooling and architectural safety rules for Go. Orchestrates high-level Go toolchain and static analysis uti... |
| `danicat-less-is-more` | Craft philosophy focused on removing clutter, cutting visual pollution, and doing one core thing at a high standard i... |
| `danicat-lyria` | Generate 44.1 kHz stereo music, full songs with lyrics, and instrumental tracks from text prompts or reference images... |
| `danicat-nano-banana` | Conversational image generation and multimodal editing with Google Nano Banana models via uv run scripts/banana.py, t... |
| `danicat-paint-studio` | Open the interactive Paint Studio canvas both inline in the chat stream and as a dockable side-pane UI Extension in t... |
| `danicat-playtest-studio` | Launch the Ebitengine 2D WASM Playtest & Visual Bug Annotation Studio UI extension in the Antigravity side pane. Use ... |
| `danicat-procedural-art` | Pure-code procedural graphics, sprite generation, and visual effects (VFX) guide for 2D games. Generates sprites, til... |
| `danicat-procedural-composer` | Pure-code procedural audio synthesis guide for sound effects (SFX) and polyphonic background music (BGM) in games. Ge... |
| `danicat-procedural-music` | Pure-code procedural music composition guide and .music DSL for polyphonic BGM in Ebitengine. Compiles 4-byte aligned... |
| `danicat-procedural-sfx` | Pure-code procedural game sound effect (SFX) synthesis engine and .sfx DSL for Ebitengine. Compiles 4-byte aligned 16... |
| `danicat-spike` | Pragmatic Agile spike workflow for retiring technical, design, or functional risk before committing to implementation... |
| `danicat-sprite-animation` | 2D sprite sheet management, frame animation sequencing, and Aseprite integration guide for games. Covers sprite grid ... |
| `danicat-sprite-design` | Guide and .sprite engine for 2D game sprites, tilesets, and frame animations in Ebitengine. Covers the two-step AI ch... |
| `danicat-swarm-coding` | Hierarchical multi-agent engineering workflow that divides multi-system codebases across a root Coordinator, domain T... |
| `danicat-vibe-game-developer` | Workflow router and orchestrator for building 2D games in Go with Ebitengine. Coordinates game design and GDD creatio... |
| `dark-blue-contrasting-clean` | Create a dark-blue clean design system with strong contrast, cobalt gradient feature blocks, crisp framed structure, ... |
| `dark-glass-clean-layout` | Create a dark glass layout system with frosted premium shells, clean multi-column workspace structure, floating data ... |
| `deckbuilder-roguelike` | 類 Slay the Spire 的卡牌構築 Roguelike 遊戲設計框架 |
| `defold-core` | Build and debug the core of a Defold game in Lua: game.project settings, collections, game objects and components, sc... |
| `deploy` | Deploy a static browser game (Vite, Phaser, Three.js, plain HTML) to vibedgames with `vg deploy`. |
| `design-action-combat` | Design, implement, tune, or test readable tactical action combat for web games. Use for attack timing, guard and dodg... |
| `design-coherence-engine` | Meta-skill that wraps the Game Design Skill Suite (21 skills, 8 tiers). Manages change propagation, coherence checkin... |
| `design-docs` | Author and manage Request for Comments (RFC) proposals and Architecture Decision Records (ADRs). Covers collaborative... |
| `design-first-ui-prompting` | Use when you need design-first, spec-driven, skimmable prompts for UI generation. Covers prompt structure, constraint... |
| `design-game-encounters` | Design, implement, tune, or test Three.js action-game encounters. Use for arena layout, enemy composition, spawn paci... |
| `design-iteration-tracker` | Track what changed, why it changed, and what the result was. Prevent circular design and build institutional memory. ... |
| `design-lenses` | Critique a game's design through Schell's lenses, MDA and systems thinking, ranking findings by severity with fixes. ... |
| `design-pillars-architect` | Distill a game vision into 3-5 actionable design pillars that constrain and guide every design decision. Pillars are ... |
| `design-review` | Reviews one design document for completeness, internal consistency, implementability, and design standards. Before ha... |
| `deslopify` | Editorial guide and rewriting workflow for removing AI cliches, tropes, and formulaic filler from prose. Flags overus... |
| `dialogue-systems` | Build branching dialogue and narrative — a node/choice graph with conditions, variables, and localization hooks — and... |
| `digital-twin` | Build a digital twin of yourself, meaning photoreal stills of you in your own real room, talking video clips of you, ... |
| `discovery` | Scientific and procedural problem-space exploration workflow that widens the investigative aperture across any domain... |
| `distribute` | Package a built browser game for somewhere other than vibedgames with `vg distribute`: a zip for web portals (itch.io... |
| `dither-ascii-ink-hover` | Reveal warm dither dots and ASCII marks beneath the pointer on an illustration using intersecting CSS masks. Use for ... |
| `dither-background` | Create a dark monochrome procedural background with enlarged square pixels and visible Bayer-style ordered dithering.... |
| `dither-laser-dark-mode` | Create a dark premium design system that combines near-black surfaces, subtle ordered-dither texture, and a thin acce... |
| `documentary-brutalist-agency` | Create or redesign creative agency, production studio, architecture, culture, and portfolio websites with billboard t... |
| `double-diamond` | Universal multi-agent orchestration workflow based on the Double Diamond framework (Inception -> Discovery -> Definit... |
| `easter-egg-design` | Expert in designing hidden features, secret codes, and delightful surprises in products. Covers discovery mechanics, ... |
| `ebitengine-game` | Create, improve, debug and package playable 2D games in Go with Ebitengine (github.com/hajimehoshi/ebiten/v2). Use fo... |
| `ebitengineer` | Engineering architecture and best practices for building 2D games in Go using Ebitengine (v2). Covers modular game ar... |
| `economy-progression-designer` | Design the mathematical backbone of a game — resource flows, power curves, unlock pacing, and reward schedules. Use t... |
| `editorial-portfolio-chapters` | Create or redesign creative-studio, agency, photographer, artist, and portfolio websites where project work leads the... |
| `editorial-service-booking` | Create or redesign appointment-based service websites for salons, barbers, spas, wellness studios, clinics, and hospi... |
| `editorial-tech` | Blend editorial magazine composition with precision product-tech detailing using asymmetrical grids, cinematic media ... |
| `elevenlabs-tts` | Generate ElevenLabs text-to-speech audio from scripts or inline text using local voice profiles. Use when the user as... |
| `engineered-environments` | Lay out believable large engineered environments in Three.js, as systems rather than props. Use for streets, railways... |
| `falling-leaves` | Build falling leaves that read as leaves, with each one tumbling on its own axis so it presents a face, thins to an e... |
| `far-shade` | Use when a large streamed terrain needs hill, ridge and tree shade past the reach of the real shadow map, or a cheap ... |
| `fcs-game-balance` | Analyzes the economy, difficulty curve, progression costs and reward schedules in docs/mvp-first-draft.md and reports... |
| `fcs-level-design` | - Level layout, pacing, encounter placement and difficulty curves for any genre. Use when planning a new level or are... |
| `finish-it` | Get a stalled or sprawling game project to ship: diagnose the death loop, cut to the core, set a binary finish line. |
| `fire-paper-loader` | Build a burning-paper ring loader whose GLSL flame is drawn by a Worker on an OffscreenCanvas started from the head, ... |
| `fire-smoke-skill-vfx` | Build the effects of a fire skill as one visual language in Three.js. Flames that read as fire, not as orange fog or ... |
| `fix-3d-physics-collisions` | Diagnoses and fixes 3D PhysX collision, trigger, and raycast problems. Use when asked to fix OnCollisionEnter or OnTr... |
| `forest-floor-specimen` | Model an animated 3D botanical study with fern fronds, folded pinnae, a moss cushion and grounded stones for a light ... |
| `fork` | Fork a deployed vibedgames game's source to build on it, or make your own deploy forkable. |
| `fps-shooter` | Build a first-person shooter: move+mouse-look controller, hitscan or projectile shooting, weapons, |
| `framed-grid-layout` | Create minimal framed grid layouts with thin visible boundary lines, L-shaped corner brackets, subtle diagonal line t... |
| `framed-tech-dark-border-gradient` | Create a framed dark technical design system with border-gradient shells, asymmetrical grid panels, mono utility labe... |
| `funky-purple-container-tech` | Create a dark container-led technical design system with fuchsia-purple accents, layered rounded shells, crisp frame ... |
| `galgame-master` | Galgame 創作大師 — 角色類型庫、劇本架構、對話生成、美術指示 |
| `game-ai` | Design NPC and enemy decision-making with finite state machines, behavior trees, steering behaviors, and A* pathfindi... |
| `game-architect` | End-to-end indie game design AI skill — system mechanics, numeric balancing, GDD writing, narrative design, platform ... |
| `game-asset-pipeline` | How to get game art, sound and music made and processed, for any game. Sprite-sheet prompts for image models (pasted ... |
| `game-balance` | Design and tune game systems and economies: core loops, sources and sinks, cost and power curves, loot tables, progre... |
| `game-balance-analyst` | Ensure meaningful choice — no dominant strategies, no dead options, no runaway leaders or hopeless laggards. Use this... |
| `game-content-design` | Design, revise or generate a game repertoire of encounters, items, places, scenes or other related content. Use when ... |
| `game-design` | Interactive game design workflow and Game Design Document (GDD) authoring guide for 2D games. Structures game ideatio... |
| `game-design-core` | The foundational theory of interactive experience design - loops, motivation, feel, and the art of meaningful playUse... |
| `game-design-document` | Generates professional, publisher-grade Game Design Documents (GDD) as polished .docx and .pdf files. Turns a game co... |
| `game-design-fundamentals` | - Genre-agnostic game design procedures: the design and playtest loop, core loops, difficulty and reward tuning and a... |
| `game-designer` | Professional game designer for mechanics, systems, and feature design. Use when tasks involve game concept developmen... |
| `game-detail-bar` | The attention-to-detail bar for building any game in any genre - presentation and camera, feedback on every player ac... |
| `game-dev-character-model` | Create a realistic, AAA-looking 3D character model for a game or web scene, from a description or a reference video/i... |
| `game-dev-combat-animation` | Build, fix and review character combat animations (melee strikes, bow shots, spell casts, skills, monster attacks, wh... |
| `game-dev-combat-skill-polish` | Score a game's combat skills and spells out of 10 with blind judges, then raise the weakest to a bar, for timing and ... |
| `game-docs` | Writes and maintains a game's design docs: a one-page GDD with a feature index and short feature notes, kept true to ... |
| `game-economy-design` | - Covers how players earn and spend in-game currency: faucets and sinks, inflation and deflation, shop prices, loot a... |
| `game-feel` | Add "juice" and game feel that makes actions satisfying — screen shake, hit-stop/freeze frames, tweened/eased motion,... |
| `game-hud-panels` | - Design and implement game HUD panels, inventories, skill trees, dialog boxes, pause menus, and layered UI. Use for ... |
| `game-idea` | Turn a vague game concept into a testable concept - player fantasy, hook, genre and audience, game pillars, scope, an... |
| `game-information-design` | Create or revise puzzles, investigations, hidden-state reasoning, learning episodes, hints and external memory. Use w... |
| `game-jam` | Plan and ship a game under a jam deadline: lock scope to the clock, schedule the hours, cut features, and submit on t... |
| `game-localization` | Use for any task that touches a game's translations or player-facing text - adding a string, a key or a language, wir... |
| `game-logic-architecture` | - Structure game logic: loops, state machines, ECS/components, events, saves, and deterministic simulation. Use for g... |
| `game-market-analyst` | Analyze the competitive landscape, identify market positioning, and validate commercial viability of a game concept. ... |
| `game-monetization` | Expertise in F2P economics, virtual currencies, and ethical monetization strategiesUse when "game monetization, F2P e... |
| `game-participation-design` | Design or revise shared play, player authority, matchmaking, access, assistance, intensity, departure, return and pai... |
| `game-perf-budget` | Diagnoses and fixes game performance problems with frame-time budgets and a measure-first workflow - finding whether ... |
| `game-planner` | 專業遊戲企劃框架，產出業界標準的遊戲設計文件 (GDD) |
| `game-playbook` | Build a browser game end to end from a one-line idea, plus the craft checklist that separates a tech demo from someth... |
| `game-repo-setup` | Sets up or repairs version control for a game project - engine-correct .gitignore, .gitattributes with Git LFS for bi... |
| `game-sequencing` | - Design beat maps, tutorials, mission sequences, cutscene timing, and onboarding flows. Use for level order, difficu... |
| `game-storytelling` | Use when a game's story is the work: premise and pillars, branching topology, meaningful choice, dialogue state, ques... |
| `game-systems-design` | Design or revise game resources, prices, storage, exchange, progression, loss, recovery and state transfer across att... |
| `game-themes` | - Choose and lock a game theme (setting, tone, fantasy rules, visual/audio pillars, player fantasy). Use when the use... |
| `game-ui` | Design in-game interfaces: HUD zoning and hierarchy, meters and numerals, menu and overlay states, touch targets and ... |
| `game-ui-design` | World-class game UI design expertise combining the clarity of Nintendo's UI philosophy, the immersive diegetic interf... |
| `game-ui-ux` | Design and build game UI/UX — HUDs, menus, and overlays — that survive every screen: anchor- based responsive layout,... |
| `game-vision-architect` | Define the foundational identity of a game — who it's for, why it should exist, and what fantasy it fulfills. Use thi... |
| `game-world-narrative-design` | Create or revise world relationships, places, inhabitants, playable scenes, dialogue, quests and conditional narrativ... |
| `gamepad` | Add touch controls (virtual joystick, d-pad, buttons) and physical gamepad support to a browser game with @vibedgames... |
| `gameplay-design` | Create or revise game actions, controls, actor behavior and knowledge, spaces, encounters, shared timing, or free aud... |
| `gdd-author` | Structure and maintain a living Game Design Document — the single source of truth for the game's design. Use this ski... |
| `generate` | Run the `vg generate` CLI: search models, inspect schemas and pricing, run endpoints, upload inputs, track async jobs... |
| `generate-editor-search-query` | Generates Unity Search queries and opens the Search window to find assets or scene objects. Use when the user asks to... |
| `generate-ledger-logo-register` | Generate a family of original fictional wordmarks on a Seedream contact sheet, extract transparent assets, and presen... |
| `generate-reference-inspired-brand-worlds` | Generate multiple original brand campaign worlds from a supplied visual reference while controlling how close the new... |
| `genjutsu-scene` | Make a scene of Meng To himself inside any world, saying his line with his own face, voice and mouth, from his HeyGen... |
| `glass` | Create realistic architectural, vehicle, train and porthole glass with Three.js TSL on WebGPU. Use for windows, winds... |
| `glass-dark-mode-clock` | Create a dark glass design system with frosted shells, soft beam grids, circular clock-like calibration dials, and pr... |
| `glass-dark-ui` | Build dark-mode glassmorphism interfaces with readable contrast, frosted surfaces, and gradient borders using a pseud... |
| `globe-gl` | Use when implementing globe.gl (Globe.GL) for 3D globe data visualization with WebGL/ThreeJS, including setup, data l... |
| `globe-particles` | Create a globe-like 3D particle visualization with a dense luminous spherical core and thinner orbital ring or flatte... |
| `godoctor` | Developer tooling and architectural safety rules for Go. Automatically validates AST integrity, guards against regres... |
| `godot-2d-movement` | Implement 2D kinematic character movement in Godot 4.7 with CharacterBody2D and move_and_slide(): platformer run/jump... |
| `godot-3d-essentials` | Set up a Godot 4.7 3D scene: Node3D transforms, Camera3D, lighting (DirectionalLight3D/OmniLight3D), WorldEnvironment... |
| `godot-animation` | Animate in Godot 4.7 three ways: AnimationPlayer for keyframed clips (incl. call and signal tracks), AnimationTree wi... |
| `godot-audio` | Play and mix audio in Godot 4.7: AudioStreamPlayer (2D/3D variants), audio buses with volume/mute and effects, music ... |
| `godot-csharp` | Use C#/.NET in Godot 4.7: partial classes extending nodes, the PascalCase lifecycle (_Ready/_Process/_PhysicsProcess)... |
| `godot-export` | Export and build a Godot 4.7 project for distribution: install export templates, define export presets (Windows/macOS... |
| `godot-gdscript` | Write idiomatic GDScript for Godot 4.7: static typing, the node lifecycle (_ready/_process/_physics_process), @export... |
| `godot-gdscript-headless-testing` | Run GDScript test suites from the command line with `godot --headless`, using a SceneTree/MainLoop runner script that... |
| `godot-headless-ci` | Runs Godot 4 from the command line without the editor UI - importing assets, checking scripts for parse errors, runni... |
| `godot-multiplayer` | Build networked games with Godot 4.7 high-level multiplayer: set up an ENetMultiplayerPeer server/client, define RPCs... |
| `godot-nodes-scenes` | Structure a Godot 4.7 project with the scene tree and node composition: build reusable scenes, instance PackedScenes ... |
| `godot-physics` | Use Godot 4.7 physics bodies and detection in 2D and 3D: RigidBody, StaticBody, Area, and CharacterBody; collision la... |
| `godot-project-lint` | Use before exporting or shipping a Godot 4 game, after porting or pasting GDScript, and whenever a scene, texture or ... |
| `godot-resources` | Design data-driven Godot 4.7 games with custom Resource classes: define typed data with class_name + @export, save/lo... |
| `godot-shaders` | Write Godot 4.7 shaders in the Godot Shading Language: canvas_item shaders for 2D and spatial shaders for 3D, with ve... |
| `godot-signals-groups` | Build event-driven, decoupled Godot 4.7 gameplay with signals and node groups: declare and emit custom signals, conne... |
| `godot-tilemap` | Build and edit tile-based 2D levels in Godot 4.7 with TileMapLayer and TileSet: paint layers, set up collision/naviga... |
| `godot-ui-control` | Build Godot 4.7 user interfaces with Control nodes: anchors and offsets for responsive layout, Container nodes (VBox/... |
| `godot4-gdscript` | Use for any task that writes, edits, ports or reviews GDScript in a Godot 4 project, even a one-line fix, and for scr... |
| `gooey-blob-system` | Create a gooey blob system using SVG filters where multiple shapes merge into a single fluid form. Use overlapping ci... |
| `greenhouse` | Build a believable procedural space or sci-fi greenhouse in Three.js: a ribbed pressurised glazing dome with airlock,... |
| `gsap` | Use when you need to add or debug professional web animations with GSAP (timelines, ScrollTrigger, stagger, transform... |
| `gsap-scrolltrigger-storytelling` | Build cinematic sticky product storytelling with GSAP ScrollTrigger, progressive UI reveals, scroll-synced animation,... |
| `high-concept-pitch-writer` | Compress a game vision into communication artifacts — the pitch that sells the game to stakeholders, publishers, play... |
| `high-contrast-skeuomorphic-clean` | Create a high-contrast clean skeuomorphic design system with molded dark surfaces, crisp light separation, tactile in... |
| `horizontal-scroll-scenes` | Build scene-by-scene chapters that advance left to right on one fixed stage while the user scrolls vertically, with n... |
| `html-demo` | Show an app working on a web page by drawing it live in HTML instead of recording it. A Mac-style window plays the ap... |
| `html-explainer-video` | Turn a product, a feature or an idea into a finished one-minute explainer video in any look: a script (hook, benefit,... |
| `html-reel` | Turn a tweet, a video, a YouTube video or a landing page into a 9:16 reel (Instagram Reels, TikTok, Shorts) that says... |
| `html-to-interaction-prompts` | Convert a supplied HTML page or generated HTML reference into a screenshot-backed article containing multiple reusabl... |
| `ice-frost-skill-vfx` | Build the effects of an ice and frost skill as one visual language in Three.js. Frost that grows like real frost, not... |
| `illustration-bold-pop` | Draws hand-authored SVG spot illustrations in a bold pop-geometric style for design and coding scenes. Identifying tr... |
| `illustration-flat` | Draws flat vector illustrations as SVG cards (480x360): slim, long-limbed people acting out one design or coding mome... |
| `illustration-flat-with-black` | Draws flat vector spot illustrations of tall, long-legged people doing design and coding things, with solid black as ... |
| `illustration-framed-panel` | Draws original design-and-coding scenes as SVG cards (480x360) in a framed-panel cartoon style. Identifying traits ar... |
| `illustration-grainy-gouache` | Draws original cosy animal scenes as hand-authored SVG cards (480x360) in a grainy gouache, risograph-like style. Ide... |
| `illustration-halftone-line` | Draws hand-authored SVG spot illustrations in a halftone line style for design and coding scenes. Identifying traits ... |
| `illustration-ink-sketch` | Draws hand-inked cartoon critters and living objects as SVG cards (480x360), each acting out a coding or design idea.... |
| `illustration-isometric-mono` | Draws true-isometric diorama illustrations of developer and design workspaces in one green ramp, generated as SVG wit... |
| `illustration-line-interior` | Draws original hand-written SVG spot scenes in the Line interior style, wide airy rooms or terraces where slim, reali... |
| `illustration-one-line` | Draws original hand-written SVG spot illustrations in the One-line style, joyful action figures doing design and codi... |
| `illustration-outlined-cartoon` | Draws original hand-authored SVG spot illustrations in an outlined cartoon style for design and coding subjects. Iden... |
| `illustration-teal-spot` | Draws original spot illustrations of one hero object as SVG cards (480x360) in a teal-on-white style. Identifying tra... |
| `illustration-two-colour-brush` | Draws original design and coding scenes as hand-authored SVG cards (480x360) in a two-colour brush-marker style. Iden... |
| `illustration-vintage-emblem` | Draws original hand-authored SVG badge illustrations in a vintage emblem style for design and coding subjects. Identi... |
| `image-first-grid-layout` | Create an image-led grid design system with full-bleed photography, structural guide lines, anchored content blocks, ... |
| `image-to-threejs` | Turn a reference image into a rigged, procedural Three.js prop as TypeScript code (hinges, sockets, colliders) for pr... |
| `implement-fog-of-war` | Implement, tune, debug, or validate soft wall-aware fog of war and gameplay perception in Three.js action games. Use ... |
| `implement-in-app-purchases` | Implements, configures, and debugs Unity In-App Purchases, including subscriptions, receipt validation, and direct-to... |
| `import-and-optimize-cad-models` | - Imports and optimizes CAD models and point clouds with Asset Transformer Toolkit (Pixyz). Make sure to use this ski... |
| `indirect-lighting` | Baked diffuse global illumination for Three.js WebGPU scenes with the r187 LightProbeGrid (a 3D grid of spherical-har... |
| `initialize-ai-navigation` | Sets up and configures Unity AI Navigation, including NavMesh surfaces, agents, obstacles, and links. Use when the us... |
| `input-systems` | Architect game input — action mapping (abstracting keys into named actions), rebinding with conflict detection and pe... |
| `instrument-game-telemetry` | Adds telemetry events to a Unity game with the Insights Events package, covering retention, level difficulty and econ... |
| `interior-mapping` | Fake rooms behind the windows of buildings that cannot be entered, with a layered-parallax TSL window material on Web... |
| `ios-game-ship` | - Ship games on Apple platforms: iOS/iPadOS Capacitor or native, Unity/Godot iOS export, Game Center, safe areas, App... |
| `itch-publish` | Publish and update a game on itch.io: create the project page and upload builds with the butler CLI (butler push) to ... |
| `iterate-until-verified` | Apply a prompt-agnostic execution and verification loop to any substantial task while preserving the original request... |
| `jolt-driving` | Use when a Three.js scene needs a drivable wheeled vehicle (car, truck, SUV, optionally towing a trailer) on Jolt phy... |
| `landing-page` | Use when designing or rewriting a high-converting landing page (single-offer page) for SaaS/apps/services. Covers str... |
| `less-is-more` | Craft philosophy focused on removing clutter, cutting visual pollution, and doing one core thing at a high standard i... |
| `level-design` | Design and build playable levels — the blockout/whitebox-to-playable workflow, player metrics and grid layout, pacing... |
| `level-encounter-planner` | Structure spaces and encounters to deliver on pillars and pacing. The craft of "what happens where and in what order.... |
| `levelplay-unity-integration` | Integrates LevelPlay mediation into a Unity game and proposes where ads belong. Make sure to use this skill when the ... |
| `light-a-threejs-workspace` | Construct a procedural Three.js desk interior with textured furniture, a window and blinds, shadowed volumetric dayli... |
| `light-mode-paper-technical` | Create a light-mode technical design system with warm paper surfaces, dark outer framing, subtle diagonal texture, pr... |
| `lighting` | Light a Three.js WebGPU scene: sun and sky fill, fixtures versus emission, point and spot light budgets, and r187 Clu... |
| `lightning-energy-skill-vfx` | Build the effects of a close-combat energy skill as one visual language in Three.js. Lightning that reads as lightnin... |
| `liquid-metal-border` | Add and tune animated liquid-metal WebGL borders with the React `metal-fx` package. Use when buttons, icon controls, ... |
| `localize-unity-project` | Sets up Unity Localization, including locales, String and Asset Tables, and CJK fonts. Use when the user wants to add... |
| `long-video-to-short` | Turn a finished long video (a tutorial, a making-of, a first impression) into a 60-second 9:16 short for Instagram Re... |
| `look` | Art-direct a 3D browser game's image: turn a reference into pass/fail statements, one tone curve, sky/fog/horizon, le... |
| `love2d-core` | Structure and debug a LÖVE (Love2D) game in Lua: the love.load/update/draw loop, delta-time movement, input, and scre... |
| `lyria` | Generative music and audio synthesis from text prompts or reference images using Google Lyria models. Generates 44.1 ... |
| `making-of-film` | Make Meng To's 4–5 minute "how I made X" YouTube film from a finished project or a brief, as the Greymourn Castle tut... |
| `manage-cloud-build` | Sets up Unity Build Automation build targets and diagnoses failed cloud builds. Make sure to use this skill when the ... |
| `manage-sprite-atlas` | Manages SpriteAtlas assets through a prebuild pipeline, covering master and variant atlases, packing settings, and pl... |
| `map-systems` | Decompose a concept into individual systems, map dependencies, prioritize design order, create the systems index. |
| `marquee-loop` | Apply seamless infinite marquee loops using duplicated items. |
| `masked-reveal` | Create masked staggered word reveals on scroll with GSAP ScrollTrigger. Use when headings, hero copy, section titles,... |
| `material-composition` | Combine realistic TSL materials into coherent multi-material objects in Three.js WebGPU scenes. Use when an object (v... |
| `matterjs` | Use when implementing 2D physics interactions with Matter.js, including Engine/World setup, Render/Runner configurati... |
| `mechanic-design` | Specify individual game mechanics - player verbs, rules, inputs, feedback, risk/reward, meaningful choices, and edge ... |
| `media-workflow` | Chain several `vg generate` steps into one production — ads, product shots, restorations, talking heads, try-ons, sco... |
| `megacity` | Create dense futuristic residential and commercial architecture inspired by Unity's original 2018-2019 Megacity demo.... |
| `mesh-gradient-dark-blue-clean` | Create a futuristic, premium, clean dark-blue mesh-gradient design system across background rendering, hero shell, na... |
| `metal` | Create realistic procedural metal materials with Three.js TSL on WebGPU. Use for trains, rails, machinery, structures... |
| `migrate-birp-to-urp` | Plans, executes, and troubleshoots migration from the Built-in Render Pipeline to URP. Use when asked to convert a pr... |
| `miles-game-design` | 遊戲設計理論、機制設計與玩家體驗 |
| `minecraft-animation` | Author animations for a Minecraft model — keyframes, interpolation, rotation and position channels, looping walk/run ... |
| `minecraft-model-builder` | Build Minecraft models, mobs, entities, items, blocks, props and furniture from scratch by writing a script, producin... |
| `minecraft-model-export` | Export a built Minecraft model to the right format — native .bbmodel (openable in Blockbench and re-exportable anywhe... |
| `minecraft-model-preview` | Render a Minecraft model to PNG previews without an editor and judge its quality — orthographic contact sheets from e... |
| `minecraft-rig-and-bones` | Build and structure the bone rig for a Minecraft model — pivots, parent hierarchy, limbs, tail and neck chains, teeth... |
| `minecraft-surface-finishing` | Fix the things that make a Minecraft model look wrong rather than merely incorrect - a colour that jumps between two ... |
| `minecraft-texture-atlas` | Paint textures for a Minecraft model — build a PNG atlas, define material islands, create discrete colour ramps and p... |
| `minecraft-uv-mapping` | Assign UV windows to a Minecraft model's faces — skin-field policies, per-material island rules, explicit per-face re... |
| `model-catalog` | Pick a `vg generate` endpoint for a task, and the default endpoint IDs the media skills use when none is named. |
| `model-prompting` | Prompt a specific model family well (Kling, GPT Image, Seedance…) once the endpoint is chosen, or when its outputs ke... |
| `model-threejs-control-icons` | Model and light detailed Three.js icons for small interface controls. Use for miniature objects, physically based mat... |
| `moss-glass-controls` | Build Sylva-style dark glass action pills and woodland cards with an inset rim, pale icon well and a gradient that tr... |
| `multiplayer` | Add online multiplayer — shared state, per-player state, events, host authority — to a browser game with @vibedgames/... |
| `mura-game-design` | Create and develop a game concept, reconcile interacting game decisions, or adapt an existing game across language, p... |
| `nano-banana` | Conversational image generation and multimodal image editing tool using Google Nano Banana models. Generates high-res... |
| `narrative-design` | The craft of weaving story into interactive systems where the player is both audience and author. This skill covers t... |
| `narrative-systems-designer` | Design the systems that deliver narrative — not the story itself, but the machinery of storytelling in the game. Use ... |
| `neoclassical-ledger-ui` | Design parchment editorial interfaces with neoclassical object paintings, ledger typography and printed rules. Use fo... |
| `nested-container-clean-agency` | Create a clean agency design system built from nested containers, with an outer editorial shell, inset dark feature b... |
| `nested-container-frames` | Create a container-in-container layout system using nested frames. Use an outer centered container with visible verti... |
| `new-unity-project` | Guides creating a new Unity project, from concept, platforms, and monetization to source control and packages. Use wh... |
| `no-ai-design-slop` | Prevent and remove generic AI-generated design defaults, incoherent visual choices, and established UI defects while ... |
| `number-details` | Add decorative 01, 02, 03 numeric detail markers. |
| `ocean-water` | Use when a Three.js WebGPU scene needs a large open sea or coast that follows the camera, with planar reflections, de... |
| `omer-character-design` | Creating memorable, readable, and emotionally resonant game characters that work at every scale and in every contextU... |
| `omer-game-design` | Building interactive experiences that engage, challenge, and delight playersUse when "game, gamedev, game development... |
| `omer-level-design` | World-class level design expertise - spatial storytelling, player flow, blockout methodology, and the invisible hand ... |
| `onboarding` | Design a game's first minute: invisible tutorials, difficulty curves, failure and retry loops, assist modes. Use when... |
| `operational-enterprise-ai` | Create or redesign enterprise AI, automation, security, and operations product pages that explain system boundaries, ... |
| `optimize-audio` | Optimizes audio memory, CPU cost, and playback quality through import settings and mixer configuration. Use when aske... |
| `optimize-text-mesh-pro` | Optimizes TextMeshPro rendering, memory, and font setup, including font asset stacks, fallback atlases, SDF quality, ... |
| `optimize-threejs-games` | Profile, diagnose, and improve Three.js or WebGL game performance without regressing gameplay. Use for frame-time dro... |
| `optimize-web` | Optimizes Unity WebGL and WebGPU builds for smaller downloads, faster loading, and smoother browser performance. Use ... |
| `optimize-web-animations` | Profile, audit, and optimize frontend page performance with emphasis on animation work, memory-leak risks, long-sessi... |
| `orange-clean-paper-saas` | Create a clean paper-toned SaaS design system with warm neutrals, orange accent signals, rounded premium forms, and p... |
| `paint` | Create realistic painted surfaces with Three.js TSL on WebGPU. Use for trains, vehicles, signs, buildings, machinery ... |
| `paint-studio` | Open the interactive Paint Studio canvas both inline in the chat stream and as a dockable side-pane UI Extension in t... |
| `painted-product-showcase` | Build interactive HTML product demos over expansive painted landscapes, with translucent neutral panels, sample data,... |
| `paper-cinder-transition` | Change between pages, chapters or scenes with a paper-burn transition, a ragged ember line that sweeps across the fra... |
| `perching-butterfly` | Animate a small 3D butterfly that banks in flight, approaches an actual plant surface, settles with hinged wings and ... |
| `performance-optimization` | Find and fix game performance problems methodically — measure with the engine profiler first, reason about the frame-... |
| `performance-profiling` | Guide performance profiling for Apple platform apps with Instruments, Xcode diagnostics, and MetricKit. Use when inve... |
| `phaser` | Build 2D browser games with Phaser 4: scenes, sprites, Arcade/Matter physics, tilemaps, WebGL filters and GPU layers,... |
| `photo-sky` | Use when a scene needs a photographic sky that follows a day/night clock and the weather, built from equirectangular ... |
| `physics-tuning` | Tune game physics for stable, good-feeling motion — fixed vs variable timestep, render interpolation, mass/gravity/dr... |
| `pipes` | Create believable procedural pipework, ducts and conduits in Three.js: mains, branches, bends, flanges, valves, suppo... |
| `pixel-art` | Generate 2D pixel art assets with `vg generate`: characters, still sprites, backgrounds and parallax layers, backgrou... |
| `pixel-snapper` | Recover the true low-resolution pixel grid from upscaled or AI-generated fake pixel art PNGs; palette-quantize and sl... |
| `pixijs-rendering` | Build a PixiJS v8 render layer: create the async Application, load textures with Assets, compose the scene graph with... |
| `platformer` | Build a 2D platformer: run/jump control with coyote time, jump buffering, and variable jump |
| `player-experience-modeler` | Map the intended emotional journey and psychological engagement model for a game. Defines what the player should feel... |
| `playtest` | Drive a real browser against a game with `vg playtest`: smoke checks, scripted playtests, `vg playtest run` (a model ... |
| `playtest-protocol-designer` | Structure playtests to generate actionable data, not just "it was fun" or "it wasn't." Use this skill when: (1) plann... |
| `playtest-report` | Structured playtest report template, or turn existing playtest notes into structured feedback. |
| `playtest-studio` | Launch the Ebitengine 2D WASM Playtest & Visual Bug Annotation Studio UI extension in the Antigravity side pane. Use ... |
| `pointer-trail-emitter` | Build a cursor trail whose spacing stays constant at any hand speed, by emitting motes per unit of distance travelled... |
| `pollen-pointer-trail` | Emit a sparse, distance-spaced trail of airborne pollen from the pointer over a woodland scene, with depth drift, sho... |
| `pricing-page` | Use when designing or rewriting a high-converting SaaS pricing page (structure, plan design, copywriting, SEO/AEO, FA... |
| `procedural-art` | Pure-code procedural graphics, sprite generation, and visual effects (VFX) guide for 2D games. Generates sprites, til... |
| `procedural-composer` | Pure-code procedural audio synthesis guide for sound effects (SFX) and polyphonic background music (BGM) in games. Ge... |
| `procedural-gen` | Generate game content procedurally — seeded deterministic RNG, value/Perlin/ Simplex noise for terrain and heightmaps... |
| `procedural-geometry` | Create realistic procedural Three.js geometry for large engineered environments. Use for trains, tracks, stations, bu... |
| `procedural-music` | Pure-code procedural music composition guide and .music DSL for polyphonic BGM in Ebitengine. Compiles 4-byte aligned... |
| `procedural-sfx` | Pure-code procedural game sound effect (SFX) synthesis engine and .sfx DSL for Ebitengine. Compiles 4-byte aligned 16... |
| `product-proof-saas` | Create or redesign SaaS and AI product landing pages where a real workflow, interface, or deterministic demo is the c... |
| `production` | Run a long game build — one agent or many — so the person's notes land in few rounds: a written bar, a register of th... |
| `progression-design` | Design how players advance over time - power curve, skill and knowledge progression, unlock pacing, rewards and motiv... |
| `progression-systems` | Expert in designing compelling progression systems that create the "one more turn" hook while respecting player time.... |
| `progressive-blur` | Create a layered CSS progressive blur (top or bottom) using multiple backdrop-filter masks for depth and softness. Us... |
| `project-auditor-fixes` | Runs a Project Auditor scan on a Unity project and fixes the reported issues in small, reviewable batches. Use when a... |
| `propagate-design-change` | Finds architecture decisions (ADRs) made stale by a changed GDD and walks through resolving each. Use when the user c... |
| `prototype` | Asks a few questions, writes a one-page brief, builds a playable browser game as one HTML folder it plays and screens... |
| `prototype-fast` | Build a playable prototype in about an hour to answer one question — is it fun? — with greybox primitives, a hard tim... |
| `prototype-scope-definer` | Define the minimum buildable artifact that tests the core design hypothesis. Prevent over-building before validation.... |
| `publish-project-to-github` | Package a finished local project into an intentional GitHub repository, create a strong README and visual preview, pu... |
| `puzzle` | Build a puzzle game: grid/board state, move input, rule-based resolution (match-3 cascades, sokoban |
| `puzzle-design` | Crafting puzzles that teach through play, create "aha" moments, and challenge without frustratingUse when "puzzle, pu... |
| `pygame-core` | Structure a pygame (pygame-ce) game in Python: the init/event/update/draw loop, delta-time movement, Surface/Rect bli... |
| `quest-narrative-coherence` | Checks a quest, mission or story beat against the world-lore document and the quest registry before it is written, th... |
| `quick-design` | Lightweight spec for small changes — tuning adjustments, minor mechanics. Embeds directly into stories; skips full GDD. |
| `refract-liquid-glass` | Build sharp, draggable liquid-glass panels that bend a live backdrop through a rounded glass lip. Use for scene-aware... |
| `regenerate-3d` | Build a 3D character-selector scene entirely from `vg generate` output: stylised characters, rigged GLBs, companions,... |
| `release-threeui-demo` | Release an interactive web project on ThreeUI with a direct HTML preview, a verified 4K60 MP4, three open-source tech... |
| `relight-painted-surfaces` | Add pointer-driven lighting to a 2D painting, sprite, or holographic card using separate depth, normal, and roughness... |
| `reveal-hover-effect` | Build cursor-following spotlight reveals that expose a second aligned image through a soft radial mask. Use for hover... |
| `review-all-gdds` | Holistic cross-GDD review — contradictions between systems, dominant strategies, economic imbalance, cognitive overlo... |
| `roblox-characters` | Build respawn-safe Roblox character systems around Players, CharacterAdded/CharacterRemoving, Humanoid, HumanoidRootP... |
| `roblox-datastores` | Persist player data in Roblox with DataStoreService: GetDataStore, GetAsync/ SetAsync/UpdateAsync/IncrementAsync wrap... |
| `roblox-luau` | Script a Roblox experience in Luau: get services, create and parent Instances, connect events, run server Scripts vs ... |
| `roblox-luau-lint` | Use on any Roblox project kept on disk (Rojo, *.project.json) when a script does nothing, errors only on the server o... |
| `roblox-networking` | Design and harden Roblox client/server networking with RemoteEvent, RemoteFunction, and UnreliableRemoteEvent; server... |
| `roblox-physics` | Implement Roblox physical simulation and queries with assemblies, anchoring, constraints, collision groups, CanCollid... |
| `roblox-simulator-economy` | Roblox simulator, tycoon and idle-game economies in Luau: upgrade cost curves, income per second, rebirth pacing, big... |
| `roblox-studio-workflow` | Modify living Roblox Studio projects safely: inspect Explorer and execution locations, preserve existing structure, r... |
| `roblox-ui` | Build production Roblox interfaces with ScreenGui/PlayerGui lifecycle, responsive UDim2 layouts, safe insets, reusabl... |
| `roguelike` | Build a roguelike: turn-based grid movement, procedural dungeons, permadeath, field-of-view, |
| `route-audio-to-mixer-groups` | Routes Audio Sources into existing Audio Mixer Groups, classifying each source by what it plays. Use when the user as... |
| `router` | Routes any game-development request to the right specialized skill(s): it detects the engine (Godot, Unity, Unreal, E... |
| `rpg` | Build an RPG: stats and leveling, inventory and equipment, quests, branching dialogue, save/load, |
| `rsc-game-design` | Use when designing or repairing what makes a game fun — verbs and mechanics, moment-to-moment/session/meta loops, pro... |
| `rsc-level-design` | Use when designing a game level's space — blockout/greybox layout, pacing that drags or spikes, guiding lost players ... |
| `rules-formalizer` | Write game rules with mathematical precision — unambiguous, complete, edge-case-aware. For tabletop, this IS the game... |
| `rust` | Create realistic procedural rust, oxidation and corrosion with Three.js TSL on WebGPU. Use for rails, exposed steel, ... |
| `sasch-game-design` | Analyze, design, critique, balance, and rework video game mechanics, systems, and interface, grounded in a cross-game... |
| `save-systems` | Design save/load for game state — choosing what to serialize, file formats, save slots, atomic crash-safe writes, sch... |
| `scope-check` | Scope creep check — current scope versus the original plan. Flags additions, quantifies bloat, recommends cuts. 'Any ... |
| `scope-feature-prioritizer` | Decide what to build and in what order. The skill of cutting the right things. Use this skill when: (1) applying MoSC... |
| `scouten-level-design` | Expert game level design for planning, building, verifying, critiquing and fixing levels, maps, jump puzzles and worl... |
| `scroll-mesh-survey` | Scrub a narrow topology scan across a visible 3D object and its companion editorial figures. Use when a scroll gestur... |
| `scroll-progress-timeline` | Turn any ordered process into a data-driven vertical or horizontal scroll story with a base line, progress fill, acti... |
| `scroll-scrubbed-object-handoff` | Choreograph a reversible scroll handoff between layered illustrations, transforming a held object into multiple movin... |
| `scroll-scrubbed-visual-sequence` | Build reversible scroll-controlled visual transformations with a pinned or sticky stage, normalized progress, and vid... |
| `scroll-scrubbed-word-reveal` | Reveal marked-up text word by word as scroll progress advances, while preserving semantic inline links, emphasis, res... |
| `scroll-world-storytelling` | Turn an article, case study, brand narrative, product journey, or long-form story into a cinematic scroll-driven land... |
| `segmented-field-menu` | Create an inset upper-right navigation dock with compact icon-and-label segments, a pale selected segment and a match... |
| `setup-vivox-voice-chat` | Adds and configures in-game voice and text chat with Unity Vivox. Use when asked to add voice or text chat to a multi... |
| `shade-glass-button-press` | Add fingertip-local press deformation and a refractive release wave to a glass button. Use for taps, held presses, ri... |
| `shader-graph-create-custom-node` | Generates custom Shader Graph nodes from HLSL code by reflection. Use when asked for a new Shader Graph node, or to m... |
| `shader-programming` | Write game shaders from cross-engine fundamentals — the vertex→fragment pipeline, coordinate spaces, UV math, and com... |
| `shaders-cursor-ripples` | Add cursor-following fluid WebGPU distortion over an existing image with the Shaders library's ImageTexture and Curso... |
| `ship-ready` | Make a browser game release-grade: smooth frame-time tails, fast cold and warm loads, real-phone memory and touch, ze... |
| `ship-web-games` | Package, deploy, and verify a playable Three.js or web game. Use for release builds, asset delivery, private/public d... |
| `signage` | Create realistic signage, markings, labels and decals for futuristic Three.js WebGPU environments such as trains, sta... |
| `skeuomorphic-ui` | Create skeuomorphic web UI surfaces with layered gradients, stacked inner and outer shadows, reflective gradient bord... |
| `skill-progression-trees` | - Covers the design and server-side build of game skill trees as prerequisite graphs: node types, cost curves, respec... |
| `snow-weather` | Falling snow, blizzards, rain-or-snow weather spells and wheel spray for open-world Three.js scenes on WebGPU. Use wh... |
| `solar-duotone-bold` | Use Iconify Solar Duotone Bold icon style. |
| `spike` | Pragmatic Agile spike workflow for retiring technical, design, or functional risk before committing to implementation... |
| `split-layout-technical` | Create a technical split-screen design system with dual panels, fine frame lines, mono metadata, quiet editorial typo... |
| `sprite-animation` | 2D sprite sheet management, frame animation sequencing, and Aseprite integration guide for games. Covers sprite grid ... |
| `sprite-design` | Guide and .sprite engine for 2D game sprites, tilesets, and frame animations in Ebitengine. Covers the two-step AI ch... |
| `sprite-editor` | Edits sprite rectangles, names, borders, pivots, outlines, and slicing in a texture's import data by generating C# Ed... |
| `sprite-segment-3x3grid` | Segments a Sprite texture into a 3x3 grid and outputs a pattern of cells matching the center cell's color. Use when a... |
| `staggered-word-reveal` | Create subtle editorial word-by-word text reveal animations where each word fades and rises into place once it enters... |
| `station-maglev` | Create realistic futuristic train stations, platforms, railway infrastructure and maglev guideways with procedural Th... |
| `steam-publish` | Publish or update a game on Steam with Steamworks and SteamPipe: configure depots and packages, upload builds with st... |
| `steam-release-checklist` | Checks a game build before it goes to Steam - SteamPipe app_build/depot_build .vdf scripts (syntax, AppID, ContentRoo... |
| `stitched-full-page-capture` | Capture or repair reliable full-page screenshots for lazy-loaded, scroll-animated, Framer, WebGL/canvas, or reveal-he... |
| `storytelling` | Build multi-shot narrative image, video and audio sequences with `vg generate`: storyboards, shot lists, first-to-las... |
| `streamer-bait-design` | Design games optimized for streaming and content creation. Master proximity voice chat, asymmetric information, conte... |
| `studio-game-design` | Define the overall design of a game from an approved concept - target player experience using the MDA framework (mech... |
| `studio-level-design` | Design levels, maps, encounters, and puzzles that deliver the intended pacing - layout flow, teaching moments, landma... |
| `survival-crafting` | Build a survival-crafting game: resource gathering, inventory, crafting and a tech tree, |
| `swarm-coding` | Orchestrates multi-agent hierarchical swarms using a divide-and-conquer architecture for complex, multi-system, or or... |
| `sylva-field-guide-layout` | Lay out a botanical editorial UI with continuous vertical rules, sparse diagonal guides, large lightweight typography... |
| `systems-design` | Design how game mechanics connect into systems - resources, economy sinks and faucets, feedback loops (positive and n... |
| `systems-interaction-mapper` | Map how all game systems affect each other. Identify feedback loops, emergent behaviors, and potential degenerate str... |
| `tabletop-rpg-design` | Expert system designer for tabletop roleplaying games covering dice mechanics, character creation, combat systems, na... |
| `tailwindcss` | Use when designing/implementing UI with Tailwind CSS (layout, typography, responsive, theming, component patterns). I... |
| `teach-me` | Teach the user to build browser games themselves across sessions, by building real games together. Not for building a... |
| `team-combat` | Orchestrate the combat team — game-designer, gameplay-programmer, ai-programmer, technical-artist, sound-designer, qa... |
| `team-level` | Orchestrate the level team — level-designer, narrative-director, world-builder, art-director, systems-designer, qa-te... |
| `team-narrative` | Orchestrate the narrative team — narrative-director, writer, world-builder, level-designer — for story, world lore, n... |
| `team-ui` | Orchestrate the UI team through the UX pipeline — authoring, visual design, implementation, review, polish. Uses /ux-... |
| `tech-green-dark-mode-modern` | Create a modern dark-mode technical design system with matte-black surfaces, emerald signal accents, mono system labe... |
| `technical-design-bridge` | Translate game design into implementation requirements without prescribing engineering solutions. The bridge between ... |
| `technical-wireframe-info-layout` | Create a monochrome technical wireframe design system with exploded 3D structure, connector annotations, sparse infor... |
| `test-playable-web-games` | Test a playable browser game end to end with deterministic fixtures and real browser evidence. Use for gameplay QA, r... |
| `thinking-orbs` | Add accessible animated AI loading and agent-status indicators with the React thinking-orbs library. Use when a chat,... |
| `threejs` | Use when building or debugging interactive 3D scenes on the web with Three.js (scene/camera/renderer, lights/material... |
| `threejs-accessibility` | Make Three.js interactions usable with keyboards, assistive technology, reduced motion, and non-3D fallbacks. |
| `threejs-animation` | Implement Three.js animation clips, skeletal animation, transitions, scroll timelines, and frame-independent motion. |
| `threejs-assets` | Load, validate, compress, cache, and release glTF models, textures, decoder assets, and user-supplied 3D files. |
| `threejs-audio` | Add Three.js spatial audio, user-controlled playback, listener movement, and audio lifecycle handling. |
| `threejs-debugging` | Diagnose Three.js black canvases, missing meshes, wrong colors, flicker, picking bugs, and context loss. |
| `threejs-deployment` | Prepare and verify Three.js web builds, asset hosting, decoder paths, caching, and deployment compatibility. |
| `threejs-director` | The entry point for any Three.js scene, game or simulation request. Use first when a task spans more than one area (g... |
| `threejs-geometry` | Create or optimize Three.js BufferGeometry, procedural meshes, instanced objects, and geometry attributes. |
| `threejs-gltf-loading` | Load glTF/GLB models in three.js with GLTFLoader and play their skinned animations with AnimationMixer, including DRA... |
| `threejs-html` | Integrate Three.js with responsive HTML, Next.js or other frameworks, scroll sections, overlays, and multiple views. |
| `threejs-interaction` | Implement Three.js pointer picking, orbit controls, object dragging, selection, and synchronized HTML controls. |
| `threejs-landscape` | Build a live Three.js landscape that stays quiet behind a subject — a noise heightfield on a polar grid so resolution... |
| `threejs-lighting` | Light Three.js scenes using environment maps, direct lights, baked light, and tuned shadow maps. |
| `threejs-materials` | Implement Three.js PBR materials, texture mapping, transparency, and color-management fixes. |
| `threejs-materials-lighting` | Light and shade a three.js scene: choose materials (MeshStandardMaterial PBR vs unlit MeshBasicMaterial), add ambient... |
| `threejs-particles` | Build Three.js particle systems, point clouds, large repeated datasets, and CPU or GPU simulations. |
| `threejs-performance` | Profile and optimize Three.js frame time, GPU workload, asset memory, and resource leaks. |
| `threejs-physics` | Integrate Rapier or another physics engine with Three.js, including colliders, fixed timesteps, and render synchroniz... |
| `threejs-postprocessing` | Add or debug Three.js bloom, antialiasing, ambient occlusion, depth effects, and render-target composition. |
| `threejs-product-viewer` | Build Three.js product viewers with material variants, camera presets, hotspots, configuration state, and image export. |
| `threejs-r3f` | Build or fix React Three Fiber scenes, Drei helpers, Suspense loading, events, and React lifecycle integration. |
| `threejs-scene` | Build or correct Three.js scene hierarchies, camera framing, coordinate transforms, and responsive renderer lifecycles. |
| `threejs-scene-setup` | Stand up a three.js scene: import maps and the three/addons path, the Scene/PerspectiveCamera/WebGLRenderer trio, the... |
| `threejs-shaders` | Write and debug Three.js GLSL shaders, custom material effects, uniforms, and shader deformation. |
| `threejs-spatial-data` | Integrate Three.js BIM/IFC, GIS, CAD, measurements, clipping, and large-coordinate datasets. |
| `threejs-testing` | Test Three.js features with browser checks, deterministic visual fixtures, lifecycle tests, and device-specific evide... |
| `threejs-towers` | Generate architecture procedurally in Three.js and film it assembling — a small geometry vocabulary that builds pagod... |
| `threejs-weather` | Put weather into a Three.js scene that reads as weather — rain anchored inside the frustum, a storm that is the rain ... |
| `threejs-web` | Plan and implement complete Three.js web experiences, or select focused skills for an existing 3D feature. |
| `threejs-webgpu` | Build or migrate Three.js WebGPURenderer, TSL node materials, and GPU compute features. |
| `threejs-xr` | Implement Three.js VR or AR sessions, XR input, reference spaces, hit testing, and session lifecycle. |
| `tower-defense` | Build a tower defense: enemies pathing along lanes, wave spawning, towers that auto-target and fire, |
| `trailer` | Plan, capture, cut and review a game trailer or gameplay montage: make the game filmable (stepped clock, seeds, direc... |
| `tsl-materials` | Create physically convincing custom materials and shaders with Three.js TSL node materials on WebGPU. Use as the pare... |
| `tune-enemy-ai` | Build, debug, balance, or test combat enemy AI for playable action games. Use for aggro, target selection, navigation... |
| `ui-ux-systems-designer` | Design the information architecture and interaction model — how the player reads game state and provides input. The i... |
| `unicorn-studio` | Use when embedding and customizing Unicorn Studio interactive animations on the web (embed, responsive sizing, perfor... |
| `unreal-behavior-trees` | Build NPC AI in Unreal Engine 5 with Behavior Trees and Blackboards: composites (Selector/Sequence), tasks, decorator... |
| `unreal-blueprints` | Build Unreal Engine 5 gameplay with Blueprint visual scripting: Blueprint Classes, the Event Graph and Construction S... |
| `unreal-cpp-gameplay` | Write Unreal Engine 5 C++ gameplay code: the UCLASS/UPROPERTY/UFUNCTION reflection macros, the Gameplay Framework (Ga... |
| `unreal-enhanced-input` | Set up player input in Unreal Engine 5 with Enhanced Input: Input Actions, Input Mapping Contexts, modifiers and trig... |
| `unreal-niagara` | Create and control VFX in Unreal Engine 5 with Niagara: systems and emitters, modules and the spawn/update stages, ex... |
| `unreal-packaging` | Package and ship an Unreal Engine 5 project: the Platforms menu Package Project flow, build configurations (Developme... |
| `unreal-project-hygiene` | Use when an Unreal Engine 5 project crashes at random or after a while (often a UObject pointer the garbage collector... |
| `unsplash-asset-images` | Use when you need to pick high-quality Unsplash images for product/design assets (avatars, headshots, portraits, larg... |
| `url-to-motion-design` | Turn a launch film, product video or post at a URL (an X or Twitter post, YouTube, Vimeo, a direct video link) into F... |
| `urp-postprocessing` | Sets up, configures, and debugs URP post-processing with the Volume framework. Use when asked to add or tune effects ... |
| `ux-design` | Section-by-section UX spec authoring for a screen, flow or HUD. Reads the player journey to provide context; also pro... |
| `validate-urp-render-graph-renderer-feature` | Reviews a Unity 6 URP ScriptableRendererFeature that uses the Render Graph API, checking resource wiring, material bi... |
| `vantajs` | Use when adding animated WebGL background effects with Vanta.js (setup, parameters, resizing, performance, integratio... |
| `vertical-slice` | Pre-production validation — end-to-end build to confirm the full loop is achievable before committing to Production. ... |
| `vfx` | Build real-time effects in-engine, 2D (Phaser) or 3D (three.js) — explosions, hit sparks, trails, smoke, pickups, sho... |
| `vibe-game-developer` | Master orchestrator and workflow router for building 2D games in Go with Ebitengine. Coordinates the full game develo... |
| `video-to-superprompt` | Turn a reference video into a super detailed recreation or inspiration prompt. Use when the user provides, mentions, ... |
| `visual-novel` | Build a visual novel: a branching script, character and background display, a text box with choices, |
| `water` | Create realistic procedural water and wet surfaces with Three.js TSL on WebGPU. Use for lakes, rivers, reservoirs, ca... |
| `water-crystal-skill-vfx` | Build the effects of a water and crystal skill as one visual language in Three.js. Water that reads as clear water, n... |
| `weapon-design` | World-class weapon design expertise combining the silhouette mastery of FromSoftware, the functional beauty of WETA W... |
| `web-game-architecture` | - Architecture for browser games: game loop, input, asset loading, audio, networking, and UI shell. Use for Phaser, T... |
| `web-technique-to-skill` | Turn a visual or interaction technique you already built into a reusable web-design skill, by isolating the one mecha... |
| `webgl-3d-object` | Create a real 3D WebGL object with geometric mesh depth, physically based material, directional and ambient lighting,... |
| `webgl-landing-steering` | Use when creating or refining WebGL-heavy landing pages and you need to steer toward a specific visual outcome (premi... |
| `webgl-laser` | Create a fixed full-screen WebGL laser background effect with a thin white-hot vertical core, restrained brand-colore... |
| `woodland-chapter-cameras` | Stage a live Three.js valley with a creek, instanced trees and layered fog across a hero, story chapter and footer us... |
| `workflow-progress-screenshots` | Show the user real screenshots of the work as it progresses, without being asked. Capture the start, the key moment a... |
| `workflow-score-to-target` | Score work out of 10 against a clear rubric, then improve it round by round until every item reaches the target score... |
| `workflow-ship-change` | Ship every change the way the user requires, with the guardrails. Take screenshots of the start, the key moment and t... |
| `workflow-threads-manager` | Oversee the other Claude threads (sessions) working on the same project. Check what each is doing, confirm finished w... |
| `world-logic-checker` | Keep the fiction internally consistent as the game scales. The rules of the world, not the rules of the game. Use thi... |
| `write-like-meng-on-x` | Write, rewrite, review, or continuously refine X/Twitter posts in Meng To's current voice using his deduplicated auth... |
| `x-bookmark-quote-posts` | Check a user's latest X/Twitter bookmarks and turn recent saved posts into source-backed quote-post drafts calibrated... |
