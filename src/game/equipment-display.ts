/**
 * Pure equipment display helpers extracted from SortieScene.showEquipment.
 * Training fiction only: AGE prop sizing / legacy gear sheet picks.
 */

import type { SortieSheetKey } from "./sortie-frames.ts";

export type GearKind =
  | "stand"
  | "ladder"
  | "toolbox"
  | "cart"
  | "nitrogen"
  | "hyd"
  | "power"
  | string;

/** Legacy sheet key when mapped AGE art is unavailable. */
export function legacyGearSheetKey(kind: GearKind): SortieSheetKey {
  if (kind === "stand" || kind === "ladder" || kind === "toolbox") return "gear-b4";
  if (kind === "cart" || kind === "nitrogen" || kind === "hyd") return "gear-b2";
  return "gear-crane";
}

/** Height multiplier vs crew height for AGE / legacy gear sprites. */
export function gearHeightFactor(kind: GearKind, airframeId: string, hasMappedArt: boolean): number {
  // Step-platform stands need more height than flat carts so they read as climbable AGE.
  if (hasMappedArt && (kind === "stand" || kind === "ladder")) {
    return airframeId === "f15ex" ? 1.7 : 2.4;
  }
  if (hasMappedArt) return airframeId === "f15ex" ? 1.35 : 2.2;
  if (kind === "stand" || kind === "ladder") return 1.5;
  if (kind === "cart" || kind === "nitrogen" || kind === "hyd") return 1.8;
  return 2.4;
}
