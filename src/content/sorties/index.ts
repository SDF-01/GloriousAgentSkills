import { a10c } from "./a10c.ts";
import { awacs } from "./awacs.ts";
import { b1b } from "./b1b.ts";
import { b2a } from "./b2a.ts";
import { b52h } from "./b52h.ts";
import { c130h } from "./c130h.ts";
import { c130j } from "./c130j.ts";
import { c17a } from "./c17a.ts";
import { c5m } from "./c5m.ts";
import { f15c } from "./f15c.ts";
import { f15d } from "./f15d.ts";
import { f15e } from "./f15e.ts";
import {
  f15ex,
  f15exCanopy,
  f15exCftQty,
  f15exEngineRough,
  f15exFuelQty,
  f15exGenerator,
  f15exGunDoor,
  f15exHydLeak,
  f15exRadar,
  f15exRefuelDoor,
  f15exSeatCaution,
  f15exSpeedBrake,
  f15exStoreStuck,
} from "./f15ex.ts";
import { f16c } from "./f16c.ts";
import { f16d } from "./f16d.ts";
import { f22a, f22aCanopy, f22aTire } from "./f22a.ts";

const F22_SLICE_EXTRAS = [f22aTire, f22aCanopy] as const;
const F15EX_SLICE_EXTRAS = [
  f15exGenerator,
  f15exCanopy,
  f15exHydLeak,
  f15exFuelQty,
  f15exEngineRough,
  f15exSeatCaution,
  f15exStoreStuck,
  f15exSpeedBrake,
  f15exRefuelDoor,
  f15exGunDoor,
  f15exCftQty,
  f15exRadar,
] as const;
import { f35a } from "./f35a.ts";
import { kc135r } from "./kc135r.ts";
import { kc135t } from "./kc135t.ts";
import { kc46a } from "./kc46a.ts";
import { uh60 } from "./uh60.ts";
import type { Sortie } from "../../rules/types.ts";
import { AIRFRAMES } from "../airframes.ts";
import { generateJobs } from "./generate.ts";

export const SORTIES: readonly Sortie[] = [
  f16c,
  f16d,
  f15c,
  f15d,
  f15e,
  f15ex,
  f22a,
  f35a,
  a10c,
  c130h,
  c130j,
  c17a,
  c5m,
  awacs,
  uh60,
  kc135r,
  kc135t,
  kc46a,
  b52h,
  b1b,
  b2a,
];

export function sortieForAirframe(airframeId: string): Sortie | undefined {
  return SORTIES.find((sortie) => sortie.airframeId === airframeId);
}

export function jobsForAirframe(airframeId: string): Sortie[] {
  const extras =
    airframeId === "f22a" ? [...F22_SLICE_EXTRAS]
    : airframeId === "f15ex" ? [...F15EX_SLICE_EXTRAS]
    : [];
  const hand = [
    ...SORTIES.filter((sortie) => sortie.airframeId === airframeId),
    ...extras,
  ];
  const airframe = AIRFRAMES.find((item) => item.id === airframeId);
  if (!airframe) return hand;
  const generated = generateJobs(airframe).filter((job) => hand.every((item) => item.id !== job.id));
  return [...hand.filter((sortie) => sortie.tutorial), ...hand.filter((sortie) => !sortie.tutorial), ...generated];
}

export function jobById(id: string): Sortie | undefined {
  return ALL_JOBS.find((job) => job.id === id);
}

export function randomJobForAirframe(airframeId: string, random: () => number = Math.random): Sortie | undefined {
  const jobs = jobsForAirframe(airframeId);
  if (jobs.length === 0) return undefined;
  const roll = Math.min(0.999999, Math.max(0, random()));
  return jobs[Math.floor(roll * jobs.length)];
}

/** The jobs a random hangar writeup draws from: no canopy follow-ups, no generator opener. */
export function hangarJobPool(airframeId: string): Sortie[] {
  const open = jobsForAirframe(airframeId).filter((job) => {
    if (job.id.endsWith("-canopy") || job.pool === "er-followup") return false;
    if (job.id === "f15ex-generator" || job.pool === "opener") return false;
    return true;
  });
  // Prefer authored hand slice over generated stamp templates after the tutorial.
  const hand = open.filter((job) => job.pool === "hand");
  return hand.length > 0 ? hand : open;
}

/**
 * Random hangar writeup after the Mackey tutorial. Skips canopy ER follow-ups
 * and the fixed generator opener so recover cycles stay varied.
 */
export function randomHangarJobForAirframe(
  airframeId: string,
  random: () => number = Math.random,
): Sortie | undefined {
  const jobs = hangarJobPool(airframeId);
  if (jobs.length === 0) return randomJobForAirframe(airframeId, random);
  const roll = Math.min(0.999999, Math.max(0, random()));
  return jobs[Math.floor(roll * jobs.length)];
}

export const ALL_JOBS: readonly Sortie[] = AIRFRAMES.flatMap((airframe) => jobsForAirframe(airframe.id));
