# Computer vision pack audit

Audit date: 2026-12-02. Scope: every `SKILL.md` under `packs/domains/computer-vision/`, the matching `.cursor/commands/gas-cv-*.md` files, sub-pack `ENGAGE.md` routers, the installer walk, and the CLI test. This file records findings. Fixes that follow are noted in the pack history after this audit.

## Method

A script checked all 184 skills for:

- frontmatter `name` equal to the folder name
- `description` starting with `Use for /<name>.`
- a command file whose description and path match the skill
- backtick links to `gas-cv-*` names that are not skills
- each skill named in its sub-pack `ENGAGE.md` (applied skills in the parent `ENGAGE.md`)
- a `Checklist` or `Done when` section
- an em dash in the skill body
- exact duplicate descriptions

`node --test packages/glorious-cli/test/cli.test.js` was run in the same pass (10 tests, pass). A stale `cv-` skill-name search of the pack and the command files returned no hits.

## What passed

- 184 skills, 184 command files, 0 frontmatter mismatches, 0 broken `gas-cv-*` links, 0 skills missing from their router, 0 duplicate descriptions, 0 em dashes.
- `--all-computer-vision` discovers skills by walking `SKILL.md` files, so new sub-packs do not need a hand-written installer list.
- Intentional pairs stay separate because the trigger differs: `gas-cv-pnp-pose` versus `gas-cv-object-pose`, `gas-cv-sim-data` versus `gas-cv-sim-to-real`, `gas-cv-medical` versus `gas-cv-clinical-workflow`, `gas-cv-model-serving` versus `gas-cv-triton`, `gas-cv-robustness` versus `gas-cv-adversarial`, `gas-cv-fm-continuous-training` versus `gas-cv-fm-continual`, `gas-cv-recipe-sports` versus `gas-cv-sports-broadcast`, `gas-cv-privacy-redaction` versus `gas-cv-consent`.

## Findings

1. Seven older skills have no checklist and no `Done when`: `gas-cv-improve-loop`, `gas-cv-bottleneck-diagnosis`, `gas-cv-fm-router`, `gas-cv-model-selection`, `gas-cv-foundation-flywheel`, `gas-cv-metrics`, `gas-cv-labeling`. The flywheel has a Stop list, which is close, but it is not labeled as the exit check.
2. The parent load order stops at performance. It does not tell an agent to open `deploy/ENGAGE.md`, `spatial/ENGAGE.md`, or `governance/ENGAGE.md` before a promotion. `gas-cv-foundation-flywheel` does not name `gas-cv-responsible`.
3. `gas-cv-robustness` does not point at `gas-cv-adversarial`. `gas-cv-privacy-redaction` does not point at `gas-cv-consent`. An agent can finish the pixel test and skip the decision.
4. The parent "when to open" keyword line predates lidar, Triton, DeepStream, and consent. Those requests can miss this file and land in a generic coding skill.
5. `GETTING-STARTED.md` stops at the improve loop and the flywheel. It does not mention the data, deploy, spatial, or governance routers, or this audit.
6. There is no repeatable validator in the repo. The checks above were a one-off script. The next batch can drift without a failing command.
7. Thirty-four skills are under 25 lines. Most are eval cards or a single procedure with a checklist. Padding them would duplicate a neighbor. This is accepted, not a merge list.
8. API names are pinned only where the call is stable (`cv2.solvePnP`, `pyrealsense2`, `pyzbar`, `tritonserver --model-repository`, Mask2Former and CLIPSeg hub ids, Ultralytics `format=`). Everywhere else the skill says to read the installed docs. That is deliberate. A version pin in prose would go stale. Residual risk: YOLO26 and PaddleOCR 3 notes were checked in earlier batches and were not re-fetched from the network in this audit.
9. Lifecycle coverage after batch B runs from capture (`gas-cv-realtime-camera`) through labels, train, eval cards, export, device runtimes, cloud and browser, 3D perception, and a ship checklist. No new skill is required to close a hole that another skill already owns. Mixture ablations, cluster cost, multi-node debug, and GPU memory were folded into `gas-cv-fm-data-curation`, `gas-cv-fm-architecture`, `gas-cv-fm-distributed-train`, and `gas-cv-performance` for that reason.

## Proposals

1. Add `validate_pack.py` next to this file and fail it on name, command, link, and router misses. Warn, then fail once fixed, on a missing checklist.
2. Add a short checklist to the seven skills in finding 1.
3. Extend the parent load order and the flywheel stop list so promotion calls `gas-cv-responsible`.
4. Point robustness at the adversarial skill and redaction at consent.
5. Extend the parent keyword line and `GETTING-STARTED.md` so the new routers are visible.
6. Do not merge the intentional pairs in the "what passed" list. Do not add skills only to reach 200.

## Counts at audit time

184 skills: applied 24, improve 12, foundation 18, tasks 17, data 10, geometry 8, recipes 7, generative 5, effects 10, evals 12, video 3, training 13, ocr 2, runtimes 3, verticals 10, adapters 7, deploy 10, spatial 8, governance 5.

## Implemented after the audit

Proposals 1 through 5 are in the tree: `validate_pack.py` fails the contract checks, the seven skills have checklists, the parent load order and the flywheel name `gas-cv-responsible`, robustness and redaction point at the governance skills, and `GETTING-STARTED.md` names the new routers. Proposal 6 stands: no merge of the intentional pairs, and no filler skills.

