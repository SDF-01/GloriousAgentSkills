import { airframeById } from "../content/airframes.ts";
import { CODE, CREW_CODES } from "../content/afsc.ts";
import { baseById, type BaseId } from "../content/bases.ts";
import { introductionForAirframe } from "../content/sorties/introduction.ts";
import {
  ensureAircraftState,
  mackeyF15exPathPlan,
  mackeyPathSummary,
  patchAircraftState,
} from "./aircraft-state.ts";
import {
  getAirframeId,
  getBase,
  setAirframeId,
  setBase,
  setPractice,
  setRunResult,
  setSortieId,
  type RunResult,
} from "./session.ts";
import { roleInfo } from "./learning-copy.ts";

type Registry = Parameters<typeof getBase>[0];

function clearRun(registry: Registry): void {
  registry.set("run-result", undefined);
  registry.set("flight-report", undefined);
  registry.set("sortie", undefined);
  setPractice(registry, false);
}

export function newTrainingSession(registry: Registry): void {
  clearRun(registry);
  registry.set("base", undefined);
  registry.set("airframe", undefined);
  registry.set("aircraft-state", undefined);
}

export function chooseTrainingBase(registry: Registry, base: BaseId): void {
  clearRun(registry);
  setBase(registry, base);
  registry.set("airframe", undefined);
  registry.set("aircraft-state", undefined);
}

export function trainingSelection(registry: Registry) {
  const baseId = getBase(registry);
  const id = getAirframeId(registry);
  const base = baseId ? baseById(baseId) : undefined;
  const airframe = id ? airframeById(id) : undefined;
  return base && airframe && base.airframes.includes(airframe.id) ? { base, airframe } : null;
}

export function chooseTrainingAircraft(registry: Registry, id: string): void {
  const baseId = getBase(registry);
  const base = baseId ? baseById(baseId) : undefined;
  if (!base?.airframes.includes(id)) throw new Error(`Aircraft ${id} is not available at selected base`);
  clearRun(registry);
  setAirframeId(registry, id);
  const airframe = airframeById(id);
  if (airframe) ensureAircraftState(registry, airframe.id, airframe.tail);
}

export function beginIntroduction(registry: Registry) {
  const selection = trainingSelection(registry);
  if (!selection) throw new Error("Select a base and aircraft before beginning training");
  const job = introductionForAirframe(selection.airframe.id);
  clearRun(registry);
  ensureAircraftState(registry, selection.airframe.id, selection.airframe.tail);
  setPractice(registry, true);
  setSortieId(registry, job.id);
  return job;
}

/**
 * Mackey opener: jump straight into a short teaser sortie, then recover into the hangar tutorial.
 * Used for F-15EX (generator Code 3) and F-22 (radar), and as a short teaser for other picker jets.
 */
export function beginTeaserFlight(registry: Registry): RunResult {
  const selection = trainingSelection(registry);
  if (!selection) throw new Error("Select a base and aircraft before the teaser flight");
  const { airframe } = selection;
  clearRun(registry);
  ensureAircraftState(registry, airframe.id, airframe.tail);
  const openDiscrepancies =
    airframe.id === "f15ex"
      ? ["CODE 3 - LEFT GENERATOR FAIL"]
      : airframe.id === "f22a"
        ? ["Radar dropped intermittently in flight."]
        : ["Postflight writeup waiting after recovery."];
  patchAircraftState(registry, {
    teaserFlight: true,
    openingDegradedFlight: true,
    flightTutorialPending: false,
    tutorialBeat: "teaser",
    release: "notRequested",
    openDiscrepancies,
    radarReady: airframe.id !== "f22a",
    generatorReady: airframe.id !== "f15ex",
  });
  setPractice(registry, false);
  setSortieId(registry, airframe.id === "f15ex" ? "f15ex-generator" : airframe.id);
  const result: RunResult = {
    airframeId: airframe.id,
    mds: airframe.mds,
    sortieId: `${airframe.id}-teaser-sortie`,
    score: 0,
    ledger: [],
    status: "cleared",
    practice: false,
    chain: ["Teaser sortie before hangar recovery"],
    parallelNote: null,
    learningObjective: "Fly a short teaser, recover the same jet, then coordinate the hangar fix.",
    missedPrompt: "",
    owningSpecialty: airframe.id === "f15ex" ? "Electrical" : airframe.id === "f22a" ? "Avionics" : "Crew Chief",
    taskOrder: "FLY, RECOVER, RADIO EXPEDITER",
  };
  setRunResult(registry, result);
  return result;
}

