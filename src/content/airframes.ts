import type { Airframe } from "../rules/types.ts";
import { CODE } from "./afsc.ts";

const fighterSpecialists = [
  CODE.propulsion,
  CODE.egress,
  CODE.fuels,
  CODE.hydraulics,
  CODE.electrical,
  CODE.ndi,
  CODE.structures,
  CODE.backshop,
] as const;

const fifthGenSpecialists = [
  CODE.propulsion,
  CODE.egress,
  CODE.fuels,
  CODE.ndi,
  CODE.structures,
  CODE.backshop,
] as const;

const heavySpecialists = [
  CODE.propulsion,
  CODE.fuels,
  CODE.hydraulics,
  CODE.electrical,
  CODE.ndi,
  CODE.structures,
] as const;

const stealthHeavySpecialists = heavySpecialists;

function fighter(crew: string, avionics: string, specialists: readonly string[]): string[] {
  return [crew, avionics, CODE.armament, ...specialists, CODE.munitions];
}

function heavy(crew: string, specialists: readonly string[], combat: boolean): string[] {
  const shops = [crew, CODE.heavyAvionics];
  if (combat) shops.push(CODE.armament, CODE.egress);
  shops.push(...specialists);
  if (combat) shops.push(CODE.munitions);
  return shops;
}

export const AIRFRAMES: readonly Airframe[] = [
  { id: "f16c", mds: "F-16C", name: "Fighting Falcon", category: "fighters", tail: "FF-160", roster: fighter(CODE.crewF16, CODE.avionicsF16, fighterSpecialists) },
  { id: "f16d", mds: "F-16D", name: "Fighting Falcon", category: "fighters", tail: "FL-161", roster: fighter(CODE.crewF16, CODE.avionicsF16, fighterSpecialists) },
  { id: "f15c", mds: "F-15C", name: "Eagle", category: "fighters", tail: "FL-150", roster: fighter(CODE.crewF15, CODE.avionicsF15, fighterSpecialists) },
  { id: "f15d", mds: "F-15D", name: "Eagle", category: "fighters", tail: "FL-151", roster: fighter(CODE.crewF15, CODE.avionicsF15, fighterSpecialists) },
  { id: "f15e", mds: "F-15E", name: "Strike Eagle", category: "fighters", tail: "FL-152", roster: fighter(CODE.crewF15, CODE.avionicsF15, fighterSpecialists) },
  { id: "f15ex", mds: "F-15EX", name: "Eagle II", category: "fighters", tail: "EX-150", roster: fighter(CODE.crewF15, CODE.avionicsF15, fighterSpecialists) },
  { id: "f22a", mds: "F-22A", name: "Raptor", category: "fighters", tail: "FL-220", roster: fighter(CODE.crewF22, CODE.avionicsF22, fifthGenSpecialists) },
  { id: "f35a", mds: "F-35A", name: "Lightning II", category: "fighters", tail: "FL-350", roster: fighter(CODE.crewF35, CODE.avionicsF35, fifthGenSpecialists) },
  { id: "a10c", mds: "A-10C", name: "Thunderbolt II", category: "fighters", tail: "FL-100", roster: fighter(CODE.crewA10, CODE.avionicsA10, fighterSpecialists) },
  { id: "c130h", mds: "C-130H", name: "Hercules", category: "cargo", tail: "CA-130", roster: heavy(CODE.crewC130, heavySpecialists, false) },
  { id: "c130j", mds: "C-130J", name: "Super Hercules", category: "cargo", tail: "CA-131", roster: heavy(CODE.crewC130, heavySpecialists, false) },
  { id: "c17a", mds: "C-17A", name: "Globemaster III", category: "cargo", tail: "CA-170", roster: heavy(CODE.crewC17, heavySpecialists, false) },
  { id: "c5m", mds: "C-5M", name: "Super Galaxy", category: "cargo", tail: "CA-050", roster: heavy(CODE.crewC5, heavySpecialists, false) },
  { id: "awacs", mds: "E-3B", name: "Sentry", category: "surveillance", tail: "AW-003", roster: heavy(CODE.crewAwacs, heavySpecialists, false) },
  { id: "uh60", mds: "UH-60", name: "Black Hawk", category: "helicopters", tail: "HH-060", roster: heavy(CODE.crewH60, heavySpecialists, false) },
  { id: "kc135r", mds: "KC-135R", name: "Stratotanker", category: "refuelers", tail: "KC-135", roster: heavy(CODE.crewKc135, heavySpecialists, false) },
  { id: "kc135t", mds: "KC-135T", name: "Stratotanker", category: "refuelers", tail: "RF-136", roster: heavy(CODE.crewKc135, heavySpecialists, false) },
  { id: "kc46a", mds: "KC-46A", name: "Pegasus", category: "refuelers", tail: "RF-460", roster: heavy(CODE.crewKc46, heavySpecialists, false) },
  { id: "b52h", mds: "B-52H", name: "Stratofortress", category: "bombers", tail: "BM-052", roster: heavy(CODE.crewB52, heavySpecialists, true) },
  { id: "b1b", mds: "B-1B", name: "Lancer", category: "bombers", tail: "BM-001", roster: heavy(CODE.crewB1, heavySpecialists, true) },
  { id: "b2a", mds: "B-2A", name: "Spirit", category: "bombers", tail: "BM-002", roster: heavy(CODE.crewB2, stealthHeavySpecialists, true) },
];

export function airframeById(id: string): Airframe | undefined {
  return AIRFRAMES.find((airframe) => airframe.id === id);
}

export function airframesIn(category: Airframe["category"]): Airframe[] {
  return AIRFRAMES.filter((airframe) => airframe.category === category);
}
