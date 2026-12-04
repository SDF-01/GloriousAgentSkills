/** Trailer / capture priming behind ?capture=. Training fiction only. */

import { airframeById } from "../content/airframes.ts";
import {
  defaultAircraftState,
  setAircraftState,
} from "./aircraft-state.ts";
import { setPractice, setSortieId } from "./session.ts";
import {
  beginFlightTutorial,
  beginTeaserFlight,
  chooseTrainingAircraft,
  chooseTrainingBase,
  newTrainingSession,
} from "./training-flow.ts";

export type CaptureShot =
  | "attract"
  | "base"
  | "airframe"
  | "welcome"
  | "sortie"
  | "launch"
  | "flight"
  | "flight-teaser";

const SHOTS = new Set<CaptureShot>([
  "attract",
  "base",
  "airframe",
  "welcome",
  "sortie",
  "launch",
  "flight",
  "flight-teaser",
]);

type Registry = Parameters<typeof chooseTrainingBase>[0];

function primeKadenaF15(registry: Registry): void {
  chooseTrainingBase(registry, "kadena");
  chooseTrainingAircraft(registry, "f15ex");
  setPractice(registry, false);
}

/** Parse ?capture= and return the take id, or null. */
export function captureSceneFromSearch(search = window.location.search): CaptureShot | null {
  const raw = new URLSearchParams(search).get("capture");
  if (!raw) return null;
  return SHOTS.has(raw as CaptureShot) ? (raw as CaptureShot) : null;
}

/**
 * Stage registry state for a trailer take, then return the Phaser scene key.
 * Attract needs no staging. Story order: attract → base → airframe → sortie → flight.
 */
export function prepareCaptureShot(registry: Registry, shot: CaptureShot): string {
  switch (shot) {
    case "attract":
      return "attract";
    case "base":
      newTrainingSession(registry);
      return "base";
    case "airframe":
      newTrainingSession(registry);
      chooseTrainingBase(registry, "kadena");
      return "airframe";
    case "welcome":
      primeKadenaF15(registry);
      return "welcome";
    case "sortie": {
      primeKadenaF15(registry);
      setSortieId(registry, "f15ex-generator");
      const airframe = airframeById("f15ex");
      if (airframe) {
        setAircraftState(registry, {
          ...defaultAircraftState(airframe.id, airframe.tail),
          teaserFlight: false,
          openingDegradedFlight: false,
          tutorialBeat: "hangar",
          generatorReady: false,
          openDiscrepancies: ["CODE 3 - LEFT GENERATOR FAIL"],
        });
      }
      return "sortie";
    }
    case "launch": {
      primeKadenaF15(registry);
      beginFlightTutorial(registry);
      return "launch";
    }
    case "flight": {
      primeKadenaF15(registry);
      beginFlightTutorial(registry);
      return "flight";
    }
    case "flight-teaser": {
      primeKadenaF15(registry);
      beginTeaserFlight(registry);
      return "flight";
    }
    default: {
      const _exhaustive: never = shot;
      return _exhaustive;
    }
  }
}