/** After hangar ER: second sortie is the flying tutorial with mission card loadout. */
export function beginFlightTutorial(registry: Registry): RunResult {
  const selection = trainingSelection(registry);
  if (!selection) throw new Error("Select a base and aircraft before the flight tutorial");
  const { airframe } = selection;
  clearRun(registry);
  ensureAircraftState(registry, airframe.id, airframe.tail);
  patchAircraftState(registry, {
    teaserFlight: false,
    openingDegradedFlight: false,
    flightTutorialPending: true,
    tutorialBeat: "flightTutorial",
    release: "approved",
    releaseReason: "Pro Super signed exceptional release.",
    aim9x: 2,
    aim120: 4,
  });
  setPractice(registry, false);
  setSortieId(registry, airframe.id);
  const result: RunResult = {
    airframeId: airframe.id,
    mds: airframe.mds,
    sortieId: `${airframe.id}-flight-tutorial`,
    score: 0,
    ledger: [],
    status: "cleared",
    practice: false,
    chain: ["Flight tutorial after exceptional release"],
    parallelNote: null,
    learningObjective: "Fly the mission brief with AIM-9X and AIM-120 after hangar release.",
    missedPrompt: "",
    owningSpecialty: "Crew Chief",
    taskOrder: "ER, LAUNCH, FLY TUTORIAL",
  };
  setRunResult(registry, result);
  return result;
}

/** @deprecated Prefer beginTeaserFlight. Kept for older F-22 call sites. */
export function beginDegradedRadarFlight(registry: Registry): RunResult {
  const selection = trainingSelection(registry);
  if (!selection || selection.airframe.id !== "f22a") {
    throw new Error("Degraded radar opener is only for the F-22 tutorial");
  }
  return beginTeaserFlight(registry);
}

/**
 * Plain-language roster for the selected aircraft. `firstJob: false` drops the
 * "fly a teaser first" paragraph for the hangar menu, where the player is mid-job.
 */
export function selectedTeamText(registry: Registry, options: { firstJob?: boolean } = {}): string {
  const selection = trainingSelection(registry);
  if (!selection) throw new Error("Select a base and aircraft before meeting the team");
  const { airframe } = selection;
  const firstJob = options.firstJob ?? true;
  return [
    `${airframe.mds} TEAM AT ${selection.base.name}\nMaintainers are the people who look after aircraft. Meet the teammates assigned to yours.`,
    ...["EXPEDITER", ...airframe.roster, CODE.age, "PROSUPER", "OPS", "CLEAR"].map((code) => {
      const role = roleInfo(code);
      const job = CREW_CODES.includes(code)
        ? `Looks after your ${airframe.mds}, its records, servicing, and access.`
          + (airframe.id === "f22a" || airframe.id === "f35a" ? " Also handles hydraulic and electrical/cabin systems on this aircraft." : "")
        : role.job;
      return `${role.name}: ${job}`;
    }),
    // Only before the first job (it repeated on every card), with the F-15EX path when it applies.
    ...(firstJob
      ? [airframe.id === "f15ex"
        // "->" is not in the game font; the path reads as words.
        ? `YOUR FIRST JOB\nYOUR PATH: ${mackeyF15exPathPlan().join(", then ")}.\nYou fly a short teaser first. Then you land, radio the Expediter, clear the generator, get release, and fly the tutorial.`
        : "YOUR FIRST JOB\nYou fly a short teaser first. Then you land, radio the Expediter, and clear the jet for the next sortie."]
      : []),
  ].join("\n\n");
}

/** Current Mackey beat label for the selected aircraft (progression chrome). */
export function trainingPathLabel(registry: Registry): string {
  const selection = trainingSelection(registry);
  if (!selection) return mackeyPathSummary(null);
  const state = ensureAircraftState(registry, selection.airframe.id, selection.airframe.tail);
  return mackeyPathSummary(state);
}
