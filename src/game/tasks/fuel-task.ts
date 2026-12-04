/**
 * FUEL PUMPS quick task (F-15EX task board): "find the pump that stutters". Training
 * fiction: generic pumps, flow traces, feed lines and tanks, with no real pump names,
 * pressures, quantities or locations. Phaser-free so every rule and every tap box is
 * tested; the scene only draws this state. Every step is a tap.
 *
 *  - Bronze: three pumps. Tap a pump to listen: its flow trace runs (steady, or a
 *            broken, pulsing line for the one that stutters). Then FLAG it.
 *  - Silver: then follow the flagged pump's feed line: which tank is it starving?
 *  - Gold:   four pumps, and the bad pump stutters only in short bursts, so each trace
 *            has to be watched for about a second. Only the pump being listened to
 *            shows its trace. Timed from the first tap.
 *
 * Prompts never say which pump stutters; only a wrong FLAG says that pump ran steady.
 * A wrong pick explains itself and costs only time: there is no fail state.
 */
import { newClock, startClock, tickClock, type RunClock } from "./run-clock.ts";
import type { Tier } from "./task-progress.ts";

export type FuelConfig = { pumps: 3 | 4; gauges: boolean; bursts: boolean; timeLimitMs: number | null };

export const FUEL_TIERS: Record<Tier, FuelConfig> = {
  bronze: { pumps: 3, gauges: false, bursts: false, timeLimitMs: null },
  silver: { pumps: 3, gauges: true, bursts: false, timeLimitMs: null },
  // Gold: up to four traces watched for about a second each, then the flag and the tank.
  gold: { pumps: 4, gauges: true, bursts: true, timeLimitMs: 8000 },
};

/** Gold: the bad pump stutters for BURST_MS of every BURST_PERIOD_MS. */
export const BURST_PERIOD_MS = 1200;
export const BURST_MS = 360;

export const GAUGE_COUNT = 3;
/**
 * The F-15's tank groups as public cutaways label them: wing tanks either side of the
 * fuselage tanks. Names only; the marks below stay generic, not real quantities.
 */
export const GAUGE_NAMES = ["LEFT WING", "FUSELAGE", "RIGHT WING"] as const;
/** Where each tank's mark sits (0 empty to 1 full). Generic, not real quantities. */
const GAUGE_MARKS = [0.7, 0.5, 0.8] as const;
/** How far the starved tank drops below its mark once it is found. */
const GAUGE_ERROR = 0.32;

/** Which tank each pump feeds. Generic plumbing for the game, not the real jet's. */
export function feedsFor(pumps: number): readonly number[] {
  return pumps === 4 ? [0, 1, 1, 2] : [0, 1, 2];
}

/** Flow trace segments: a steady pump is all on; the stuttering one drops out. */
export const TRACE_SEGMENTS = 12;
const STUTTER = [true, true, false, true, false, false, true, true, false, true, false, true] as const;
/** How fast a stuttering trace scrolls (ms per segment) when motion is allowed. */
const PULSE_MS = 90;

export type FuelStep = "find" | "gauge" | "done";

export type FuelState = RunClock & {
  tier: Tier;
  step: FuelStep;
  pumps: number;
  badPump: number;
  listened: number[];
  /** The pump last listened to; FLAG acts on it. */
  selected: number | null;
  /** Gold: where in its burst cycle the bad pump starts, so bursts aren't predictable. */
  burstPhaseMs: number;
  /** The last wrong pick, for the prompt. Cleared by the next right move. */
  miss: "pump" | "gauge" | null;
};

/** `random` returns [0, 1); the scene passes Math.random, tests pass a fixed one. */
export function startFuel(tier: Tier, random: () => number = Math.random): FuelState {
  const pumps = FUEL_TIERS[tier].pumps;
  return {
    ...newClock(),
    tier,
    step: "find",
    pumps,
    badPump: Math.min(pumps - 1, Math.floor(random() * pumps)),
    listened: [],
    selected: null,
    burstPhaseMs: Math.floor(random() * BURST_PERIOD_MS),
    miss: null,
  };
}

/** The tank the bad pump feeds: the one silver and gold ask about. */
export function starvedTank(state: FuelState): number {
  return feedsFor(state.pumps)[state.badPump] ?? 0;
}

/** Tap a pump: listen to it, which runs its trace and selects it for FLAG. */
export function listen(state: FuelState, pump: number): FuelState {
  if (state.step !== "find" || pump < 0 || pump >= state.pumps) return state;
  const listened = state.listened.includes(pump) ? state.listened : [...state.listened, pump];
  return { ...startClock(state), listened, selected: pump, miss: null };
}

/** FLAG the selected pump. Only a pump that has been listened to can be flagged. */
export function flagPump(state: FuelState, pump: number = state.selected ?? -1): FuelState {
  if (state.step !== "find" || !state.listened.includes(pump)) return state;
  if (pump !== state.badPump) return { ...state, selected: pump, miss: "pump" };
  return { ...state, selected: pump, miss: null, step: FUEL_TIERS[state.tier].gauges ? "gauge" : "done" };
}

/** Tap a tank (silver and gold): the right one is fed by the flagged pump. */
export function pickGauge(state: FuelState, gauge: number): FuelState {
  if (state.step !== "gauge" || gauge < 0 || gauge >= GAUGE_COUNT) return state;
  if (gauge !== starvedTank(state)) return { ...state, miss: "gauge" };
  return { ...state, miss: null, step: "done" };
}

export function tickFuel(state: FuelState, dtMs: number): FuelState {
  if (state.step === "done") return state;
  return tickClock(state, dtMs, FUEL_TIERS[state.tier].timeLimitMs);
}

