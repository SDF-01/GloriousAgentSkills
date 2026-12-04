/**
 * Two clocks for every task-board run. Phaser-free.
 *
 * - shownMs runs from the moment the task opens. Anything the player watches (a gold
 *   glow fading, a flickering light, a pump's stutter bursts) runs on it.
 * - elapsedMs is the scored time. It starts at the player's first input, so reading the
 *   prompt or getting a finger ready no longer costs time (it used to start on open).
 *
 * Gold's overTime is judged on elapsedMs only.
 */
export type RunClock = {
  started: boolean;
  shownMs: number;
  elapsedMs: number;
  overTime: boolean;
};

export function newClock(): RunClock {
  return { started: false, shownMs: 0, elapsedMs: 0, overTime: false };
}

/** Frames are capped at 100 ms so a stalled tab can't jump the clock. */
export function frameMs(dtMs: number): number {
  return Math.max(0, Math.min(dtMs, 100));
}

/** Advance both clocks; the scored one only once the run has started. */
export function tickClock<T extends RunClock>(state: T, dtMs: number, limitMs: number | null): T {
  const dt = frameMs(dtMs);
  const elapsedMs = state.started ? state.elapsedMs + dt : state.elapsedMs;
  return {
    ...state,
    shownMs: state.shownMs + dt,
    elapsedMs,
    overTime: state.overTime || (limitMs !== null && elapsedMs > limitMs),
  };
}

/** Mark the run as started (the player's first input). */
export function startClock<T extends RunClock>(state: T): T {
  return state.started ? state : { ...state, started: true };
}
