/** Arcade flight result copy (training fiction). Shared by FlightResultScene. */

import type { FlightFail } from "../rules/flight.ts";

/** Short end-of-sortie banner while FlightScene holds before the result screen. */
export function flightFailBanner(fail: FlightFail | null, phase: "flying" | "cleared" | "failed"): string {
  if (phase === "cleared") return "CLEARED";
  if (phase !== "failed" || !fail) return "";
  switch (fail) {
    case "collision":
      return "FAIL: COLLISION";
    case "timeout":
      return "FAIL: TIME OUT";
    case "missed":
      return "FAIL: OVERSHOT";
    case "terrain":
      return "FAIL: GROUND HIT";
    case "water":
      return "FAIL: WATER HIT";
    case "damage":
      return "FAIL: HIT";
    default: {
      const unreachable: never = fail;
      return String(unreachable);
    }
  }
}

/** One-line retry cue shown under the FAIL banner during the end hold. */
export function flightRetryCue(fail: FlightFail | null): string {
  switch (fail) {
    case "collision":
      return "RETRY: BREAK EARLIER";
    case "timeout":
      return "RETRY: BEAT THE CLOCK";
    case "missed":
      return "RETRY: Q TO SLOW, THEN FIRE";
    case "terrain":
      return "RETRY: PULL UP SOONER";
    case "water":
      return "RETRY: CLIMB ABOVE DECK";
    case "damage":
      return "RETRY: F FLARE, THEN BREAK";
    case null:
      return "";
    default: {
      const unreachable: never = fail;
      return String(unreachable);
    }
  }
}

/**
 * Title line for the teaser recovery screen. A clean or skipped hop is complete.
 * Being shot down is not, and neither is a crash, a timeout, or a miss.
 */
export function teaserResultTitle(fail: FlightFail | null, phase: "cleared" | "failed"): string {
  if (fail === "damage") return "SHOT DOWN.";
  if (fail === null || phase === "cleared") return "TEASER COMPLETE.";
  switch (fail) {
    case "collision":
      return "COLLISION.";
    case "timeout":
      return "OUT OF TIME.";
    case "missed":
      return "TARGET MISSED.";
    case "terrain":
      return "GROUND HIT.";
    case "water":
      return "WATER HIT.";
    default: {
      const unreachable: never = fail;
      return unreachable;
    }
  }
}

/** Short header chip for the same cases. */
export function teaserResultHeader(fail: FlightFail | null, phase: "cleared" | "failed"): string {
  if (fail === "damage") return "SHOT DOWN";
  if (fail === null || phase === "cleared") return "RECOVER";
  return "TEASER ENDED";
}

/**
 * Labeled rows for the flight-result panel.
 * `elapsed` is seconds flown. AIM counts are the loadout still on the jet.
 * `maintPoints` is the maintenance score; flight does not change it.
 */
export function flightStatLines(elapsed: number, aim9x: number, aim120: number, maintPoints: number): readonly string[] {
  return [
    `TIME ${Math.round(elapsed)}S`,
    `AIM-9X ${aim9x}   AIM-120 ${aim120}`,
    `MAINT POINTS ${maintPoints}`,
  ];
}

export function flightOutcomeLine(fail: FlightFail | null, phase: "cleared" | "failed"): string {
  switch (fail) {
    case "collision":
      return "Collided with another jet. Retry: keep space clear and break earlier.";
    case "timeout":
      return "Timer ran out. Retry: finish the target before the clock hits zero.";
    case "missed":
      return "Passed the target without a kill. Retry: slow with Q, then fire.";
    case "terrain":
      return "Hit the ground. Retry: pull up sooner and watch altitude.";
    case "water":
      return "Hit the water. Retry: climb and stay above the deck.";
    case "damage":
      return "Downed by hostile fire. Retry: flare with F and break the lock.";
    case null:
      return phase === "cleared"
        ? "Target destroyed. Cleared for the next training beat."
        : "Flight incomplete. Retry from launch when ready.";
    default: {
      const unreachable: never = fail;
      return String(unreachable);
    }
  }
}
