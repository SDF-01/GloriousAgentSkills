import type { Sortie, Zone } from "../rules/types.ts";
import { F15EX_RIG } from "./rig/f15ex-rig.ts";
import { partPixels } from "./rig/rig.ts";

export type ZonePoint = { x: number; y: number };
type ZoneSource = { cache: { json: { get: (key: string) => unknown } } };

export type ZoneAtlas = {
  sprite: { width: number; height: number; ground: number };
  attractGround: number;
  airframes: Record<string, Partial<Record<Zone | "noseGear", ZonePoint>>>;
};

/** Used when sprites/zones.json failed to load: markers fall back to default points. */
const EMPTY_ATLAS: ZoneAtlas = { sprite: { width: 160, height: 72, ground: 68 }, attractGround: 208, airframes: {} };

/**
 * The zone atlas loaded by BootScene. A failed load (flaky network) left the cache
 * empty and the first marker draw threw a TypeError that killed the hangar scene.
 */
export function zoneAtlas(scene: ZoneSource): ZoneAtlas {
  const atlas = scene.cache.json.get("zones");
  if (typeof atlas !== "object" || atlas === null) return EMPTY_ATLAS;
  const row = atlas as Partial<ZoneAtlas>;
  if (!row.sprite || typeof row.airframes !== "object" || row.airframes === null) return EMPTY_ATLAS;
  return atlas as ZoneAtlas;
}

export function zonePoint(scene: ZoneSource, id: string, zone: Zone): ZonePoint {
  const points = zoneAtlas(scene).airframes[id];
  const marked = points?.[zone];
  if (marked) return marked;
  if (zone === "station") return stationFromWing(points?.wing);
  return { x: 48, y: 36 };
}

export function stationFromWing(wing: ZonePoint | undefined): ZonePoint {
  if (!wing) return { x: 48, y: 36 };
  return { x: wing.x + 16, y: wing.y };
}

/** The discrepancy's zone is the job's authored zone; no keyword override. */
export function faultZone(sortie: Pick<Sortie, "zone">): Zone {
  return sortie.zone;
}

/** Where the stand and the zone lamp sit. Cabin marks use the cockpit on a fighter. */
/** Named parts on the F-15EX rig. The regex table used to invent these between two anchors. */
const F15_PARTS: readonly (readonly [string, string])[] = [
  ["SPEED BRAKE", "speedBrake"],
  ["RECEPTACLE", "receptacle"],
  ["GUN BAY", "gunBay"],
  ["CFT", "cft"],
  ["CONFORMAL", "cft"],
  ["PYLON", "pylonL"],
];

function f15PartPoint(id: string, upper: string): ZonePoint | null {
  if (id !== "f15ex" || !F15EX_RIG.parts) return null;
  for (const [needle, partId] of F15_PARTS) {
    if (!upper.includes(needle)) continue;
    return partPixels(F15EX_RIG, partId);
  }
  return null;
}

export function markerPoint(scene: ZoneSource, id: string, zone: Zone, text: string): ZonePoint {
  const atlas = zoneAtlas(scene);
  const points = atlas.airframes[id];
  const upper = text.toUpperCase();
  if (upper.includes("NOSE GEAR") && points?.noseGear) return points.noseGear;
  if (upper.includes("NOSE GEAR") && points?.nose && points.gear) {
    return {
      x: Math.round(points.nose.x + (points.gear.x - points.nose.x) * 0.4),
      y: points.gear.y,
    };
  }
  const part = f15PartPoint(id, upper);
  if (part) return part;
  if (zone === "cockpit" && points?.cockpit) return points.cockpit;
  if (zone === "wing" && points?.wing) {
    const wing = points.wing;
    const body = points.fuselage;
    if (wing.y <= atlas.sprite.height && wing.y >= atlas.sprite.ground - 4 && body && body.y < wing.y - 4) {
      return { x: wing.x, y: body.y };
    }
    return wing;
  }
  return zonePoint(scene, id, zone);
}
