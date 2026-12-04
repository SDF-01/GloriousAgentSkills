/** Persistent aircraft record across teaser flight, hangar tutorial, and sorties. Training fiction only. */

import { isAirpowerPicker } from "../content/bases.ts";

export type ReleaseStatus = "notRequested" | "denied" | "approved";

/** Mackey loop: teaser flight → hangar → flight tutorial → open cycle. */
export type TutorialBeat = "teaser" | "hangar" | "flightTutorial" | "open" | "radar" | "tire" | "complete";

export type AircraftState = {
  airframeId: string;
  tail: string;
  openDiscrepancies: string[];
  radarReady: boolean;
  tireReady: boolean;
  generatorReady: boolean;
  inspected: boolean;
  prdWorked: boolean;
  groundFindCleared: boolean;
  weaponsPostLoadDone: boolean;
  canopyCleared: boolean;
  erWalkaroundPending: boolean;
  openingDegradedFlight: boolean;
  teaserFlight: boolean;
  flightTutorialPending: boolean;
  /** Set once the flight tutorial has been flown; later releases offer a normal mission. */
  flightTutorialFlown: boolean;
  release: ReleaseStatus;
  releaseReason: string;
  tutorialBeat: TutorialBeat | null;
  flightsCompleted: number;
  aim9x: number;
  aim120: number;
  hasCft: boolean;
  /** Hangar refuel result 0..1 for the next sortie; null means never refueled. */
  fuel: number | null;
};

type Registry = {
  set?: (key: string, value: unknown) => void;
  get: (key: string) => unknown;
};

const KEY = "aircraft-state";

export function defaultAircraftState(airframeId: string, tail: string): AircraftState {
  // Full AIRPOWER picker uses the Mackey teaser → hangar → flight tutorial loop.
  const mackeyStarter = isAirpowerPicker(airframeId);
  return {
    airframeId,
    tail,
    openDiscrepancies: [],
    radarReady: airframeId !== "f22a",
    tireReady: true,
    generatorReady: airframeId !== "f15ex",
    inspected: false,
    prdWorked: false,
    groundFindCleared: false,
    weaponsPostLoadDone: false,
    canopyCleared: false,
    erWalkaroundPending: false,
    openingDegradedFlight: false,
    teaserFlight: false,
    flightTutorialPending: false,
    flightTutorialFlown: false,
    release: "notRequested",
    releaseReason: "",
    tutorialBeat: mackeyStarter ? "teaser" : "open",
    flightsCompleted: 0,
    aim9x: 2,
    aim120: 4,
    hasCft: airframeId === "f15ex",
    fuel: null,
  };
}

export function setAircraftState(registry: Registry, state: AircraftState): void {
  registry.set?.(KEY, state);
}

export function getAircraftState(registry: Registry): AircraftState | null {
  const value = registry.get(KEY);
  if (typeof value !== "object" || value === null) return null;
  const row = value as Partial<AircraftState>;
  if (typeof row.airframeId !== "string" || typeof row.tail !== "string") return null;
  if (row.release !== "notRequested" && row.release !== "denied" && row.release !== "approved") {
    return null;
  }
  return {
    ...defaultAircraftState(row.airframeId, row.tail),
    ...row,
  } as AircraftState;
}

export function ensureAircraftState(registry: Registry, airframeId: string, tail: string): AircraftState {
  const existing = getAircraftState(registry);
  if (existing && existing.airframeId === airframeId) return existing;
  const next = defaultAircraftState(airframeId, tail);
  setAircraftState(registry, next);
  return next;
}

export function patchAircraftState(registry: Registry, patch: Partial<AircraftState>): AircraftState | null {
  const current = getAircraftState(registry);
  if (!current) return null;
  const next = { ...current, ...patch };
  setAircraftState(registry, next);
  return next;
}

export function markReleaseApproved(registry: Registry, reason = "Pro Super signed exceptional release."): AircraftState | null {
  return patchAircraftState(registry, { release: "approved", releaseReason: reason });
}

export function markReleaseDenied(registry: Registry, reason: string): AircraftState | null {
  return patchAircraftState(registry, { release: "denied", releaseReason: reason });
}

/**
 * After a released job: queue the flight tutorial, but only until it has been flown.
 * Every release used to re-queue it, so the debrief offered "FLY TUTORIAL" forever.
 */
export function offerFlightTutorial(registry: Registry): AircraftState | null {
  const current = getAircraftState(registry);
  if (!current || current.flightTutorialFlown) return current;
  return patchAircraftState(registry, { flightTutorialPending: true, tutorialBeat: "flightTutorial" });
}

