/**
 * The hint line under each task: touch wording when the main pointer is a finger,
 * keyboard wording otherwise, and always for the current step. Phaser-free.
 *
 * Note for the merge with security-fixes: that branch has a similar prefersTouch() in
 * src/game/flight-touch.ts. This file keeps its own so local/dev does not edit
 * flight-touch.ts; dedupe after merging.
 */
import type { TaskId } from "./task-progress.ts";

type Media = (query: string) => boolean;

function systemMedia(query: string): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

export function prefersTouchInput(media: Media = systemMedia): boolean {
  return media("(pointer: coarse)");
}

export type HintStep =
  | "board"
  | "result"
  | "over"
  | "generator:plug"
  | "generator:power"
  | "fuel:find"
  | "fuel:gauge"
  | "seat:flags"
  | "seat:call"
  | "avionics:find"
  | "avionics:spare"
  | "avionics:fit"
  | "avionics:restart"
  | "avionics:test";

const TOUCH: Record<HintStep, string> = {
  board: "TAP A ROW FOR ITS NEXT TIER, OR AN EARNED CHIP TO REPLAY IT.",
  result: "TAP A BUTTON IN THE PANEL.",
  over: "OVER THE GOLD TIME. FINISH FOR PRACTICE, OR TAP RETRY.",
  "generator:plug": "DRAG THE CART ACROSS TO THE JET.",
  "generator:power": "PRESS AND HOLD POWER.",
  "fuel:find": "TAP A PUMP TO LISTEN. TAP FLAG UNDER IT IF IT STUTTERS.",
  "fuel:gauge": "TAP THE TANK GAUGE.",
  "seat:flags": "TAP EACH SPOT THAT GLOWS.",
  "seat:call": "TAP THE TEAMMATE TO CALL.",
  "avionics:find": "TAP THE BOX WITH THE RED LIGHT.",
  "avionics:spare": "TAP THE SPARE ON THE CART.",
  "avionics:fit": "TAP THE EMPTY SLOT.",
  "avionics:restart": "TAP RESTART.",
  "avionics:test": "SELF TEST RUNNING.",
};

const KEYS: Record<HintStep, string> = {
  board: "NUMBER KEYS PLAY EACH ROW'S NEXT TIER. ESC BACK TO THE HANGAR.",
  result: "NUMBER KEYS OR ENTER PICK. ESC BACK TO THE TASK BOARD.",
  over: "OVER THE GOLD TIME. FINISH FOR PRACTICE, OR PRESS T TO RETRY.",
  "generator:plug": "RIGHT ARROW MOVES THE CART. ESC BACK TO THE TASK BOARD.",
  "generator:power": "HOLD SPACE OR ENTER FOR POWER. ESC BACK TO THE TASK BOARD.",
  "fuel:find": "NUMBER KEYS LISTEN. ENTER FLAGS THE PUMP YOU HEARD LAST. ESC BACK.",
  "fuel:gauge": "NUMBER KEYS PICK A TANK GAUGE. ESC BACK TO THE TASK BOARD.",
  "seat:flags": "NUMBER KEYS 1 TO 6 PLACE FLAGS. ESC BACK TO THE TASK BOARD.",
  "seat:call": "NUMBER KEYS PICK A TEAMMATE. ESC BACK TO THE TASK BOARD.",
  "avionics:find": "NUMBER KEYS PICK A BOX. ESC BACK TO THE TASK BOARD.",
  "avionics:spare": "S TAKES THE SPARE. ESC BACK TO THE TASK BOARD.",
  "avionics:fit": "NUMBER KEYS FIT THE SPARE IN A SLOT. ESC BACK TO THE TASK BOARD.",
  "avionics:restart": "R RESTARTS. ESC BACK TO THE TASK BOARD.",
  "avionics:test": "SELF TEST RUNNING.",
};

export const HINT_STEPS = Object.keys(TOUCH) as HintStep[];

export function hintFor(step: HintStep, touch: boolean): string {
  return (touch ? TOUCH : KEYS)[step];
}

/** The hint step for a task's current logic step. */
export function playHint(id: TaskId, step: string): HintStep {
  const key = `${id}:${step}`;
  return (HINT_STEPS as string[]).includes(key) ? key as HintStep : "result";
}
