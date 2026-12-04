/**
 * Left/right specialist character packs (256x320 frames, 4-frame strips).
 * Training fiction art drafts; map AFSC shops to bay stations.
 */

import { CODE, CREW_CODES, FIGHTER_AVIONICS_CODES } from "../content/afsc.ts";
import type { TaskAction } from "./task-presentation.ts";

export type SpecialistPackId = "crew_chief" | "avionics" | "fuels" | "ndi" | "egress";
export type SpecialistFacing = "left" | "right";
export type SpecialistAction =
  | "idle"
  | "walk"
  | "work"
  | "inspect"
  | "tablet"
  | "interact"
  | "celebrate"
  | "tool";

export const SPECIALIST_FRAME = { width: 256, height: 320, frames: 4, fps: 6 } as const;

/**
 * Foot pivot on the draft 256x320 frames. The pack README says pivot (128, 310).
 * Origin (0.5, 1) left the feet about 10px of canvas (about 1.3 world px) above the floor.
 */
export const SPECIALIST_PIVOT = { x: 128 / 256, y: 310 / 320 } as const;

/** Packs currently imported under Game Assets/visuals/specialists. */
export const SPECIALIST_PACKS: readonly SpecialistPackId[] = [
  "crew_chief",
  "avionics",
  "fuels",
  "ndi",
  "egress",
] as const;

const CREW_SET = new Set<string>(CREW_CODES);
const AV_SET = new Set<string>(FIGHTER_AVIONICS_CODES);

export function specialistPackFor(code: string): SpecialistPackId | null {
  if (CREW_SET.has(code)) return "crew_chief";
  if (AV_SET.has(code) || code === CODE.heavyAvionics) return "avionics";
  if (code === CODE.fuels) return "fuels";
  if (code === CODE.ndi) return "ndi";
  if (code === CODE.egress) return "egress";
  return null;
}

/** Map hangar task action onto a pack animation (falls back within pack). */
export function specialistActionFor(action: TaskAction, pack: SpecialistPackId): SpecialistAction {
  switch (action) {
    case "log":
    case "dispatch":
    case "release":
    case "troubleshoot":
    case "test":
    case "account":
    case "ops":
      return "tablet";
    case "deliver":
    case "access":
      return "walk";
    case "inspect":
      return "inspect";
    case "repair":
      return pack === "egress" || pack === "ndi" ? "work" : "interact";
    case "clear":
      return "celebrate";
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

export function specialistTextureKey(
  pack: SpecialistPackId,
  action: SpecialistAction,
  facing: SpecialistFacing,
): string {
  return `spec-${pack}-${action}-${facing}`;
}

/** Prefer strip path; caller may fall back if a pack lacks an action. */
export function specialistStripPath(
  pack: SpecialistPackId,
  action: SpecialistAction,
  facing: SpecialistFacing,
): string {
  const file = `char_${pack}_${action}_${facing}_strip.png`;
  return `specialists/${pack}/${action}/${facing}/${file}`;
}

/** Action fallbacks when a pack is missing a strip (e.g. egress has tool not interact). */
export function specialistActionFallback(
  pack: SpecialistPackId,
  action: SpecialistAction,
): SpecialistAction {
  if (pack === "egress" && action === "interact") return "tool";
  if (pack === "ndi" && action === "interact") return "tool";
  if ((pack === "fuels" || pack === "avionics" || pack === "crew_chief") && action === "tool") {
    return "work";
  }
  return action;
}
