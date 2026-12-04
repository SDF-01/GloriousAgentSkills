/**
 * Bay stand points for specialist shops. World X and facing come from the
 * aircraft rig: facing is the sign toward the anchor the stand serves.
 * Training fiction placement only.
 */

import type { Zone } from "../rules/types.ts";
import type { SpecialistFacing, SpecialistPackId } from "./specialist-packs.ts";
import { F15EX_RIG } from "./rig/f15ex-rig.ts";
import { rigLayout, standIdForPack, standWorld } from "./rig/rig.ts";

export type BayStation = {
  /** World X along the 480px cabinet bay. */
  x: number;
  /** Which way the character faces (toward the anchor this stand serves). */
  facing: SpecialistFacing;
  /** Short label for debug / HUD. */
  label: string;
  /** Rig stand id, when the airframe has a rig. */
  standId?: string;
};

const F15_LAYOUT = rigLayout(F15EX_RIG);

function fromStand(standId: string): BayStation {
  const world = standWorld(F15_LAYOUT, F15EX_RIG, standId);
  return { x: world.x, facing: world.facing, label: world.label, standId };
}

/**
 * F-15EX ZZ hero is nose-left. The pack's default stand is in the rig;
 * a zone override (wing fuel, tail NDI, aft avionics) replaces it.
 */
export function stationForPack(pack: SpecialistPackId, zone?: Zone): BayStation {
  return fromStand(standIdForPack(F15EX_RIG, pack, zone));
}

/** Generator / electrical Code 3 on F-15EX stands at the engine anchor. */
export function stationForElectrical(): BayStation {
  return fromStand("engine");
}

/** Hydraulic shop: between the wing and the engine, facing the station anchor. */
export function stationForHydraulics(): BayStation {
  return fromStand("hydraulics");
}

/** Propulsion shop: forward of the engine stand, facing the engine. */
export function stationForPropulsion(): BayStation {
  return fromStand("propulsion");
}

/**
 * Resolve bay stand for a specialist walk-on.
 * Packs use stationForPack. Electrical Code 3 uses stationForElectrical even when no pack texture exists.
 */
export function resolveBayStation(opts: {
  pack?: SpecialistPackId | null;
  electrical?: boolean;
  zone?: Zone;
}): BayStation {
  if (opts.pack) return stationForPack(opts.pack, opts.zone);
  if (opts.electrical) return stationForElectrical();
  return stationForZone(opts.zone ?? "bay");
}

export function stationForZone(zone: Zone): BayStation {
  const id = F15EX_RIG.zoneStand?.[zone];
  if (!id) throw new Error(`No stand for zone ${zone}`);
  return fromStand(id);
}
