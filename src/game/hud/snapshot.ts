import { equivalentAirspeed, machOf, METERS_TO_FEET, MPS_TO_KNOTS } from "../../rules/atmosphere.ts";
import {
  forwardOf,
  headingOf,
  pitchOf,
  bankOf,
  radarBlip,
  RADAR_METERS,
  type FlightState,
  type FlightVec,
  type LockState,
} from "../../rules/flight.ts";
import type { HudMarker, HudObjective, HudSnapshot, NdcPoint } from "./types.ts";

export type Projector = (point: FlightVec) => NdcPoint;

const NM = 1852;

/**
 * Arcade (top-down) flight uses world Y as scroll, not altitude.
 * Build a HUD snapshot with screen-space markers and training instrument fiction.
 */
export function toArcadeHudSnapshot(
  state: FlightState,
  projectScreen: (worldX: number, worldY: number) => { x: number; y: number },
  view: { width: number; height: number },
): HudSnapshot {
  const toNdc = (worldX: number, worldY: number, z = 0.25): NdcPoint => {
    const screen = projectScreen(worldX, worldY);
    return {
      x: (screen.x / view.width) * 2 - 1,
      y: 1 - (screen.y / view.height) * 2,
      z,
    };
  };
  const project: Projector = (point) => toNdc(point.x, point.y);
  const markers: HudMarker[] = [];
  if (state.gateHealth > 0) {
    markers.push(marker(
      "point",
      "POINT",
      "point",
      state.lockTargetId === "point" ? state.lock : "detected",
      state.position,
      state.gate,
      project,
      state.gateHealth,
      state.teaser ? 18 : 36,
    ));
  }
  for (const craft of state.traffic) {
    if (!craft.alive) continue;
    const lock: LockState = state.lockTargetId === craft.id ? state.lock : "detected";
    markers.push(marker(
      craft.id,
      craft.label,
      craft.team === "friendly" ? "friendly" : "hostile",
      lock,
      state.position,
      craft.position,
      project,
      craft.health,
      craft.maxHealth,
    ));
  }
  const contacts = state.traffic.flatMap((craft) => {
    if (!craft.alive) return [];
    const dx = (craft.position.x - state.position.x) / 220;
    const dy = (state.position.y - craft.position.y) / 420;
    if (Math.hypot(dx, dy) > 1) return [];
    return [{ id: craft.id, kind: craft.team, x: clamp(dx, -1, 1), y: clamp(dy, -1, 1) }];
  });
  if (state.gateHealth > 0) {
    const dx = (state.gate.x - state.position.x) / 220;
    const dy = (state.position.y - state.gate.y) / 420;
    if (Math.hypot(dx, dy) <= 1) {
      contacts.push({ id: "point", kind: "hostile", x: clamp(dx, -1, 1), y: clamp(dy, -1, 1) });
    }
  }
  const throttle = Math.max(0, Math.min(1, (state.throttle + 1) / 2));
  const mach = 0.72 + throttle * 0.48 + (state.afterburner ? 0.15 : 0);
  const easKnots = 380 + throttle * 220 + (state.afterburner ? 80 : 0);
  const altitudeFeet = Math.round(16000 + throttle * 12000);
  const bank = Math.max(-1, Math.min(1, bankOf(state)));
  const nose = toNdc(state.position.x, state.position.y + 36, 0.2);
  const path = toNdc(state.position.x + bank * 8, state.position.y + 28, 0.2);
  const kills = state.traffic.filter((craft) => !craft.alive).length;
  const dronesTotal = state.traffic.filter((craft) => craft.label === "DRONE").length;
  const dronesDown = state.traffic.filter((craft) => craft.label === "DRONE" && !craft.alive).length;
  const fightersTotal = state.traffic.filter((craft) => craft.label === "ENEMY FIGHTER").length;
  const fightersDown = state.traffic.filter((craft) => craft.label === "ENEMY FIGHTER" && !craft.alive).length;
  const zoneReached = state.scroll > 280 || state.elapsed > 4;
  const objectives: HudObjective[] = [
    { id: "zone", label: "Reach Engagement Zone", done: zoneReached, active: !zoneReached },
    {
      id: "fighter",
      label: "Eliminate Enemy Fighter",
      done: fightersTotal > 0 ? fightersDown >= fightersTotal : kills > 0,
      active: zoneReached && !(fightersTotal > 0 ? fightersDown >= fightersTotal : kills > 0),
    },
    {
      id: "drones",
      label: "Destroy Hostile Drones",
      done: dronesTotal > 0 ? dronesDown >= dronesTotal : false,
      active: zoneReached && dronesTotal > 0 && dronesDown < dronesTotal,
      detail: dronesTotal > 0 ? `(${dronesDown}/${dronesTotal})` : undefined,
    },
  ];
  const progress = (
    (zoneReached ? 1 : 0)
    + (fightersTotal > 0 ? fightersDown / fightersTotal : state.gateHealth <= 0 ? 1 : 0)
    + (dronesTotal > 0 ? dronesDown / dronesTotal : 0)
  ) / 3;
  const score = Math.max(
    0,
    Math.floor((state.limit - state.elapsed) * 40)
      + kills * 1200
      + (state.gateHealth <= 0 ? 5000 : 0)
      + Math.round((1 - state.damage / 100) * 800),
  );

  return {
    mode: "arcade",
    callsign: "EAGLE 1",
    title: "F-15EX EAGLE II",
    baseLabel: "KADENA AB, OKINAWA, JAPAN",
    missionLabel: state.teaser ? "MISSION 01 TEASER" : "MISSION 02 INTERDICTION",
    objective: objectiveLine(state),
    objectives,
    score,
    progress,
    timeLeft: Math.max(0, state.limit - state.elapsed),
    heading: wrapDeg(360 + bank * 25),
    pitch: pitchOf(state),
    bank,
    easKnots,
    mach,
    altitudeFeet,
    throttle: state.throttle,
    afterburner: state.afterburner,
    nose,
    path,
    ladder: [-20, -10, 0, 10, 20].map((pitch) => ({
      pitch,
      left: { x: nose.x - 0.12, y: nose.y + pitch * -0.008, z: 0.3 },
      right: { x: nose.x + 0.12, y: nose.y + pitch * -0.008, z: 0.3 },
    })),
    markers,
    contacts,
    radarRangeNm: 8,
    weapon: state.selected,
    missiles: state.missiles,
    aim9x: state.aim9x,
    gunRounds: state.gunRounds,
    flares: state.flares,
    damage: Math.min(100, state.damage * 34),
    healthPct: Math.max(0, 100 - Math.min(100, state.damage * 34)),
    lockFill: state.lockFill,
    warnings: state.warnings,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function wrapDeg(degrees: number): number {
  const turns = Math.round(degrees) % 360;
  return turns < 0 ? turns + 360 : turns;
}

export function toHudSnapshot(state: FlightState, project: Projector): HudSnapshot {
  const nose = forwardOf(state);
  const heading = headingOf(state);
  const headingRad = (heading * Math.PI) / 180;
  const speed = Math.max(state.speed, 0);
  const path = speed > 1
    ? { x: state.velocity.x / speed, y: state.velocity.y / speed, z: state.velocity.z / speed }
    : nose;
  const markers: HudMarker[] = [];
  if (state.gateHealth > 0) {
    markers.push(marker("point", "POINT", "point", state.lockTargetId === "point" ? state.lock : "detected", state.position, state.gate, project));
  }
  for (const craft of state.traffic) {
    if (!craft.alive) continue;
    const lock: LockState = state.lockTargetId === craft.id ? state.lock : "detected";
    markers.push(marker(craft.id, craft.label, craft.team === "friendly" ? "friendly" : "hostile", lock, state.position, craft.position, project, craft.health, craft.maxHealth));
  }
  const contacts = state.traffic.flatMap((craft) => {
    if (!craft.alive) return [];
    const blip = radarBlip(state.position, headingRad, craft.position, RADAR_METERS);
    if (!blip) return [];
    return [{ id: craft.id, kind: craft.team, x: blip.x, y: blip.y }];
  });
  const pointBlip = state.gateHealth > 0 ? radarBlip(state.position, headingRad, state.gate, RADAR_METERS) : null;
  if (pointBlip) contacts.push({ id: "point", kind: "hostile", x: pointBlip.x, y: pointBlip.y });
  return {
    mode: "classic",
    callsign: "VIPER 1",
    objective: objectiveLine(state),
    timeLeft: Math.max(0, state.limit - state.elapsed),
    heading,
    pitch: pitchOf(state),
    bank: bankOf(state),
    easKnots: equivalentAirspeed(speed, Math.max(0, state.position.y)) * MPS_TO_KNOTS,
    mach: machOf(speed, Math.max(0, state.position.y)),
    altitudeFeet: Math.max(0, state.position.y) * METERS_TO_FEET,
    throttle: state.throttle,
    afterburner: state.afterburner,
    nose: project(add(state.position, nose, 700)),
    path: project(add(state.position, path, 700)),
    ladder: ladder(state.position, headingRad, project),
    markers,
    contacts,
    radarRangeNm: RADAR_METERS / NM,
    weapon: state.selected,
    missiles: state.missiles,
    aim9x: state.aim9x,
    gunRounds: state.gunRounds,
    flares: state.flares,
    damage: state.damage,
    warnings: state.warnings,
  };
}

function marker(
  id: string,
  label: string,
  kind: HudMarker["kind"],
  lock: LockState,
  origin: FlightVec,
  point: FlightVec,
  project: Projector,
  health?: number,
  maxHealth?: number,
): HudMarker {
  return {
    id,
    label,
    kind,
    lock,
    rangeMeters: Math.hypot(point.x - origin.x, point.y - origin.y, point.z - origin.z),
    ndc: project(point),
    health,
    maxHealth,
  };
}

function ladder(origin: FlightVec, heading: number, project: Projector): HudSnapshot["ladder"] {
  const lines: HudSnapshot["ladder"] = [];
  for (let pitch = -30; pitch <= 30; pitch += 10) {
    const radians = (pitch * Math.PI) / 180;
    lines.push({
      pitch,
      left: project(aimPoint(origin, heading - 0.08, radians, 900)),
      right: project(aimPoint(origin, heading + 0.08, radians, 900)),
    });
  }
  return lines;
}

function aimPoint(origin: FlightVec, heading: number, pitch: number, distance: number): FlightVec {
  const level = Math.cos(pitch);
  return add(origin, {
    x: Math.sin(heading) * level,
    y: Math.sin(pitch),
    z: Math.cos(heading) * level,
  }, distance);
}

function add(origin: FlightVec, direction: FlightVec, distance: number): FlightVec {
  return {
    x: origin.x + direction.x * distance,
    y: origin.y + direction.y * distance,
    z: origin.z + direction.z * distance,
  };
}

function objectiveLine(state: FlightState): string {
  if (state.phase === "cleared") return "POINT DESTROYED";
  if (state.fail === "terrain") return "GROUND IMPACT";
  if (state.fail === "water") return "WATER IMPACT";
  if (state.fail === "collision") return "MIDAIR";
  if (state.fail === "timeout") return "TIME EXPIRED";
  if (state.fail === "missed") return "POINT PASSED";
  if (state.fail === "damage") return "JET LOST";
  if (state.lock === "locked") return "LOCKED";
  if (state.lock === "acquiring") return "ACQUIRING";
  if (state.lock === "selected") return "TARGET SELECTED";
  if (state.lock === "detected") return "CONTACT";
  return "FLY TO THE POINT";
}
