/**
 * Links between the F-15EX hangar and the task board: which board task matches a job,
 * the Expediter's offer to practise it, and the line the hangar shows on return.
 * Phaser-free. Training fiction, like the rest of the board.
 */
import { CODE } from "../../content/afsc.ts";
import type { SortieNode } from "../../rules/types.ts";
import { TASKS, type TaskId, type TaskRecord, type Tier } from "./task-progress.ts";

/**
 * The job step that plays a mini-game, wherever it turns up. Keyed on the step rather
 * than the job, so a random or generated F-15EX job gets the same mini-game as the
 * hand-written one: any Dash-60 delivery plays GENERATOR, and the fuels, egress and
 * avionics specialists' fixes play FUEL PUMPS, EJECTION SEAT and AVIONICS. Which
 * mini-game a player meets follows the random fault on the jet.
 */
export function miniGameForStep(airframeId: string, node: Pick<SortieNode, "kind" | "afscCode" | "label">): TaskId | null {
  if (airframeId !== "f15ex") return null;
  if (node.kind === "equipment") return /DASH-60/i.test(node.label) ? "generator" : null;
  if (node.kind !== "task") return null;
  if (node.afscCode === CODE.fuels) return "fuel";
  if (node.afscCode === CODE.egress) return "seat";
  if (node.afscCode === CODE.avionicsF15) return "avionics";
  return null;
}

/**
 * The writeup a sortie lands with. Jobs with a hands-on step come up more often (`lean`
 * of the time), so a run of sorties keeps meeting the mini-games; any job can still come up.
 */
export function pickWriteup<T extends { id: string }>(jobs: readonly T[], random: () => number = Math.random, lean = 0.6): T | undefined {
  if (jobs.length === 0) return undefined;
  const handsOn = jobs.filter((job) => taskForJob(job.id) !== null);
  const pool = handsOn.length > 0 && random() < lean ? handsOn : jobs;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

/** On the job the mini-game runs at the tier already earned (bronze to start), never a harder one. */
export function jobTier(record: TaskRecord | undefined): Tier {
  return record?.tier ?? "bronze";
}

/** F-15EX jobs whose fault matches a board task. */
const JOB_TASKS: Record<string, TaskId> = {
  "f15ex-generator": "generator",
  "f15ex-fuel-qty": "fuel",
  "f15ex-cft-qty": "fuel",
  "f15ex-qty-owed": "fuel",
  "f15ex-fuel-open": "fuel",
  "f15ex-fuel-panel": "fuel",
  "f15ex-seat-caution": "seat",
  "f15ex-seat-rails": "seat",
  f15ex: "avionics",
  "f15ex-radar": "avionics",
  "f15ex-dark-rack": "avionics",
  "f15ex-display-panel": "avionics",
};

export function taskForJob(jobId: string): TaskId | null {
  return JOB_TASKS[jobId] ?? null;
}

function title(id: TaskId): string {
  return TASKS.find((task) => task.id === id)?.title ?? id.toUpperCase();
}

/**
 * The Expediter's heads-up when the job has a hands-on step. It used to send the player
 * off to TASKS to practise first; the mini-game now plays inside the job instead.
 */
export function stepHeadsUpLine(jobId: string): { title: string; line: string } | null {
  const id = taskForJob(jobId);
  if (!id) return null;
  return { title: "EXPEDITER", line: `THIS JOB HAS A HANDS-ON STEP: ${title(id)}. YOU WILL RUN IT AT THE JET.` };
}

/** Registry key the board writes on exit and the hangar reads (and clears) on resume. */
export const TASK_BOARD_RETURN = "task-board-return";

export type BoardReturn = {
  earned: { id: TaskId; tier: Tier }[];
  /** Set when the board ran one mini-game as a job step: whether the player finished it. */
  step?: { id: TaskId; done: boolean };
};

/** The hangar's line after a mini-game played as a job step. */
export function stepReturnLine(step: { id: TaskId; done: boolean }): { title: string; line: string } {
  return step.done
    ? { title: "EXPEDITER", line: `${title(step.id)} DONE. GOOD WORK. BACK TO THE JOB.` }
    : { title: "EXPEDITER", line: `THE JOB IS WAITING ON ${title(step.id)}. PICK THAT STEP AGAIN WHEN YOU ARE READY.` };
}

/** The line the hangar shows on return: new badges, then back to the job. */
export function returnLine(result: BoardReturn | undefined): { title: string; line: string } {
  const earned = result?.earned ?? [];
  if (earned.length === 0) return { title: "EXPEDITER", line: "WELCOME BACK. YOUR JOB IS WHERE YOU LEFT IT." };
  if (earned.length === 1) {
    const [{ id, tier }] = earned as [{ id: TaskId; tier: Tier }];
    return { title: "EXPEDITER", line: `NICE WORK: ${tier.toUpperCase()} BADGE ON ${title(id)}. BACK TO THE JOB.` };
  }
  return { title: "EXPEDITER", line: `NICE WORK: ${earned.length} NEW BADGES. BACK TO THE JOB.` };
}

/** Read and clear the board's return note, tolerating anything malformed. */
export function takeBoardReturn(registry: { get(key: string): unknown; set(key: string, value: unknown): unknown }): BoardReturn | undefined {
  const value = registry.get(TASK_BOARD_RETURN);
  if (value === undefined) return undefined;
  registry.set(TASK_BOARD_RETURN, undefined);
  if (typeof value !== "object" || value === null || !Array.isArray((value as BoardReturn).earned)) return { earned: [] };
  const earned = (value as BoardReturn).earned.filter((item) => TASKS.some((task) => task.id === item?.id));
  const step = (value as BoardReturn).step;
  const validStep = step && TASKS.some((task) => task.id === step.id) ? { id: step.id, done: step.done === true } : undefined;
  return validStep ? { earned, step: validStep } : { earned };
}
