# AIRPOWER operations

## Connections

- GitHub: `https://github.com/SDF-01/AIRPOWER`, private.
- Production branch: `main`.
- Host: Vercel, authenticated user `swolem12`, scope `weasel-werx`.
- Project: `airpower`.
- Production URL: `https://airpower-five.vercel.app`, the current verified
  project production domain for Vercel project `airpower`.
- Older alias note: `airpower-pacaf.vercel.app` / `airpower.vercel.app` may
  still exist historically; treat `airpower-five.vercel.app` as production.
- Deployment mode: GitHub integration connected. Pushes to `main` trigger
  production deployments; pull requests receive previews.
- Browser output: Vite static `dist`; no server, database or runtime secrets.
- Scores are browser-local, not shared between devices or origins.

## Local and release checks

Use Node 24, as specified in `.nvmrc`:

```powershell
npm ci
npm run dev
```

Open the URL printed by Vite. For release verification:

```powershell
npm test
npm run build
npm run check:release
```

The release boundary command requires a Git index with reviewed game files.
The build runs TypeScript and regenerates sprites. CI also checks the separate
local Python trainer with synthetic data, never a real local framework.

### Test launcher (dev builds only)

Run the dev server and add `?test` to its URL (`npm run dev` prints the port, 5173 by
default; the team's local server uses 5181, as below) for a launcher that jumps
straight to any part of the game. Each jump seeds the same session and aircraft
state the real path would. Add `?jump=<id>` to skip the launcher; bookmark it.
In test mode music is off, a TEST MENU chip (top right) returns to the launcher,
and task board badges go to `redx.tasks.test.v1`, never the real `redx.tasks.v1`.
Production builds do not contain the launcher.

| Group | Jump | URL |
| --- | --- | --- |
| MENUS | TITLE | `http://localhost:5181/?jump=title` |
| MENUS | BASE SELECT | `http://localhost:5181/?jump=base` |
| MENUS | AIRCRAFT SELECT | `http://localhost:5181/?jump=aircraft` |
| FLIGHT | TEASER FLIGHT | `http://localhost:5181/?jump=teaser-flight` |
| FLIGHT | FLIGHT TUTORIAL | `http://localhost:5181/?jump=flight-tutorial` |
| FLIGHT | FLIGHT RESULT | `http://localhost:5181/?jump=flight-result` |
| HANGAR | GENERATOR JOB | `http://localhost:5181/?jump=hangar-generator` |
| HANGAR | GENERATOR AT BAY | `http://localhost:5181/?jump=hangar-bay` |
| HANGAR | CANOPY / ER JOB | `http://localhost:5181/?jump=hangar-canopy` |
| HANGAR | DEBRIEF | `http://localhost:5181/?jump=debrief` |
| HANGAR | F-22A HANGAR | `http://localhost:5181/?jump=hangar-f22a` |
| TASK BOARD | OPEN TASK BOARD | `http://localhost:5181/?jump=tasks` |
| TASK BOARD | GENERATOR BRONZE | `http://localhost:5181/?jump=generator-bronze` |
| TASK BOARD | GENERATOR SILVER | `http://localhost:5181/?jump=generator-silver` |
| TASK BOARD | GENERATOR GOLD | `http://localhost:5181/?jump=generator-gold` |
| TASK BOARD | FUEL BRONZE | `http://localhost:5181/?jump=fuel-bronze` |
| TASK BOARD | FUEL SILVER | `http://localhost:5181/?jump=fuel-silver` |
| TASK BOARD | FUEL GOLD | `http://localhost:5181/?jump=fuel-gold` |
| TASK BOARD | SEAT BRONZE | `http://localhost:5181/?jump=seat-bronze` |
| TASK BOARD | SEAT SILVER | `http://localhost:5181/?jump=seat-silver` |
| TASK BOARD | SEAT GOLD | `http://localhost:5181/?jump=seat-gold` |
| TASK BOARD | AVIONICS BRONZE | `http://localhost:5181/?jump=avionics-bronze` |
| TASK BOARD | AVIONICS SILVER | `http://localhost:5181/?jump=avionics-silver` |
| TASK BOARD | AVIONICS GOLD | `http://localhost:5181/?jump=avionics-gold` |

## Publication boundaries

Only game source, licensed game art/audio, build scripts, tests and relevant
documentation belong in this repository. Never upload protected PDFs, their
local exports/frameworks, credentials, `.env` files, local caches, editor state,
`output`, `tmp`, or the unrelated extension project. Stage explicit paths and
review `git diff --cached` before every push. Do not blindly add the workspace.

`.gitignore` protects the repository boundary; `.vercelignore` limits CLI
uploads. GitHub-connected builds only receive committed files. The boundary
check is deliberately a path check, not a promise to detect every secret.
Review contents and asset rights separately.

The old unused title image is local-only. The supplied PACAF AIRPOWER logo is
committed as a transparent PNG along with its original source artwork. The
optional `scripts/prepare-logo.py` tool requires Pillow and removes only
edge-connected blue surround, retaining the cyan outline and interior colors.
It is not required by the game build. The local trainer remains a separate product.
Historical planning documents and generated papers are not release artifacts.

The optional Windows art-packing helper accepts `-SourceDirectory` pointing to
your licensed source asset packs. It is not part of `npm run build`; the packed
runtime art is committed so clean builds do not need a personal desktop path.

## Deploy and verify

Vercel uses `npm ci`, `npm test && npm run build`, and `dist` via `vercel.json`.
Tests must pass before Vercel builds a release, independently of GitHub CI.
Asset hashes
under `/assets` are immutable; manually named sprites/audio are not given
immutable caching. There is no SPA fallback hiding missing files.

After initial linking, confirm GitHub integration before relying on push-to-deploy.
If it cannot connect, document that fact and deploy manually only when requested.
Never store Vercel tokens or the machine-local `.vercel` folder in Git.

Check CI, production HTTP status, full page title, favicon, script and image
requests, then complete a practice job in the live game. Verify that missing
assets return errors rather than the HTML page. Confirm the production alias
is public and assigned to this project; a preview or login screen is not proof.

For rollback, promote a previously verified Vercel deployment in the dashboard,
then revert the faulty source commit with a new commit. Never rewrite `main`.

## Adopted Dev Ops material

The user-supplied Agent Dev Ops folder informed the scoped project instructions
and `game-release` skill: safe auto-push, Vercel deployment, test-before-complete,
copy style and reuse of existing UI primitives. These are project-specific
adaptations, not a bulk copy of the template collections. React/Next.js UI
libraries, unrelated cloud/database skills, automatic hooks and template
scripts are intentionally not installed.
