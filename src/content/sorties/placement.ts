import { orderedNodes } from "../../rules/scoring.ts";
import type { Category, Sortie, Zone } from "../../rules/types.ts";

const ZONE_WORD: Record<Zone, string> = {
  nose: "NOSE",
  cockpit: "COCKPIT",
  engine: "ENGINE",
  wing: "WING",
  gear: "GEAR",
  tail: "RAMP",
  bay: "BAY",
  fuselage: "FUSELAGE",
  station: "STATION",
};

export function writeupText(sortie: Pick<Sortie, "title" | "debrief" | "finding">): string {
  return [sortie.title ?? "", ...sortie.debrief, sortie.finding].join(" ");
}

export function discrepancyZone(text: string, category: Category, fallback: Zone): Zone {
  const upper = text.toUpperCase();
  if (upper.includes("NOSE GEAR")) return "gear";
  if (upper.includes("COATING") || upper.includes("SKIN")) return "wing";
  if (upper.includes("STATION") || upper.includes("TRAINING SHAPE") || upper.includes("TRAINING STORE") || upper.includes("SHAPE")) {
    return "station";
  }
  if (upper.includes("RAMP")) return "tail";
  if (upper.includes("ENGINE") || upper.includes("APU")) return "engine";
  if (/\bCABIN\b/.test(upper) || upper.includes("PRESSURE")) return category === "fighters" ? "cockpit" : "fuselage";
  if (upper.includes("COCKPIT") || upper.includes("SEAT") || upper.includes("CANOPY") || upper.includes("DISPLAY") || upper.includes("HUD")) {
    return "cockpit";
  }
  if (upper.includes("GEAR")) return "gear";
  if (upper.includes("TANK") || upper.includes("SURFACE")) return "wing";
  if (upper.includes("CARGO")) return "fuselage";
  if (upper.includes("BAY") || upper.includes("RACK") || upper.includes("BOX")) return "bay";
  return fallback;
}

export function zoneWord(zone: Zone, text: string, category: Category): string {
  const upper = text.toUpperCase();
  if (zone === "gear" && upper.includes("NOSE GEAR")) return "NOSE GEAR";
  if (zone === "cockpit" && /\bCABIN\b/.test(upper)) return "CABIN";
  if (zone === "fuselage" && /\bCABIN\b/.test(upper) && category !== "fighters") return "CABIN";
  return ZONE_WORD[zone];
}

export function openTaskLabel(sortie: Sortie, cleared: readonly string[]): string {
  const next = orderedNodes(sortie).find((node) => node.kind === "task" && !cleared.includes(node.id));
  return next?.label ?? "";
}

/**
 * Where a teammate walks for a task. Starts from the job's authored zone; a task label
 * that names a specific area (for example an engine task) moves the work there.
 */
export function workZone(sortie: Sortie, category: Category, taskLabel: string): Zone {
  const home = sortie.zone;
  if (!taskLabel) return home;
  return discrepancyZone(taskLabel, category, home);
}
