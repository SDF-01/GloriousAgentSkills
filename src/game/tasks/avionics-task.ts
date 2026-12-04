/**
 * AVIONICS quick task (F-15EX task board): "find and swap the faulty box". Training
 * fiction: a generic rack of numbered boxes with status lights, a spare on a cart and a
 * generic self test. No real units, part numbers, connectors or test procedures.
 * Phaser-free so every rule and tap box is tested. Every step is a tap.
 *
 *  - Bronze: tap the box with the red status light.
 *  - Silver: then tap the SPARE on the cart, tap the empty slot, tap RESTART and let
 *            the self test run.
 *  - Gold:   the red light only flickers now and then (an intermittent fault), and
 *            there is a time target.
 *
 * A wrong tap explains itself and costs only time.
 */
import type { Tier } from "./task-progress.ts";
import type { Box } from "./fuel-task.ts";
import { frameMs, newClock, startClock, tickClock, type RunClock } from "./run-clock.ts";

export type AvionicsConfig = { swap: boolean; flicker: boolean; timeLimitMs: number | null };

export const AVIONICS_TIERS: Record<Tier, AvionicsConfig> = {
  bronze: { swap: false, flicker: false, timeLimitMs: null },
  silver: { swap: true, flicker: false, timeLimitMs: null },
  // Gold is timed from the first tap: the swap and the 1.5 s self test fit easily.
  gold: { swap: true, flicker: true, timeLimitMs: 6000 },
};

export const BOX_COUNT = 6;
/** Gold: the red light shows for FLICKER_ON_MS of every FLICKER_PERIOD_MS. */
export const FLICKER_PERIOD_MS = 1400;
export const FLICKER_ON_MS = 450;
/** How long the generic self test takes once RESTART is tapped. */
export const TEST_MS = 1500;

export type AvionicsStep = "find" | "spare" | "fit" | "restart" | "test" | "done";

export type AvionicsState = RunClock & {
  tier: Tier;
  step: AvionicsStep;
  badBox: number;
  testMs: number;
  miss: "box" | "slot" | null;
};

export function startAvionics(tier: Tier, random: () => number = Math.random): AvionicsState {
  return {
    ...newClock(),
    tier,
    step: "find",
    badBox: Math.min(BOX_COUNT - 1, Math.floor(random() * BOX_COUNT)),
    testMs: 0,
    miss: null,
  };
}

/** Whether a box's status light shows red right now. All others show green. */
export function lightRed(state: AvionicsState, box: number): boolean {
  if (box !== state.badBox || state.step !== "find") return false;
  if (!AVIONICS_TIERS[state.tier].flicker) return true;
  return state.shownMs % FLICKER_PERIOD_MS < FLICKER_ON_MS;
}

/** Tap a box in the rack while looking for the fault. */
export function tapBox(state: AvionicsState, box: number): AvionicsState {
  if (state.step !== "find" || box < 0 || box >= BOX_COUNT) return state;
  const tapped = startClock(state);
  if (box !== state.badBox) return { ...tapped, miss: "box" };
  return { ...tapped, miss: null, step: AVIONICS_TIERS[state.tier].swap ? "spare" : "done" };
}

export function takeSpare(state: AvionicsState): AvionicsState {
  if (state.step !== "spare") return state;
  return { ...startClock(state), miss: null, step: "fit" };
}

/** Tap a slot to fit the spare. Only the empty slot takes it. */
export function fitSlot(state: AvionicsState, slot: number): AvionicsState {
  if (state.step !== "fit" || slot < 0 || slot >= BOX_COUNT) return state;
  if (slot !== state.badBox) return { ...startClock(state), miss: "slot" };
  return { ...startClock(state), miss: null, step: "restart" };
}

export function restart(state: AvionicsState): AvionicsState {
  if (state.step !== "restart") return state;
  return { ...startClock(state), miss: null, step: "test", testMs: 0 };
}

export function tickAvionics(state: AvionicsState, dtMs: number): AvionicsState {
  if (state.step === "done") return state;
  const clocked = tickClock(state, dtMs, AVIONICS_TIERS[state.tier].timeLimitMs);
  if (state.step !== "test") return clocked;
  const testMs = Math.min(TEST_MS, state.testMs + frameMs(dtMs));
  return { ...clocked, testMs, step: testMs >= TEST_MS ? "done" : "test" };
}

export function earnedAvionics(state: AvionicsState): boolean {
  return state.step === "done" && !state.overTime;
}

/** Whether a slot is empty right now (the faulty box is out, the spare not yet in). */
export function slotEmpty(state: AvionicsState, slot: number): boolean {
  return slot === state.badBox && (state.step === "spare" || state.step === "fit");
}

/** Whether a slot holds the fitted spare. */
export function slotHasSpare(state: AvionicsState, slot: number): boolean {
  return slot === state.badBox && (state.step === "restart" || state.step === "test" || (state.step === "done" && AVIONICS_TIERS[state.tier].swap));
}

export function avionicsPrompt(state: AvionicsState): string {
  switch (state.step) {
    case "find":
      if (state.miss === "box") return "THAT BOX SHOWS GREEN. WATCH THE LIGHTS.";
      return AVIONICS_TIERS[state.tier].flicker
        ? "ONE LIGHT FLICKERS RED NOW AND THEN. TAP THAT BOX."
        : "WATCH THE STATUS LIGHTS. TAP THE BOX WITH THE RED LIGHT.";
    case "spare":
      return "BOX OUT. TAP THE SPARE ON THE CART.";
    case "fit":
      if (state.miss === "slot") return "THAT SLOT IS FULL. FIT THE SPARE IN THE EMPTY ONE.";
      return "NOW TAP THE EMPTY SLOT TO FIT THE SPARE.";
    case "restart":
      return "SPARE FITTED. TAP RESTART TO RUN THE SELF TEST.";
    case "test":
      return "SELF TEST RUNNING. HOLD ON.";
    default:
      if (state.overTime) return "FIXED, BUT OVER THE GOLD TIME. TRY AGAIN.";
      return AVIONICS_TIERS[state.tier].swap
        ? "SELF TEST PASSED. THE SYSTEM IS BACK UP."
        : "FAULTY BOX FOUND. AVIONICS TAKES IT FROM HERE.";
  }
}

/** The rack: two rows of three boxes. Each whole box is the tap target. */
export function rackBox(index: number): Box {
  const column = index % 3;
  const row = Math.floor(index / 3);
  return { x: 40 + column * 86, y: 52 + row * 58, width: 76, height: 48 };
}

export const RACK_FRAME: Box = { x: 32, y: 44, width: 264, height: 124 };
export const SPARE_BOX: Box = { x: 320, y: 52, width: 110, height: 48 };
export const RESTART_BUTTON: Box = { x: 320, y: 110, width: 110, height: 26 };
/** The self-test bar (not a tap target). */
export const TEST_BAR: Box = { x: 40, y: 190, width: 248, height: 8 };

export function boxLabel(index: number): string {
  return `BOX ${index + 1}`;
}

export const SPARE_LABEL = "SPARE BOX";
export const RESTART_LABEL = "RESTART";
export const EMPTY_LABEL = "EMPTY";
export const NEW_LABEL = "SPARE";
export const TEST_LABEL = "SELF TEST";
