/**
 * Phaser-free rig math. flipX is explicit: Phaser's flipX does not change
 * getWorldTransformMatrix(), and the ZZ plate is not flippable (it mirrors markings).
 */

import type { AircraftRig, NormPoint, RigAnchor, RigLayout, StandWorld, WorldPoint } from "./types.ts";

export type { AircraftRig, RigLayout, StandWorld, WorldPoint } from "./types.ts";

const ZONE_NAMES = ["nose", "cockpit", "engine", "wing", "gear", "noseGear", "tail", "bay", "fuselage", "station"] as const;

export function isEnabledRig(rig: AircraftRig | null | undefined): boolean {
  return !!rig && rig.enabled === true && !!rig.texture && !!rig.bounds && !!rig.fit && rig.ground !== undefined;
}

export function anchorPoint(anchor: RigAnchor): NormPoint {
  if (anchor.length === 4) {
    return [(anchor[0] + anchor[2]) / 2, (anchor[1] + anchor[3]) / 2];
  }
  return [anchor[0], anchor[1]];
}

export function rigAnchor(rig: AircraftRig, name: string): RigAnchor {
  const anchors = rig.anchors ?? {};
  const parts = rig.parts ?? {};
  const found = anchors[name] ?? parts[name];
  if (!found) throw new Error(`Rig ${rig.airframeId} has no anchor ${name}`);
  return found;
}

/** Hangar fit from the rig's precomputed bounds. No pixel scan. */
export function rigLayout(rig: AircraftRig, override?: { flipX?: boolean; maxW?: number; maxH?: number; floorY?: number; centerX?: number; left?: number }): RigLayout {
  if (!isEnabledRig(rig)) throw new Error(`Rig ${rig.airframeId} is not enabled`);
  const [left, , right] = rig.bounds!;
  const width = right - left + 1;
  const [, top, , bottom] = rig.bounds!;
  const height = bottom - top + 1;
  if (width <= 0 || height <= 0) throw new Error("Invalid rig bounds");
  const fit = rig.fit!;
  const maxW = override?.maxW ?? fit.maxW;
  const maxH = override?.maxH ?? fit.maxH;
  const floorY = override?.floorY ?? fit.floorY;
  const scale = Math.min(maxW / width, maxH / height);
  const [, texH] = rig.texture.size;
  const groundPx = rig.ground! * texH;
  const centerX = override?.centerX ?? fit.centerX;
  const originX = override?.left !== undefined
    ? override.left
    : centerX - (left + width / 2) * scale;
  const metres = rig.lengthMeters ?? 19.43;
  const visibleWidth = width * scale;
  const physical = visibleWidth * 1.8 / metres;
  const crewScale = fit.crewScale ?? 1;
  const scaled = physical * crewScale;
  const crewMin = fit.crewMin ?? scaled;
  const crewMax = fit.crewMax ?? scaled;
  const crewHeight = Math.max(crewMin, Math.min(crewMax, scaled));
  return {
    scale,
    x: originX,
    y: floorY - groundPx * scale,
    flipX: override?.flipX ?? false,
    floorY,
    crewHeight,
    visibleWidth,
  };
}

/**
 * Dock / strip fit that pins the ground line to floorY and keeps the texture's
 * left edge at `left`. Used by the task board, where the jet is not the hangar fit.
 */
export function textureLayout(
  rig: AircraftRig,
  opts: { left: number; top?: number; floorY?: number; maxW: number; maxH: number; pinGround?: boolean },
): RigLayout {
  if (!isEnabledRig(rig)) throw new Error(`Rig ${rig.airframeId} is not enabled`);
  const [texW, texH] = rig.texture.size;
  const scale = Math.min(opts.maxW / texW, opts.maxH / texH);
  const groundPx = rig.ground! * texH;
  const y = opts.pinGround
    ? (opts.floorY ?? 0) - groundPx * scale
    : (opts.top ?? 0);
  return {
    scale,
    x: opts.left,
    y,
    flipX: false,
    floorY: opts.floorY ?? y + groundPx * scale,
    crewHeight: 0,
    visibleWidth: texW * scale,
  };
}

