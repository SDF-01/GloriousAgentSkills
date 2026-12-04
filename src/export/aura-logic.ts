/** Pure data dump for Aura Unreal Paper2D. No Phaser. */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CODE } from "../content/afsc.ts";
import { AIRFRAMES } from "../content/airframes.ts";
import { AIRPOWER_PICKER, BASES } from "../content/bases.ts";
import { EQUIPMENT } from "../content/equipment.ts";
import { hangarKindFor, missionConnectMode } from "../content/hangar-env.ts";
import { jobsForAirframe } from "../content/sorties/index.ts";
import { BLOCKER_POINTS, COMPLETION_BONUS, PRIMARY_POINTS } from "../rules/scoring.ts";
import { feedbackFields } from "../game/feedback.ts";
import { FINDING_MARKER_KEYS } from "../game/finding-markers.ts";
import { writeBayStageContract } from "./bay-stage.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = join(ROOT, "docs/aura-handoff");

export function auraLogicPayload() {
  const pickerJobs = AIRPOWER_PICKER.map((id) => {
    const airframe = AIRFRAMES.find((row) => row.id === id)!;
    return {
      airframeId: id,
      mds: airframe.mds,
      name: airframe.name,
      category: airframe.category,
      hangarKind: hangarKindFor(airframe.category),
      missionConnect: missionConnectMode(id),
      roster: airframe.roster,
      jobCount: jobsForAirframe(id).length,
      jobs: jobsForAirframe(id).map((job) => ({
        id: job.id,
        title: job.title ?? job.id,
        zone: job.zone,
        learningObjective: job.learningObjective,
        smeReview: job.smeReview,
        tutorial: job.tutorial ?? false,
        nodes: job.nodes.map((node) => ({
          id: node.id,
          kind: node.kind,
          role: node.role,
          label: node.label,
          afscCode: node.afscCode,
          blockedBy: node.blockedBy,
        })),
        questions: job.questions.map((question) => ({
          id: question.id,
          ask: question.ask,
          prompt: question.prompt,
          correctId: question.correctId,
          choices: question.choices,
        })),
        debrief: job.debrief,
      })),
    };
  });

  return {
    version: "1.0.0",
    product: "AIRPOWER Maintainer Sim",
    trainingBoundary: "Fictional writeups. Not a TO. Not live repair or weapon-loading instruction.",
    scoring: {
      schema: "learning-v1",
      supportTask: BLOCKER_POINTS,
      finalTask: PRIMARY_POINTS,
      completion: COMPLETION_BONUS,
      freeRetries: true,
      flightCoupledToMaintenanceScore: false,
    },
    feedbackFields: feedbackFields(),
    findingMarkers: FINDING_MARKER_KEYS,
    equipment: EQUIPMENT,
    bases: BASES,
    picker: [...AIRPOWER_PICKER],
    codes: CODE,
    airframes: pickerJobs,
  };
}

const SME_HEADER = "jobId,airframeId,mds,title,zone,smeReview,status,reviewer,reviewedAt,notes";
/** status, reviewer, reviewedAt, notes: filled in by SMEs, never by the generator. */
const REVIEW_COLUMNS = 4;

/**
 * Writes the Aura handoff files. Defaults to docs/aura-handoff (npm run export:aura);
 * tests pass a temp dir. Regenerating keeps any review already recorded in
 * sme-review.csv for jobs that still exist; it used to blank those columns on
 * every run, including every `npm test`.
 */
export function writeAuraHandoffFiles(outDir: string = OUT): { logicPath: string; smePath: string; bayPath: string } {
  mkdirSync(outDir, { recursive: true });
  const payload = auraLogicPayload();
  const logicPath = join(outDir, "logic-contract.json");
  writeFileSync(logicPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  const smePath = join(outDir, "sme-review.csv");
  const recorded = existsSync(smePath) ? recordedReviews(readFileSync(smePath, "utf8")) : new Map<string, string[]>();
  const rows = [
    SME_HEADER,
    ...payload.airframes.flatMap((airframe) =>
      airframe.jobs.map((job) =>
        [
          job.id,
          airframe.airframeId,
          airframe.mds,
          csv(job.title),
          job.zone,
          job.smeReview,
          ...(recorded.get(job.id) ?? ["required", "", "", ""]).map(csv),
        ].join(","),
      ),
    ),
  ];
  writeFileSync(smePath, `${rows.join("\n")}\n`, "utf8");
  const bayPath = writeBayStageContract(outDir);
  return { logicPath, smePath, bayPath };
}

/** jobId -> its last four (review) cells, unquoted, from an existing SME CSV. */
export function recordedReviews(text: string): Map<string, string[]> {
  const reviews = new Map<string, string[]>();
  for (const line of text.split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const cells = parseCsvLine(line);
    const id = cells[0];
    if (id && cells.length >= REVIEW_COLUMNS + 6) reviews.set(id, cells.slice(6, 6 + REVIEW_COLUMNS));
  }
  return reviews;
}

/** Minimal RFC 4180 field split for one line (quoted fields, doubled quotes). */
export function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]!;
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      cells.push(cell);
      cell = "";
    } else {
      cell += char;
    }
  }
  cells.push(cell);
  return cells;
}

function csv(value: string): string {
  if (!/[",\n]/.test(value)) return value;
  return `"${value.replaceAll('"', '""')}"`;
}
