/**
 * GENERATOR quick task (F-15EX task board). Training fiction: it shows the idea that the
 * AGE team brings ground power and the reading is checked, not a real procedure, value or
 * connection point. Phaser-free so every rule is tested; the scene only draws this state.
 *
 *  - Bronze: drag the DASH-60 cart to the jet. Reaching the dock plugs it in.
 *  - Silver: then hold POWER until the needle has sat in the green band long enough.
 *  - Gold:   the same against a 4.5 s target (drag included), with a livelier needle.
 *
 * There is no fail state: missing the gold time just offers another try.
 */
import { newClock, startClock, tickClock, type RunClock } from "./run-clock.ts";
import type { Tier } from "./task-progress.ts";

export const CART_START_X = 70;
export const DOCK_X = 236;
/** Close enough to the dock counts as plugged in. */
export const DOCK_SNAP = 10;
export const CART_STEP = 14;
/** HOLD POWER button in playfield px: 40 tall is about 85 CSS px on a 1024x768 iPad. */
export const POWER_BUTTON = { x: 40, y: 206, width: 160, height: 40 } as const;

/** Needle position is 0 (off) to 1 (full scale). */
export const GREEN_BAND = { low: 0.55, high: 0.75 } as const;
/** Where the needle settles while POWER is held, before any wobble. */
const SETTLE = 0.65;
/** Per-second approach rate toward the settle point, and fall rate when released. */
const RISE = 2.4;
const FALL = 1.6;
/** Time the needle must stay in the band. */
export const STEADY_MS = 1000;

export type GeneratorConfig = { power: boolean; wobble: number; timeLimitMs: number | null };

export const GENERATOR_TIERS: Record<Tier, GeneratorConfig> = {
  bronze: { power: false, wobble: 0, timeLimitMs: null },
  silver: { power: true, wobble: 0, timeLimitMs: null },
  // Gold is a speed tier. The wobble is for feel and stays inside the green band.
  gold: { power: true, wobble: 0.06, timeLimitMs: 4500 },
};

export type GeneratorStep = "plug" | "power" | "done";

export type GeneratorState = RunClock & {
  tier: Tier;
  step: GeneratorStep;
  cartX: number;
  needle: number;
  steadyMs: number;
};

export function startGenerator(tier: Tier): GeneratorState {
  return { ...newClock(), tier, step: "plug", cartX: CART_START_X, needle: 0, steadyMs: 0 };
}

function afterPlug(state: GeneratorState): GeneratorStep {
  return GENERATOR_TIERS[state.tier].power ? "power" : "done";
}

/** Move the cart (drag or arrow keys). Reaching the dock plugs it in and snaps it there. */
export function moveCart(state: GeneratorState, x: number): GeneratorState {
  if (state.step !== "plug") return state;
  const cartX = Math.max(CART_START_X, Math.min(DOCK_X, Math.round(x)));
  if (cartX === state.cartX) return state;
  const moved = startClock(state);
  if (cartX >= DOCK_X - DOCK_SNAP) return { ...moved, cartX: DOCK_X, step: afterPlug(state) };
  return { ...moved, cartX };
}

/** The needle's wobble at a moment in the run (gold only); deterministic for tests. */
export function wobbleAt(config: GeneratorConfig, shownMs: number): number {
  return config.wobble * Math.sin(shownMs / 260) * Math.sin(shownMs / 730 + 1);
}

export function inBand(needle: number): boolean {
  return needle >= GREEN_BAND.low && needle <= GREEN_BAND.high;
}

/** Advance the clock by dtMs. `holding` is true while POWER is pressed. */
export function tickGenerator(state: GeneratorState, dtMs: number, holding: boolean): GeneratorState {
  if (state.step === "done") return state;
  const config = GENERATOR_TIERS[state.tier];
  const dt = Math.max(0, Math.min(dtMs, 100));
  const pressed = holding && state.step === "power" ? startClock(state) : state;
  const clocked = tickClock(pressed, dt, config.timeLimitMs);
  if (state.step !== "power") return clocked;
  let needle = state.needle;
  if (holding) {
    const target = SETTLE + wobbleAt(config, clocked.shownMs);
    needle += (target - needle) * Math.min(1, RISE * dt / 1000);
  } else {
    needle = Math.max(0, needle - FALL * dt / 1000);
  }
  needle = Math.max(0, Math.min(1, needle));
  const steadyMs = holding && inBand(needle) ? state.steadyMs + dt : 0;
  const step: GeneratorStep = steadyMs >= STEADY_MS ? "done" : "power";
  return { ...clocked, needle, steadyMs, step };
}

/** True when the run earns its tier: finished, and inside the gold time if there is one. */
export function earnedTier(state: GeneratorState): boolean {
  return state.step === "done" && !state.overTime;
}

/** The instruction line for the current step. */
export function generatorPrompt(state: GeneratorState): string {
  if (state.step === "plug") return "DRAG THE DASH-60 CART TO THE JET.";
  if (state.step === "power") return "HOLD POWER UNTIL THE NEEDLE STAYS IN THE GREEN.";
  if (state.overTime) return "GENERATOR ONLINE, BUT OVER THE GOLD TIME. TRY AGAIN.";
  return "GENERATOR ONLINE. THE JET HAS GROUND POWER.";
}
