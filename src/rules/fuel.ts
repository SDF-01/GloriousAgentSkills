/** Refuel minigame rules and fuel to flight-time mapping. Pure logic, no Phaser/DOM. */

/** Flight time with an empty tank (seconds). */
export const MIN_FLIGHT_SECONDS = 60;
/** Flight time with a full tank (seconds). */
export const MAX_FLIGHT_SECONDS = 180;
/** Sortie length when the jet was never refueled in the hangar (the original arcade limit). */
export const DEFAULT_FLIGHT_SECONDS = 130;

export function clampFuel(fuel: number): number {
  return Number.isFinite(fuel) ? Math.min(1, Math.max(0, fuel)) : 0;
}

/** Linear: 0 fuel is 60s, a full tank is 180s. null means no refuel happened. */
export function flightSecondsForFuel(fuel: number | null | undefined): number {
  if (fuel === null || fuel === undefined) return DEFAULT_FLIGHT_SECONDS;
  return Math.round(MIN_FLIGHT_SECONDS + clampFuel(fuel) * (MAX_FLIGHT_SECONDS - MIN_FLIGHT_SECONDS));
}

export const FUEL_GAME = {
  duration: 30,
  /** Seconds of overlap needed to fill the tank. */
  fillSeconds: 14,
  barSize: 0.24,
  iconSize: 0.1,
  gravity: 0.9,
  lift: 2.1,
  maxSpeed: 1.1,
  bounce: 0.35,
} as const;

export type RefuelState = {
  /** Bar bottom edge, 0 (meter floor) to 1 - barSize. */
  bar: number;
  barVel: number;
  /** Icon center, iconSize/2 to 1 - iconSize/2. */
  icon: number;
  iconTarget: number;
  iconWait: number;
  fuel: number;
  time: number;
  overlapping: boolean;
  done: boolean;
};

export function createRefuelState(): RefuelState {
  return {
    bar: 0.3,
    barVel: 0,
    icon: 0.5,
    iconTarget: 0.5,
    iconWait: 0.6,
    fuel: 0,
    time: 0,
    overlapping: false,
    done: false,
  };
}

export function barOverlapsIcon(state: Pick<RefuelState, "bar" | "icon">): boolean {
  const half = FUEL_GAME.iconSize / 2;
  return state.icon + half >= state.bar && state.icon - half <= state.bar + FUEL_GAME.barSize;
}

/** input: -1 down, 0 none, 1 up. rng returns 0..1. */
export function stepRefuel(state: RefuelState, input: -1 | 0 | 1, dt: number, rng: () => number = Math.random): RefuelState {
  if (state.done) return state;
  const next = { ...state };
  const g = FUEL_GAME;

  next.barVel += (input === 1 ? g.lift : -g.gravity) * dt;
  next.barVel = Math.max(-g.maxSpeed, Math.min(g.maxSpeed, next.barVel));
  next.bar += next.barVel * dt;
  const top = 1 - g.barSize;
  if (next.bar < 0) {
    next.bar = 0;
    next.barVel = next.barVel < -0.2 ? -next.barVel * g.bounce : 0;
  } else if (next.bar > top) {
    next.bar = top;
    next.barVel = 0;
  }

  next.iconWait -= dt;
  if (next.iconWait <= 0) {
    const half = g.iconSize / 2;
    next.iconTarget = half + rng() * (1 - g.iconSize);
    next.iconWait = 0.7 + rng() * 1.1;
  }
  const delta = next.iconTarget - next.icon;
  const step = Math.min(Math.abs(delta), 0.42 * dt);
  next.icon += Math.sign(delta) * step;

  next.overlapping = barOverlapsIcon(next);
  if (next.overlapping) next.fuel = clampFuel(next.fuel + dt / g.fillSeconds);
  next.time += dt;
  if (next.fuel >= 1 || next.time >= g.duration) next.done = true;
  return next;
}

export function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
