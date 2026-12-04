import { airframeById } from "./airframes.ts";
import type { Airframe } from "../rules/types.ts";

export type BaseId = "kadena" | "jber";

export type DutyBase = {
  id: BaseId;
  name: string;
  texture: string;
  airframes: readonly string[];
};

/** AIRPOWER checklist seven: F-22, F-15EX, C-17, AWACS, KC-135, C-130, UH-60. */
export const AIRPOWER_PICKER = [
  "f22a",
  "f15ex",
  "c17a",
  "awacs",
  "kc135r",
  "c130j",
  "uh60",
] as const;

export const BASES: readonly DutyBase[] = [
  {
    id: "kadena",
    name: "KADENA",
    texture: "base-kadena",
    airframes: ["f15ex", "kc135r", "c130j", "uh60"],
  },
  {
    id: "jber",
    name: "JBER",
    texture: "base-jber",
    airframes: ["f22a", "c17a", "awacs"],
  },
];

export function baseById(id: string): DutyBase | undefined {
  return BASES.find((base) => base.id === id);
}

export function airframesAt(id: string): Airframe[] {
  const base = baseById(id);
  if (!base) return [];
  return base.airframes.flatMap((airframeId) => {
    const airframe = airframeById(airframeId);
    return airframe ? [airframe] : [];
  });
}

export function isAirpowerPicker(airframeId: string): boolean {
  return (AIRPOWER_PICKER as readonly string[]).includes(airframeId);
}

/** Mackey opener: only the F-15EX is selectable. Other picker jets stay visible but locked. */
export function isAirframePlayable(airframeId: string): boolean {
  return airframeId === "f15ex";
}
