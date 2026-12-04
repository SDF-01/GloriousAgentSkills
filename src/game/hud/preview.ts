import type { FlightWarnings } from "../../rules/flight.ts";
import type { HudSnapshot, NdcPoint } from "./types.ts";

export type HudPreviewId =
  | "cruise"
  | "bank"
  | "acquire"
  | "lock"
  | "offscreen"
  | "missile"
  | "ammo"
  | "damage"
  | "ultrawide";

export const HUD_PREVIEWS: readonly HudPreviewId[] = [
  "cruise",
  "bank",
  "acquire",
  "lock",
  "offscreen",
  "missile",
  "ammo",
  "damage",
  "ultrawide",
];

const quiet: FlightWarnings = { stall: false, lowAltitude: false, missile: false, critical: false };

export function previewSnapshot(id: HudPreviewId): HudSnapshot {
  const base = snapshot();
  switch (id) {
    case "cruise":
      return base;
    case "bank":
      return { ...base, bank: 0.6, pitch: 0.12, path: ndc(0.08, -0.05, 0.2), ladder: shifted(base, 0.08) };
    case "acquire":
      return { ...base, objective: "ACQUIRING", markers: [point("acquiring", ndc(0.22, 0.08, 0.4))] };
    case "lock":
      return { ...base, objective: "LOCKED", markers: [point("locked", ndc(0.12, 0.04, 0.3))] };
    case "offscreen":
      return { ...base, markers: [point("detected", ndc(1.4, 0.2, 0.5)), friendly(ndc(-1.2, -0.4, 1.4))] };
    case "missile":
      return { ...base, warnings: { ...quiet, missile: true, stall: true, lowAltitude: true } };
    case "ammo":
      return { ...base, gunRounds: 24, missiles: 1, flares: 1 };
    case "damage":
      return { ...base, damage: 86, warnings: { ...quiet, critical: true } };
    case "ultrawide":
      return base;
    default: {
      const leftover: never = id;
      return leftover;
    }
  }
}

function snapshot(): HudSnapshot {
  return {
    mode: "arcade",
    callsign: "EAGLE 1",
    title: "F-15EX EAGLE II",
    baseLabel: "KADENA AB, OKINAWA, JAPAN",
    missionLabel: "MISSION 02 INTERDICTION",
    objective: "FLY TO THE POINT",
    objectives: [
      { id: "zone", label: "Reach Engagement Zone", done: true, active: false },
      { id: "fighter", label: "Eliminate Enemy Fighter", done: false, active: true },
      { id: "drones", label: "Destroy Hostile Drones", done: false, active: false, detail: "(0/3)" },
    ],
    score: 45800,
    progress: 0.63,
    timeLeft: 64,
    heading: 360,
    pitch: 0.04,
    bank: 0,
    easKnots: 512,
    mach: 0.9,
    altitudeFeet: 24500,
    throttle: 0.2,
    afterburner: false,
    nose: ndc(0, 0.02, 0.2),
    path: ndc(0, -0.04, 0.2),
    ladder: [-20, -10, 0, 10, 20].map((pitch) => ({
      pitch,
      left: ndc(-0.12, pitch * -0.012, 0.3),
      right: ndc(0.12, pitch * -0.012, 0.3),
    })),
    markers: [
      { id: "fighter", label: "ENEMY FIGHTER", kind: "hostile", lock: "locked", rangeMeters: 1200, ndc: ndc(0.08, 0.18, 0.3), health: 10, maxHealth: 16 },
      { id: "d1", label: "DRONE", kind: "hostile", lock: "detected", rangeMeters: 900, ndc: ndc(-0.2, 0.22, 0.35), health: 6, maxHealth: 8 },
      { id: "d2", label: "DRONE", kind: "hostile", lock: "detected", rangeMeters: 1100, ndc: ndc(0.28, 0.16, 0.35), health: 8, maxHealth: 8 },
    ],
    contacts: [
      { id: "fighter", kind: "hostile", x: 0.05, y: -0.55 },
      { id: "d1", kind: "hostile", x: -0.35, y: -0.4 },
      { id: "d2", kind: "hostile", x: 0.4, y: -0.35 },
      { id: "d3", kind: "hostile", x: 0.15, y: -0.7 },
    ],
    radarRangeNm: 8.6,
    weapon: "missile",
    missiles: 4,
    aim9x: 2,
    gunRounds: 500,
    flares: 12,
    damage: 0,
    healthPct: 100,
    lockFill: 1,
    warnings: quiet,
  };
}

function point(lock: HudSnapshot["markers"][number]["lock"], at: NdcPoint): HudSnapshot["markers"][number] {
  return { id: "point", label: "ENEMY FIGHTER", kind: "hostile", lock, rangeMeters: 4200, ndc: at, health: 12, maxHealth: 16 };
}

function friendly(at: NdcPoint): HudSnapshot["markers"][number] {
  return { id: "viper-2", label: "VIPER 2", kind: "friendly", lock: "detected", rangeMeters: 1800, ndc: at };
}

function ndc(x: number, y: number, z: number): NdcPoint {
  return { x, y, z };
}

function shifted(base: HudSnapshot, bank: number): HudSnapshot["ladder"] {
  return base.ladder.map((line) => ({
    pitch: line.pitch,
    left: { ...line.left, y: line.left.y + bank * 0.05 },
    right: { ...line.right, y: line.right.y - bank * 0.05 },
  }));
}
