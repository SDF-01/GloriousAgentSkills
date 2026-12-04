import { CODE } from "../content/afsc.ts";
import { workZone, writeupText, zoneWord } from "../content/sorties/placement.ts";
import { taskFamily } from "../rules/troubleshoot.ts";
import type { Airframe, Sortie, SortieNode, Zone } from "../rules/types.ts";
import { readable, roleInfo } from "./learning-copy.ts";
import type { SortieSheetKey } from "./sortie-frames.ts";

export type TaskAction = "log" | "dispatch" | "release" | "deliver" | "access" | "inspect" | "repair" | "troubleshoot" | "test" | "account" | "ops" | "clear";
export type Worksite = "aircraft" | "desk" | "workshop" | "stores";

export const ACTION_SHEETS: Record<TaskAction, SortieSheetKey> = {
  log: "crew-tablet",
  dispatch: "crew-tablet",
  release: "crew-tablet",
  deliver: "crew-walk",
  access: "crew-inspect",
  inspect: "crew-inspect",
  repair: "crew-inspect",
  troubleshoot: "crew-tablet",
  test: "crew-tablet",
  account: "crew-tablet",
  ops: "crew-tablet",
  clear: "crew-celebrate",
};

export const ROLE_ACTION_SHEETS: Readonly<Record<string, Partial<Record<TaskAction, SortieSheetKey>>>> = {};

export type TaskPresentation = {
  actorCode: string;
  actor: string;
  action: TaskAction;
  sheet: SortieSheetKey;
  site: Worksite;
  zone: Zone;
  caption: string;
};

export function presentationFor(sortie: Sortie, node: SortieNode, airframe: Airframe): TaskPresentation {
  let action: TaskAction;
  let site: Worksite = "aircraft";
  switch (node.kind) {
    case "log": action = "log"; site = "desk"; break;
    case "dispatch": action = "dispatch"; site = "desk"; break;
    case "release": action = "release"; site = "desk"; break;
    case "equipment": action = "deliver"; break;
    case "check": action = "test"; break;
    case "ops": action = "ops"; break;
    case "clear": action = "clear"; break;
    case "task": {
      const family = taskFamily(node.label);
      action = family === "access" ? "access" : family === "ndi" ? "inspect"
        : family === "structures" ? "repair" : family === "backshop" ? "test"
          : family === "munitions" ? "account" : "troubleshoot";
      if (node.afscCode === CODE.backshop) site = "workshop";
      if (node.afscCode === CODE.munitions) site = "stores";
      break;
    }
  }
  const actor = roleInfo(node.afscCode).name;
  const zone = workZone(sortie, airframe.category, node.label);
  const location = site === "aircraft" ? zoneWord(zone, `${writeupText(sortie)} ${node.label}`, airframe.category).toLowerCase()
    : site === "desk" ? "coordination desk" : site === "stores" ? "off-aircraft records area" : "electronics workshop";
  return {
    actorCode: node.afscCode,
    actor,
    action,
    sheet: ROLE_ACTION_SHEETS[node.afscCode]?.[action] ?? ACTION_SHEETS[action],
    site,
    zone,
    caption: `${actor} - ${readable(node.label)} (${location}).`,
  };
}