export function earnedFuel(state: FuelState): boolean {
  return state.step === "done" && !state.overTime;
}

/** Whether the bad pump is stuttering right now (always, below gold). */
export function stuttering(state: FuelState): boolean {
  if (!FUEL_TIERS[state.tier].bursts) return true;
  return (state.shownMs + state.burstPhaseMs) % BURST_PERIOD_MS < BURST_MS;
}

export type Trace = { segments: boolean[]; stutter: boolean };

/**
 * A pump's flow trace right now, or null when it isn't showing. Below gold, every pump
 * listened to keeps its trace; in gold only the pump being listened to does. A steady
 * pump is all on. The bad pump shows the broken STUTTER line while it stutters, scrolled
 * with time when `animate` is on (reduced motion holds it still); between gold bursts
 * it looks steady, like the others.
 */
export function pumpTrace(state: FuelState, pump: number, animate = true): Trace | null {
  if (!state.listened.includes(pump)) return null;
  if (FUEL_TIERS[state.tier].bursts && state.step === "find" && pump !== state.selected) return null;
  const steady = { segments: Array.from({ length: TRACE_SEGMENTS }, () => true), stutter: false };
  if (pump !== state.badPump || !stuttering(state)) return steady;
  const shift = animate ? Math.floor(state.shownMs / PULSE_MS) % TRACE_SEGMENTS : 0;
  return { segments: STUTTER.map((_, i) => STUTTER[(i + shift) % TRACE_SEGMENTS]!), stutter: true };
}

/**
 * A tank's level and mark (0 to 1). Every tank reads on its mark until the starved one
 * is found, so the feed line, not the gauge, is what answers the question.
 */
export function gaugeReading(state: FuelState, gauge: number): { level: number; mark: number } {
  const mark = GAUGE_MARKS[gauge] ?? 0.5;
  if (state.step !== "done" || gauge !== starvedTank(state)) return { level: mark, mark };
  const level = mark - GAUGE_ERROR >= 0.08 ? mark - GAUGE_ERROR : mark + GAUGE_ERROR;
  return { level, mark };
}

export function fuelPrompt(state: FuelState): string {
  const name = (pump: number | null) => `PUMP ${(pump ?? 0) + 1}`;
  if (state.step === "find") {
    if (state.miss === "pump") return `${name(state.selected)} RUNS STEADY. LISTEN TO THE NEXT.`;
    if (state.selected === null) return "TAP EACH PUMP TO LISTEN. FLAG THE ONE THAT STUTTERS.";
    return `LISTENING TO ${name(state.selected)}. WATCH ITS TRACE.`;
  }
  if (state.step === "gauge") {
    if (state.miss === "gauge") return "A STEADY PUMP FEEDS THAT TANK. FOLLOW THE LINE.";
    return `WHICH TANK IS ${name(state.badPump)} STARVING? FOLLOW ITS FEED LINE.`;
  }
  if (state.overTime) return "FOUND IT, BUT OVER THE GOLD TIME. TRY AGAIN.";
  return "FAULT FOUND. FUEL SYSTEMS TAKES IT FROM HERE.";
}

export type Box = { x: number; y: number; width: number; height: number };

const VIEW_WIDTH = 480;

/** Pump cards in one centred row. Each whole card is the tap target. */
export function pumpCard(index: number, count: number): Box {
  const width = count === 4 ? 100 : 120;
  const gap = 12;
  const x0 = Math.round((VIEW_WIDTH - (count * width + (count - 1) * gap)) / 2);
  return { x: x0 + index * (width + gap), y: 40, width, height: 62 };
}

/** Room kept at a card's right edge, under it, for the pump's feed line. */
const FEED_LANE = 28;

/** The FLAG button under the pump being listened to, left of its feed line. */
export function flagButton(index: number, count: number): Box {
  const card = pumpCard(index, count);
  return { x: card.x, y: card.y + card.height + 4, width: card.width - FEED_LANE, height: 24 };
}

/** Tanks in one centred row (silver and gold). Each whole tank is the tap target. */
export function gaugeBox(index: number): Box {
  const width = 70;
  const gap = 30;
  const x0 = Math.round((VIEW_WIDTH - (GAUGE_COUNT * width + (GAUGE_COUNT - 1) * gap)) / 2);
  return { x: x0 + index * (width + gap), y: 140, width, height: 84 };
}

export type Point = { x: number; y: number };

/**
 * A pump's feed line to its tank: down the card's right edge (clear of the FLAG button),
 * across in the gap above the tanks, then into the tank's top. It used to run straight
 * from the card's centre and passed under the FLAG button.
 */
export function feedPath(pump: number, pumps: number): Point[] {
  const card = pumpCard(pump, pumps);
  const flag = flagButton(pump, pumps);
  const tank = gaugeBox(feedsFor(pumps)[pump] ?? 0);
  const laneX = card.x + card.width - Math.round(FEED_LANE / 2);
  const acrossY = Math.round((flag.y + flag.height + tank.y) / 2);
  const tankX = Math.round(tank.x + tank.width / 2);
  return [
    { x: laneX, y: card.y + card.height },
    { x: laneX, y: acrossY },
    { x: tankX, y: acrossY },
    { x: tankX, y: tank.y },
  ];
}

export function pumpLabel(index: number): string {
  return `PUMP ${index + 1}`;
}

/** Short enough for the 4-pump layout's narrower button; it sits under its own pump. */
export function flagLabel(_index: number): string {
  return "FLAG IT";
}

export const LISTEN_HINT = "TAP TO LISTEN";