export function anchorWorld(layout: RigLayout, rig: AircraftRig, name: string): WorldPoint {
  const [nx, ny] = anchorPoint(rigAnchor(rig, name));
  return normWorld(layout, rig, nx, ny);
}

export function normWorld(layout: RigLayout, rig: AircraftRig, nx: number, ny: number): WorldPoint {
  const [texW, texH] = rig.texture.size;
  const u = layout.flipX ? 1 - nx : nx;
  return {
    x: layout.x + u * texW * layout.scale,
    y: layout.y + ny * texH * layout.scale,
  };
}

/** Inverse of normWorld. Click-to-capture uses this. */
export function worldToNorm(layout: RigLayout, rig: AircraftRig, worldX: number, worldY: number): { x: number; y: number } {
  const [texW, texH] = rig.texture.size;
  let u = (worldX - layout.x) / (texW * layout.scale);
  if (layout.flipX) u = 1 - u;
  const v = (worldY - layout.y) / (texH * layout.scale);
  return { x: u, y: v };
}

export function standWorld(layout: RigLayout, rig: AircraftRig, standId: string): StandWorld {
  const stand = rig.stands?.[standId];
  if (!stand) throw new Error(`Rig ${rig.airframeId} has no stand ${standId}`);
  const at = normWorld(layout, rig, stand.x, rig.ground ?? 1);
  const anchor = anchorWorld(layout, rig, stand.serves);
  const facing = anchor.x < at.x ? "left" : "right";
  return {
    id: standId,
    x: at.x,
    y: layout.floorY,
    facing,
    label: stand.label,
    access: stand.access,
  };
}

/** True when the anchor sits higher above the floor than a maintainer can reach. */
export function needsAccess(layout: RigLayout, rig: AircraftRig, anchorName: string, crewHeight: number): boolean {
  const point = anchorWorld(layout, rig, anchorName);
  return layout.floorY - point.y > crewHeight;
}

export function accessWorld(layout: RigLayout, rig: AircraftRig, kind: string): WorldPoint & { h: number; art: string } {
  const gear = rig.access?.[kind];
  if (!gear) throw new Error(`Rig ${rig.airframeId} has no access ${kind}`);
  const at = normWorld(layout, rig, gear.x, rig.ground ?? 1);
  return { x: at.x, y: layout.floorY, h: gear.h, art: gear.art };
}

export function zonePixels(rig: AircraftRig): Record<string, { x: number; y: number }> {
  const [w, h] = rig.texture.size;
  const out: Record<string, { x: number; y: number }> = {};
  for (const name of ZONE_NAMES) {
    const anchor = rig.anchors?.[`zone.${name}`];
    if (!anchor) continue;
    const [nx, ny] = anchorPoint(anchor);
    out[name] = { x: Math.round(nx * w), y: Math.round(ny * h) };
  }
  return out;
}

export function partPixels(rig: AircraftRig, partId: string): { x: number; y: number } | null {
  const part = rig.parts?.[partId];
  if (!part) return null;
  const [w, h] = rig.texture.size;
  return { x: Math.round(part[0] * w), y: Math.round(part[1] * h) };
}

/** Which stand a shop walks to. Zone overrides the pack default. */
export function standIdForPack(rig: AircraftRig, pack: string, zone?: string): string {
  const override = zone ? rig.packZoneStand?.[pack]?.[zone] : undefined;
  const id = override ?? rig.packStand?.[pack];
  if (!id) throw new Error(`Rig ${rig.airframeId} has no stand for ${pack}`);
  return id;
}

export function standIdForZone(rig: AircraftRig, zone: string): string {
  const id = rig.zoneStand?.[zone];
  if (!id) throw new Error(`Rig ${rig.airframeId} has no stand for zone ${zone}`);
  return id;
}
