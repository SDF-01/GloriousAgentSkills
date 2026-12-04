import { missionConnectMode } from "../content/hangar-env.ts";
import type { FlightFail } from "../rules/flight.ts";
import type { Category, ScoreLine } from "../rules/types.ts";
import { getAircraftState } from "./aircraft-state.ts";

export type RunResult = {
  airframeId: string;
  mds: string;
  score: number;
  ledger: ScoreLine[];
  status: "cleared";
  practice: boolean;
  sortieId: string;
  scoreSubmitted?: boolean;
  chain: string[];
  parallelNote: string | null;
  learningObjective: string;
  missedPrompt: string;
  owningSpecialty: string;
  taskOrder: string;
};

type Registry = {
  set: (key: string, value: unknown) => void;
  get: (key: string) => unknown;
};

const RESULT = "run-result";
const FLIGHT = "flight-report";
const CATEGORY = "category";
const BASE = "base";
const AIRFRAME = "airframe";
const SORTIE = "sortie";
const PRACTICE = "practice";

export function setPractice(registry: Registry, practice: boolean): void {
  registry.set(PRACTICE, practice);
}

export function isPractice(registry: Registry): boolean {
  return registry.get(PRACTICE) === true;
}

export function canFly(result: RunResult, registry?: Registry): boolean {
  // Thin mission-connect never changes maintenance score.
  if (result.practice) return false;
  if (missionConnectMode(result.airframeId) === null) return false;
  if (!registry) return true;
  const aircraft = getAircraftState(registry);
  if (!aircraft || aircraft.airframeId !== result.airframeId) return true;
  // Teaser / degraded opener: fly before hangar work.
  if (aircraft.openingDegradedFlight || aircraft.teaserFlight) return true;
  // Flight tutorial after hangar ER.
  if (aircraft.flightTutorialPending && aircraft.release === "approved") return true;
  return aircraft.release === "approved";
}

export function missionConnectLabel(airframeId: string): string {
  switch (airframeId) {
    case "f22a":
      return "FLY F-22 / ER APPROVED";
    case "f15ex":
      return "FLY F-15EX / ER APPROVED";
    case "awacs":
      return "FLY AWACS LEG / ER APPROVED";
    case "kc135r":
      return "BOOM CONNECT / ER APPROVED";
    case "c17a":
    case "c130j":
      return "AIRDROP CONNECT / ER APPROVED";
    case "uh60":
      return "TRANSIT CONNECT / ER APPROVED";
    default:
      return "MISSION CONNECT / ER APPROVED";
  }
}

export type FlightReport = {
  phase: "cleared" | "failed";
  fail: FlightFail | null;
  elapsed: number;
};

export function setCategory(registry: Registry, category: Category): void {
  registry.set(CATEGORY, category);
}

export function getCategory(registry: Registry): Category | null {
  const value = registry.get(CATEGORY);
  if (
    value === "fighters"
    || value === "cargo"
    || value === "refuelers"
    || value === "bombers"
    || value === "surveillance"
    || value === "helicopters"
  ) {
    return value;
  }
  return null;
}

export function setBase(registry: Registry, baseId: "kadena" | "jber"): void {
  registry.set(BASE, baseId);
}

export function getBase(registry: Registry): "kadena" | "jber" | null {
  const value = registry.get(BASE);
  if (value === "kadena" || value === "jber") return value;
  return null;
}

export function setAirframeId(registry: Registry, airframeId: string): void {
  registry.set(AIRFRAME, airframeId);
}

export function getAirframeId(registry: Registry): string | null {
  const value = registry.get(AIRFRAME);
  return typeof value === "string" ? value : null;
}

export function setSortieId(registry: Registry, sortieId: string): void {
  registry.set(SORTIE, sortieId);
}

export function getSortieId(registry: Registry): string | null {
  const value = registry.get(SORTIE);
  return typeof value === "string" ? value : null;
}

export function setRunResult(registry: Registry, result: RunResult): void {
  registry.set(RESULT, result);
}

export function getRunResult(registry: Registry): RunResult | null {
  const value = registry.get(RESULT);
  if (typeof value !== "object" || value === null) return null;
  const row = value as Partial<RunResult>;
  if (typeof row.score !== "number" || typeof row.mds !== "string" || !Array.isArray(row.ledger)) {
    return null;
  }
  return value as RunResult;
}

export function setFlightReport(registry: Registry, report: FlightReport): void {
  registry.set(FLIGHT, report);
}

export function getFlightReport(registry: Pick<Registry, "get">): FlightReport | null {
  const value = registry.get(FLIGHT);
  if (typeof value !== "object" || value === null) return null;
  const row = value as Partial<FlightReport>;
  if (row.phase !== "cleared" && row.phase !== "failed") return null;
  if (
    row.fail !== null &&
    row.fail !== "collision" &&
    row.fail !== "timeout" &&
    row.fail !== "missed" &&
    row.fail !== "terrain" &&
    row.fail !== "water" &&
    row.fail !== "damage"
  ) {
    return null;
  }
  if (typeof row.elapsed !== "number") return null;
  return value as FlightReport;
}
