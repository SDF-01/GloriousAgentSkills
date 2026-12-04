# RED FLAG local apparatus

RED FLAG is a local training apparatus for aircraft maintenance questions. It is not a technical order and it is not permission to do maintenance.

The browser cabinet in this repository stays a separate prototype. RED FLAG does not put the TTP source in that cabinet, in git, or on a network.

## What you are practicing

Each job has two phases.

1. Comprehend the fictional writeup: the symbol, the finding, the zone, and the check that matches.
2. Execute the actions in the order stored in the local framework file.

The fictional writeups and aircraft rosters are training judgments. A live session will not start until a local framework file is present. The apparatus does not invent section paths when that file is missing.

## Setup

From the repository root:

```bash
python -m pip install -e ".[dev]"
```

## Local framework

The desktop file `AF 2022 MX TTPs 2.pdf` is Microsoft-protected and labeled CUI. RED FLAG does not read that PDF.

1. Open the file in a reader that is allowed to display it.
2. Create `local/cui/framework.json`. Put section paths in the `section` fields. Keep the file on this machine.
3. Point the process at that folder.

PowerShell:

```powershell
$env:REDFLAG_TTP_DIR = "local\cui"
python -m redflag play f16c f16c
```

`local/cui/` is gitignored. Do not commit the PDF or the outline.

Until `framework.json` is in that folder, `python -m redflag play` stops and explains that the source is missing.

## Framework shape

The committed program understands these comprehend questions: `symbol`, `system`, `zone`, and `check`. It understands these execute kinds: `log`, `dispatch`, `equipment`, `task`, `ops`, and `clear`. The `section` value is a path you copy from the readable export. It is not a quotation.

`decisions.checks` can mark the correct check id for a job. `decisions.taskOrders` can mark the shop order for a job. When a job is absent from those maps, the apparatus uses the fictional job's check and task order, still placed in the execute order from the file.

```json
{
  "title": "Title from the local export",
  "date": "Date from the local export",
  "sourceId": "local-ttp-outline",
  "note": "Local outline. Not for commit.",
  "comprehend": [
    {"id": "symbol", "section": "your-section-path", "asks": "symbol"},
    {"id": "system", "section": "your-section-path", "asks": "system"},
    {"id": "zone", "section": "your-section-path", "asks": "zone"},
    {"id": "check", "section": "your-section-path", "asks": "check"}
  ],
  "execute": [
    {"id": "log", "section": "your-section-path", "kind": "log"},
    {"id": "equipment", "section": "your-section-path", "kind": "equipment"},
    {"id": "tasks", "section": "your-section-path", "kind": "task"},
    {"id": "dispatch", "section": "your-section-path", "kind": "dispatch"},
    {"id": "ops", "section": "your-section-path", "kind": "ops"},
    {"id": "clear", "section": "your-section-path", "kind": "clear"}
  ],
  "decisions": {"checks": {}, "taskOrders": {}}
}
```

Kinds that do not apply to a job are skipped. A Red Dash has no 7-level clear. A job with no ground equipment skips `equipment`. A job that does not call the production superintendent skips `dispatch`.

## Commands

```bash
python -m redflag airframes
python -m redflag jobs f16c
python -m redflag play f16c f16c
```

`play` prints the writeup, asks the comprehend questions as numbered options, then lists every call on the job and accepts the next one. It doesn't show which call is open. A wrong comprehend answer is a miss, and shops stay closed.

## Job catalog

The airframes and jobs come from `src/redflag/catalog.json`, which is generated from the game's content (`src/content`). The trainer and the browser game therefore teach the same jobs. After changing game content, regenerate it:

```bash
npm run export:redflag
```

`npm test` fails while the file is out of date. Step order is not part of the catalog; it still comes from the local framework.

## Checks

```bash
python -m pytest
python -m ruff check src tests
python -m mypy
```

Tests load `tests/fixtures/synthetic-framework.json`. That fixture is not the TTP document and it contains no document text.
