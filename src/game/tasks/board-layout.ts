/**
 * Shared layout and wording for the F-15EX task board and its result band. Phaser-free
 * so tests can check every tap box (at least 44 CSS px at 1024x768, on screen, apart),
 * every label fit and every result choice.
 *
 * Playfield coordinates (480x270). The visible world runs from about y -32 to y 302 on
 * every screen, so the strip above y 0 and below y 258 is usable.
 */
import type { Zone } from "../../rules/types.ts";
import type { Box } from "./fuel-task.ts";
import { TIERS, formatTime, nextTier, recordClear, type TaskId, type TaskProgress, type TaskRecord, type Tier } from "./task-progress.ts";

/** Way back to the board during play: below the hint line, clear of every play area. */
export const PLAY_BACK_BUTTON = { label: "TASK BOARD", x: 388, y: 262, width: 84, height: 22 } as const;
/** Shown during play once gold time is exceeded. */
export const RETRY_BUTTON = { label: "RETRY", x: 296, y: 262, width: 84, height: 22 } as const;
/** The hint line sits between the play area and the bottom buttons. */
export const HINT_Y = 252;
/** Lowest y any play-area tap box may reach (keeps the hint line clear). */
export const PLAY_AREA_BOTTOM = 248;

/** "This jet": a small F-15EX strip above the title, with the task's area marked. */
export const JET_STRIP: Box = { x: 8, y: -30, width: 90, height: 30 };
export const JET_CAPTION = { x: 106, y: -20 } as const;

/** Where each task sits on the jet. Generic training markers, not real locations. */
export const TASK_ZONE: Record<TaskId, Zone> = {
  // The generator socket stays at the nose. The strip mark follows it.
  generator: "nose",
  fuel: "wing",
  seat: "cockpit",
  avionics: "bay",
};

const TASK_AREA: Record<TaskId, string> = {
  generator: "NOSE AREA",
  fuel: "WING AREA",
  seat: "COCKPIT",
  avionics: "FORWARD BAY",
};

export function jetCaption(id: TaskId): string {
  return `F-15EX: ${TASK_AREA[id]} (TRAINING MARKER)`;
}

/** Board rows: the row plays its next tier; the chips to its right pick any open tier. */
export function boardRow(index: number): Box {
  return { x: 32, y: 38 + index * 40, width: 262, height: 34 };
}

export function tierChip(index: number, tierIndex: number): Box {
  return { x: 300 + tierIndex * 50, y: 42 + index * 40, width: 46, height: 26 };
}

export const BOARD_BACK: Box = { x: 32, y: 202, width: 416, height: 28 };

export type ChipState = "earned" | "next" | "locked";

/** Earned tiers can be replayed; the next one is highlighted; later ones are locked. */
export function chipState(record: TaskRecord, tier: Tier): ChipState {
  const earned = record.tier !== null && TIERS.indexOf(tier) <= TIERS.indexOf(record.tier);
  if (earned) return "earned";
  return tier === nextTier(record) ? "next" : "locked";
}

/** The chip's two lines: tier name, then best time, NEXT or LOCKED. */
export function chipLines(record: TaskRecord, tier: Tier): [string, string] {
  const state = chipState(record, tier);
  const best = record.best[tier];
  const second = state === "earned" ? (best === undefined ? "DONE" : formatTime(best)) : state === "next" ? "NEXT" : "LOCKED";
  return [tier.toUpperCase(), second];
}

/** The row's second line: which tier a tap on the row plays. */
export function rowDetail(record: TaskRecord, blurb: string): string {
  const tier = nextTier(record);
  const replay = record.tier === "gold";
  return `${replay ? "REPLAY" : "PLAY"} ${tier.toUpperCase()}. ${blurb}`;
}

/** The result band: a panel over the dimmed, solved scene. */
export const RESULT_SHADE: Box = { x: 0, y: 30, width: 480, height: 218 };
export const RESULT_PANEL: Box = { x: 70, y: 64, width: 340, height: 136 };
export const RESULT_BUTTON_WIDTH = 100;

export function resultButton(index: number, count: number): Box {
  const gap = 10;
  const total = count * RESULT_BUTTON_WIDTH + (count - 1) * gap;
  const x0 = RESULT_PANEL.x + Math.round((RESULT_PANEL.width - total) / 2);
  return { x: x0 + index * (RESULT_BUTTON_WIDTH + gap), y: RESULT_PANEL.y + RESULT_PANEL.height - 36, width: RESULT_BUTTON_WIDTH, height: 26 };
}

/**
 * Settle a finished run: record it (when earned) and plan the result band. One function
 * for the scene and the tests. `anyTier` is the dev test launcher's mode.
 */
export function settleRun(args: {
  progress: TaskProgress;
  id: TaskId;
  tier: Tier;
  elapsedMs: number;
  earned: boolean;
  goldMs: number;
  anyTier?: boolean;
}): { progress: TaskProgress; plan: ResultPlan; newBadge: boolean } {
  const { progress, id, tier, elapsedMs, earned, goldMs, anyTier = false } = args;
  const before = progress[id];
  const after = earned ? recordClear(progress, id, tier, elapsedMs, anyTier) : progress;
  const plan = resultPlan({ tier, earned, elapsedMs, goldMs, before, after: after[id] });
  return { progress: after, plan, newBadge: after[id].tier !== before.tier };
}

export type ResultChoice = { label: string; play: Tier | null };
export type ResultPlan = { banner: string; detail: string; earned: boolean; choices: ResultChoice[]; focus: number };

/**
 * What the result band says and offers. One way back to the board, and the default
 * choice is the next tier (or retry when gold time was missed).
 */
export function resultPlan(args: {
  tier: Tier;
  earned: boolean;
  elapsedMs: number;
  goldMs: number;
  before: TaskRecord;
  after: TaskRecord;
}): ResultPlan {
  const { tier, earned, elapsedMs, goldMs, before, after } = args;
  const best = after.best[tier];
  const time = `TIME ${formatTime(elapsedMs)}`;
  if (!earned) {
    return {
      banner: "OVER GOLD TIME",
      detail: `${time}. GOLD NEEDS ${formatTime(goldMs)} OR LESS.`,
      earned,
      choices: [{ label: "1 RETRY GOLD", play: tier }, { label: "2 TASK BOARD", play: null }],
      focus: 0,
    };
  }
  const newBadge = after.tier !== before.tier;
  const prevBest = before.best[tier];
  const banner = newBadge ? `${tier.toUpperCase()} BADGE!` : prevBest !== undefined && elapsedMs < prevBest ? "NEW BEST!" : "CLEARED!";
  const detail = best === undefined ? time : `${time}   BEST ${formatTime(best)}`;
  const next = nextTier(after);
  const choices: ResultChoice[] = next !== tier
    ? [{ label: `1 TRY ${next.toUpperCase()}`, play: next }, { label: "2 PLAY AGAIN", play: tier }, { label: "3 TASK BOARD", play: null }]
    : [{ label: "1 PLAY AGAIN", play: tier }, { label: "2 TASK BOARD", play: null }];
  return { banner, detail, earned, choices, focus: 0 };
}
