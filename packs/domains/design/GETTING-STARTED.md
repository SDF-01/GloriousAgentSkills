# Getting started with the design pack

For a teammate who has an app and wants better frontend design out of their agent.

## First session

1. Ask the agent to run `/gas-design-start` in your repo. It reads `package.json`, CSS entry files, and `components.json` and writes down your stack.
2. Pick the problem, not the pack:
   - "This screen feels messy": `/gas-design-visual-hierarchy`, then `/gas-design-critique`.
   - "Our colors and spacing are all over the place": `/gas-design-ds-audit`, then `/gas-design-ds-tokens`.
   - "Make our buttons feel like Apple's": `/gas-design-apple-buttons` (native) or `/gas-design-apple-web-buttons` (web).
   - "Add a 3D hero": `/gas-design-3d-strategy` first.
   - "Is this usable?": `/gas-design-hcd-heuristic-review`, then `/gas-design-hcd-usability-testing`.
3. Let the agent open one or two skills. The routers keep it from loading all of them.
4. End with `/gas-design-critique` on screenshots at mobile and desktop widths.

## Install into an app

```bash
npx glorious-agent-skills equip --profile frontend --extra gas-design-start,gas-design-critique,gas-design-apple-buttons
```

PowerShell: `-ExtraSkills gas-design-start,gas-design-critique`. Each `gas-design-` skill brings its `/gas-design-` command file.

## Where things are

- Router: `packs/domains/design/ENGAGE.md`
- Grouped list: `docs/DESIGN.md`
- Coverage audit: `packs/domains/design/AUDIT.md`
- Validator: `python3 packs/domains/design/validate_pack.py`
