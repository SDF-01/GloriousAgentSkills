/**
 * DEV ONLY. Where each test launcher button sits (playfield coordinates; the visible
 * world runs from about y -32 to y 302). Phaser-free so tests check tap size, overlap
 * and label fit.
 */
import type { Box } from "../tasks/fuel-task.ts";
import { TASKS, TIERS } from "../tasks/task-progress.ts";
import { JUMPS, type Jump } from "./test-jumps.ts";

const COLUMN_X = [8, 166, 324] as const;
const COLUMN_WIDTH = 148;
const ROW_HEIGHT = 22;
const ROW_PITCH = 25;
const TOP_ROW_Y = -4;

export const LAUNCHER_TITLE_Y = -28;
export const GROUP_HEADER_Y = -14;
export const TASK_HEADER_Y = 102;
export const TASK_LABEL_X = 8;
const TASK_ROW_Y = 140;
const TIER_X = [130, 246, 362] as const;
const TIER_WIDTH = 110;
export const LAUNCHER_LINES_Y = [246, 260, 274] as const;

export type LauncherButton = { jump: Jump; box: Box };

/** Group columns along the top: menus, flight, hangar. */
export const TOP_GROUPS = ["MENUS", "FLIGHT", "HANGAR"] as const;

export function groupHeaderX(index: number): number {
  return COLUMN_X[index]!;
}

/** Every launcher button, in keyboard order. */
export function launcherButtons(): LauncherButton[] {
  const buttons: LauncherButton[] = [];
  TOP_GROUPS.forEach((group, column) => {
    JUMPS.filter((jump) => jump.group === group).forEach((jump, row) => {
      buttons.push({ jump, box: { x: COLUMN_X[column]!, y: TOP_ROW_Y + row * ROW_PITCH, width: COLUMN_WIDTH, height: ROW_HEIGHT } });
    });
  });
  const board = JUMPS.find((jump) => jump.id === "tasks")!;
  buttons.push({ jump: board, box: { x: COLUMN_X[0], y: TASK_HEADER_Y + 10, width: COLUMN_WIDTH, height: ROW_HEIGHT } });
  TASKS.forEach((task, row) => {
    TIERS.forEach((tier, column) => {
      const jump = JUMPS.find((item) => item.id === `${task.id}-${tier}`)!;
      buttons.push({ jump, box: { x: TIER_X[column]!, y: TASK_ROW_Y + row * ROW_PITCH, width: TIER_WIDTH, height: ROW_HEIGHT } });
    });
  });
  return buttons;
}

/** The task name to the left of each row of tier buttons. */
export function taskRowLabel(index: number): { text: string; x: number; y: number } {
  return { text: TASKS[index]!.title, x: TASK_LABEL_X, y: TASK_ROW_Y + index * ROW_PITCH + 8 };
}
