/**
 * The RED FLAG Python trainer's job catalog, generated from the game's content so the
 * two cannot drift. They had drifted: 115 task shops, 112 equipment names, 138 zones,
 * three tails, the F-22A intro and eight jobs differed when this was introduced.
 *
 * Written to src/redflag/catalog.json by `npm run export:redflag`. A Vitest case fails
 * whenever that file no longer matches this function's output.
 * Step order is not exported: the trainer takes it from the local framework.
 */
import { AIRFRAMES } from "../content/airframes.ts";
import { jobsForAirframe } from "../content/sorties/index.ts";
import type { Sortie } from "../rules/types.ts";

export type RedflagTask = { id: string; afscCode: string; label: string; reply: string };

export type RedflagJob = {
  id: string;
  airframeId: string;
  title: string;
  symbol: string;
  lines: string[];
  finding: string;
  checks: { id: string; label: string }[];
  correctCheckId: string;
  zone: string;
  objective: string;
  tasks: RedflagTask[];
  parallel: boolean;
  dispatch: boolean;
  equipment: string | null;
  tutorial: boolean;
};

export type RedflagCatalog = {
  note: string;
  airframes: { id: string; mds: string; name: string; category: string; tail: string; roster: string[] }[];
  jobs: RedflagJob[];
};

export function redflagJob(sortie: Sortie): RedflagJob {
  const taskNodes = sortie.nodes.filter((node) => node.kind === "task");
  const firstGate = JSON.stringify(taskNodes[0]?.blockedBy ?? []);
  const equipment = sortie.nodes.find((node) => node.kind === "equipment");
  return {
    id: sortie.id,
    airframeId: sortie.airframeId,
    title: sortie.title ?? sortie.id,
    symbol: sortie.symbol,
    lines: sortie.debrief.slice(1),
    finding: sortie.finding,
    checks: sortie.checks.map((check) => ({ id: check.id, label: check.label })),
    correctCheckId: sortie.correctCheckId,
    zone: sortie.zone,
    objective: sortie.learningObjective,
    tasks: taskNodes.map((node) => ({ id: node.id, afscCode: node.afscCode, label: node.label, reply: node.clearedReply })),
    // Parallel tasks share one prerequisite; a sequential chain gates each on the last.
    parallel: taskNodes.length > 1 && taskNodes.every((node) => JSON.stringify(node.blockedBy) === firstGate),
    dispatch: sortie.nodes.some((node) => node.kind === "release"),
    equipment: equipment ? equipment.label.replace(/^DELIVER\s+/, "") : null,
    tutorial: sortie.tutorial,
  };
}

export function redflagCatalog(): RedflagCatalog {
  return {
    note: "Generated from src/content by `npm run export:redflag`. Do not edit by hand. Training fiction. Not a technical order.",
    airframes: AIRFRAMES.map((airframe) => ({
      id: airframe.id,
      mds: airframe.mds,
      name: airframe.name,
      category: airframe.category,
      tail: airframe.tail,
      roster: [...airframe.roster],
    })),
    jobs: AIRFRAMES.flatMap((airframe) => jobsForAirframe(airframe.id).map(redflagJob)),
  };
}

/** One airframe or job per line: valid JSON that still diffs readably. */
export function serializeRedflagCatalog(catalog: RedflagCatalog = redflagCatalog()): string {
  return [
    "{",
    `"note": ${JSON.stringify(catalog.note)},`,
    `"airframes": [\n${catalog.airframes.map((item) => JSON.stringify(item)).join(",\n")}\n],`,
    `"jobs": [\n${catalog.jobs.map((item) => JSON.stringify(item)).join(",\n")}\n]`,
    "}",
    "",
  ].join("\n");
}
