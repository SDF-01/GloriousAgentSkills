/**
 * EJECTION SEAT quick task (F-15EX task board): "make it safe, then call Egress".
 * Training fiction with one message only: mark the seat safe before anyone works near
 * it, and the seat belongs to the Egress specialists, not the crew chief. The seat is
 * a generic outline and the flag spots are generic numbered markers. There are no real
 * safing steps, pin locations, components or connectors here. Phaser-free so every
 * rule and tap box is tested. Every step is a tap.
 *
 *  - Bronze: hang SAFE flags on the 2 glowing spots, then CALL EGRESS.
 *  - Silver: 4 glowing spots, then pick Egress from a line-up of teammates.
 *  - Gold:   the 4 spots glow only briefly, so place them from memory, inside a time
 *            target. A wrong spot shows them again for a moment (it only costs time).
 */
import type { Tier } from "./task-progress.ts";
import type { Box } from "./fuel-task.ts";
import { newClock, startClock, tickClock, type RunClock } from "./run-clock.ts";

export type SeatConfig = { flags: 2 | 4; lineup: boolean; glowMs: number | null; timeLimitMs: number | null };

export const SEAT_TIERS: Record<Tier, SeatConfig> = {
  bronze: { flags: 2, lineup: false, glowMs: null, timeLimitMs: null },
  silver: { flags: 4, lineup: true, glowMs: null, timeLimitMs: null },
  // Gold is timed from the first tap, after the 2 s glow has been seen.
  gold: { flags: 4, lineup: true, glowMs: 2000, timeLimitMs: 6000 },
};

/** Candidate flag spots on the generic seat outline; some of them glow each run. */
export const SPOT_COUNT = 6;
/** How long the spots glow again after a wrong tap in gold. */
export const REGLOW_MS = 1000;

export const TEAMMATES = ["CREW CHIEF", "AVIONICS", "EGRESS", "FUEL SYSTEMS"] as const;
export type Teammate = (typeof TEAMMATES)[number];

export type SeatStep = "flags" | "call" | "done";

export type SeatState = RunClock & {
  tier: Tier;
  step: SeatStep;
  /** Spots that need a flag this run. */
  required: number[];
  placed: number[];
  /** Gold: the spots glow until this shownMs. */
  glowUntilMs: number;
  miss: "spot" | "teammate" | null;
  /** The teammate picked by mistake, for the prompt. */
  wrongTeammate: Teammate | null;
};

export function startSeat(tier: Tier, random: () => number = Math.random): SeatState {
  const config = SEAT_TIERS[tier];
  const pool = Array.from({ length: SPOT_COUNT }, (_, i) => i);
  const required: number[] = [];
  while (required.length < config.flags) {
    const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
    required.push(pool.splice(index, 1)[0]!);
  }
  required.sort((a, b) => a - b);
  return {
    ...newClock(),
    tier,
    step: "flags",
    required,
    placed: [],
    glowUntilMs: config.glowMs ?? Number.POSITIVE_INFINITY,
    miss: null,
    wrongTeammate: null,
  };
}

/** Whether the needed spots are glowing right now (always, below gold). */
export function spotsGlowing(state: SeatState): boolean {
  return state.shownMs < state.glowUntilMs;
}

/** Tap a spot: a needed spot gets a SAFE flag; any other spot is a miss. */
export function tapSpot(state: SeatState, spot: number): SeatState {
  if (state.step !== "flags" || spot < 0 || spot >= SPOT_COUNT || state.placed.includes(spot)) return state;
  const tapped = startClock(state);
  if (!state.required.includes(spot)) {
    const glowUntilMs = SEAT_TIERS[state.tier].glowMs === null ? state.glowUntilMs : state.shownMs + REGLOW_MS;
    return { ...tapped, miss: "spot", glowUntilMs };
  }
  const placed = [...state.placed, spot];
  const step: SeatStep = placed.length === state.required.length ? "call" : "flags";
  return { ...tapped, placed, step, miss: null };
}

/** The teammates offered once the seat is marked safe. Bronze offers Egress only. */
export function seatTeammates(tier: Tier): readonly Teammate[] {
  return SEAT_TIERS[tier].lineup ? TEAMMATES : ["EGRESS"];
}

export function callTeammate(state: SeatState, who: Teammate): SeatState {
  if (state.step !== "call" || !seatTeammates(state.tier).includes(who)) return state;
  if (who !== "EGRESS") return { ...state, miss: "teammate", wrongTeammate: who };
  return { ...state, step: "done", miss: null, wrongTeammate: null };
}

export function tickSeat(state: SeatState, dtMs: number): SeatState {
  if (state.step === "done") return state;
  return tickClock(state, dtMs, SEAT_TIERS[state.tier].timeLimitMs);
}

export function earnedSeat(state: SeatState): boolean {
  return state.step === "done" && !state.overTime;
}

export function seatPrompt(state: SeatState): string {
  if (state.step === "flags") {
    if (state.miss === "spot") return "NO FLAG GOES THERE. WATCH FOR THE GLOWING SPOTS.";
    if (!spotsGlowing(state)) return "PLACE THE SAFE FLAGS WHERE THE SPOTS GLOWED.";
    return "TAP EACH GLOWING SPOT TO HANG A SAFE FLAG.";
  }
  if (state.step === "call") {
    if (state.miss === "teammate") return `NOT ${state.wrongTeammate}. EGRESS OWNS THE SEAT.`;
    return SEAT_TIERS[state.tier].lineup ? "SEAT MARKED SAFE. WHO WORKS ON THE SEAT?" : "SEAT MARKED SAFE. NOW CALL EGRESS.";
  }
  if (state.overTime) return "SAFE AND CALLED, BUT OVER THE GOLD TIME. TRY AGAIN.";
  return "SEAT MARKED SAFE AND EGRESS CALLED. THEY TAKE IT FROM HERE.";
}

/** The generic seat outline the spots sit on. */
export const SEAT_AREA: Box = { x: 40, y: 40, width: 200, height: 182 };

/** Flag spots: two columns of three over the outline. Each box is the tap target. */
export function spotBox(spot: number): Box {
  const column = spot % 2;
  const row = Math.floor(spot / 2);
  return { x: SEAT_AREA.x + 30 + column * 100, y: SEAT_AREA.y + 24 + row * 52, width: 40, height: 26 };
}

/** Teammate buttons in a column to the right of the seat. */
export function teammateBox(index: number): Box {
  return { x: 280, y: 64 + index * 34, width: 180, height: 26 };
}

export function spotLabel(spot: number): string {
  return String(spot + 1);
}

export const SAFE_FLAG = "SAFE";

export function teammateLabel(tier: Tier, who: Teammate): string {
  return SEAT_TIERS[tier].lineup ? who : `CALL ${who}`;
}
