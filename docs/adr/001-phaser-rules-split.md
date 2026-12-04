# ADR 001: Phaser 3 scenes, pure TypeScript rules

## Status

Accepted

## Context

RED X is a 1980s flightline arcade game and a training simulator. The score, the blocked-shop chain, and the win/loss rules have to be testable without a canvas. The picture, input, and sound still need a real 2D game runtime.

The approved plan names Phaser 3. `npm install phaser` currently resolves to Phaser 4, so the version is pinned.

## Decision

Use Phaser 3 as the renderer, scene manager, input host, and sprite timer. Keep sortie state changes in `src/rules`, with no Phaser import. Author jets, shops, and writeups as data under `src/content`. Vitest tests the rules and the catalog. Vite bundles the browser build.

## Alternatives

- Phaser 4: current default on npm, and a different major runtime than the one the plan locked.
- Godot: a full desktop engine. The game is meant to open in a browser on a workstation.
- A form or quiz page: faster to build, and it would not be an arcade game.

## Consequences

- Rules can be tested by calling functions with a fixture sortie.
- Scene code is only allowed to display state and send a shop code, the elapsed second, and a duty-title lookup.
- Phaser stays on the 3.x line until a later decision says otherwise.
- Art is generated pixel art in `public/sprites`, not external asset packs.