export function recordFlightComplete(registry: Registry): AircraftState | null {
  const current = getAircraftState(registry);
  if (!current) return null;
  const flightsCompleted = current.flightsCompleted + 1;

  if (current.teaserFlight || current.tutorialBeat === "teaser") {
    const openDiscrepancies =
      current.airframeId === "f15ex"
        ? ["CODE 3 - LEFT GENERATOR FAIL"]
        : current.airframeId === "f22a"
          ? ["Radar dropped intermittently in flight."]
          : ["Postflight writeup waiting in the hangar."];
    return patchAircraftState(registry, {
      flightsCompleted,
      teaserFlight: false,
      openingDegradedFlight: false,
      tutorialBeat: "hangar",
      openDiscrepancies,
      release: "notRequested",
      releaseReason: "",
      generatorReady: current.airframeId !== "f15ex",
      radarReady: current.airframeId !== "f22a",
      inspected: false,
      prdWorked: false,
      groundFindCleared: false,
      canopyCleared: false,
      erWalkaroundPending: false,
    });
  }

  if (current.flightTutorialPending || current.tutorialBeat === "flightTutorial") {
    return patchAircraftState(registry, {
      flightsCompleted,
      flightTutorialPending: false,
      flightTutorialFlown: true,
      tutorialBeat: "open",
      release: "notRequested",
      releaseReason: "",
      openDiscrepancies: [],
    });
  }

  // Legacy F-22 tire beat after first maintained flight.
  if (current.airframeId === "f22a" && flightsCompleted === 1 && current.tutorialBeat === "radar") {
    return patchAircraftState(registry, {
      flightsCompleted,
      tutorialBeat: "tire",
      openDiscrepancies: current.tireReady ? [] : ["Low tire pressure after recovery."],
      release: "notRequested",
      releaseReason: "",
    });
  }

  return patchAircraftState(registry, {
    flightsCompleted,
    tutorialBeat: current.tutorialBeat === "tire" ? "complete" : current.tutorialBeat === "radar" ? "complete" : "open",
    openDiscrepancies: [],
    release: "notRequested",
    releaseReason: "",
  });
}

/** Jobs that are the walkaround's own follow-up; asking for release there never redirects. */
const CANOPY_JOBS: Readonly<Record<string, string>> = { f22a: "f22a-canopy", f15ex: "f15ex-canopy" };

/** The canopy follow-up job an exceptional-release walkaround sends this airframe to. */
export function canopyJobFor(airframeId: string): string | undefined {
  return CANOPY_JOBS[airframeId];
}

/**
 * Whether asking the Pro Super for exceptional release should first run the walkaround
 * (which finds canopy film and sends the player to the canopy job) instead of releasing.
 * Only the F-22 and F-15EX tutorial loops use it, once, until the canopy is cleaned.
 */
export function erWalkaroundRequired(view: {
  airframeId: string;
  sortieId: string;
  releaseReady: boolean;
  aircraft: AircraftState | null;
}): boolean {
  const canopyJob = canopyJobFor(view.airframeId);
  return view.releaseReady
    && canopyJob !== undefined
    && view.sortieId !== canopyJob
    && view.aircraft !== null
    && !view.aircraft.canopyCleared
    && !view.aircraft.erWalkaroundPending;
}

export function hangarJobIdFor(state: AircraftState): string {
  if (state.airframeId === "f15ex" && state.tutorialBeat === "hangar" && !state.generatorReady) {
    return "f15ex-generator";
  }
  if (state.airframeId === "f22a" && (state.tutorialBeat === "hangar" || state.tutorialBeat === "radar")) return "f22a";
  if (state.airframeId === "f22a" && state.tutorialBeat === "tire") return "f22a-tire";
  // Same-tail recover: primary id is a fallback; callers should prefer randomHangarJobForAirframe.
  return state.airframeId;
}

export function flightPrepNote(state: AircraftState | null): string {
  if (!state) return "Maintenance preparation status is unknown.";
  if (state.airframeId === "f15ex") {
    return state.generatorReady
      ? "Generator work completed before launch: electrical power is available."
      : "Generator still open. Power cues stay limited until the hangar clears it.";
  }
  if (state.airframeId === "f22a") {
    return state.radarReady
      ? "Radar support completed before launch: improved targeting display available."
      : "Radar still degraded from the open writeup. Targeting cues stay limited.";
  }
  if (state.openDiscrepancies.length > 0) {
    return "Hangar writeup is open. Clear it with the Expediter before the next launch.";
  }
  return "Jet is ready for the next training sortie.";
}

/** Ordered Mackey beats for F-15EX (and other AIRPOWER picker starters). */
export const MACKEY_PATH_STEPS: readonly TutorialBeat[] = [
  "teaser",
  "hangar",
  "flightTutorial",
  "open",
] as const;

/** Short UI label for the current Mackey progression beat. */
export function mackeyPathLabel(beat: TutorialBeat | null): string {
  switch (beat) {
    case "teaser":
      return "1/4 TEASER FLIGHT";
    case "hangar":
      return "2/4 HANGAR REPAIR + ER";
    case "flightTutorial":
      return "3/4 FLIGHT TUTORIAL";
    case "open":
      return "4/4 OPEN CYCLE: MORE JOBS";
    case "radar":
      return "LEGACY RADAR BEAT";
    case "tire":
      return "LEGACY TIRE BEAT";
    case "complete":
      return "TUTORIAL COMPLETE";
    case null:
      return "PATH UNKNOWN";
    default: {
      const _exhaustive: never = beat;
      return _exhaustive;
    }
  }
}

/** One-line Mackey path summary for session/progression chrome. */
export function mackeyPathSummary(state: AircraftState | null): string {
  if (!state) return "MACKEY PATH: PATH UNKNOWN";
  return `MACKEY PATH: ${mackeyPathLabel(state.tutorialBeat)}`;
}

/** Explicit F-15EX path plan (product lock: playable airframe stays f15ex-only). */
export function mackeyF15exPathPlan(): readonly string[] {
  return [
    "TEASER FLIGHT (short degraded sortie)",
    "HANGAR: clear CODE 3 generator, get ER",
    "FLIGHT TUTORIAL (AIM-9X / AIM-120 brief)",
    "OPEN CYCLE: more hangar jobs on the same tail",
  ] as const;
}
