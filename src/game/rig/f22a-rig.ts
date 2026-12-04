import raw from "../../../Game Assets/visuals/airpower/rigs/f22a.rig.json" with { type: "json" };
import type { AircraftRig } from "./types.ts";

/** Enabled side-view hangar rig. The picker still locks the F-22A; this only places the plate. */
export const F22A_RIG = raw as unknown as AircraftRig;

export const F22A_RIG_URL = "airpower/rigs/f22a.rig.json";
export const F22A_RIG_KEY = "rig-f22a";
export const F22A_SIDE_KEY = "f22a-side";
