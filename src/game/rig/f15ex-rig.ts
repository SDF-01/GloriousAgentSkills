import raw from "../../../Game Assets/visuals/airpower/rigs/f15ex.rig.json" with { type: "json" };
import type { AircraftRig } from "./types.ts";

/** The F-15EX hangar rig. Single source for zones, stands, access gear, and the task-board socket. */
export const F15EX_RIG = raw as unknown as AircraftRig;

export const F15EX_RIG_URL = "airpower/rigs/f15ex.rig.json";
export const F15EX_RIG_KEY = "rig-f15ex";
