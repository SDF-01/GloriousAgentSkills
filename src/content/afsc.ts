import type { Afsc, Category, Org } from "../rules/types.ts";

export const CODE = {
  crewA10: "2A3X3E",
  crewF15: "2A3X3L",
  crewF16: "2A3X3M",
  crewF22: "2A3X7A",
  crewF35: "2A3X7B",
  crewC130: "2A5X1B",
  crewC5: "2A5X1C",
  crewC17: "2A5X1D",
  crewAwacs: "2A5X1E",
  crewH60: "2A5X2A",
  crewKc135: "2A5X4A",
  crewKc46: "2A5X4C",
  crewB52: "2A5X4D",
  crewB1: "2A5X4E",
  crewB2: "2A5X4F",
  avionicsA10: "2A3X4A",
  avionicsF15: "2A3X4B",
  avionicsF16: "2A3X4C",
  avionicsF22: "2A3X5A",
  avionicsF35: "2A3X5B",
  heavyAvionics: "2A9X4",
  propulsion: "2A6X1",
  egress: "2A6X3",
  fuels: "2A6X4",
  hydraulics: "2A6X5",
  electrical: "2A6X6",
  ndi: "2A7X2",
  structures: "2A7X3",
  backshop: "2A0X1",
  armament: "2W1X1",
  munitions: "2W0X1",
  age: "2A6X2",
} as const;

export const CREW_CODES: readonly string[] = [
  CODE.crewA10,
  CODE.crewF15,
  CODE.crewF16,
  CODE.crewF22,
  CODE.crewF35,
  CODE.crewC130,
  CODE.crewC5,
  CODE.crewC17,
  CODE.crewAwacs,
  CODE.crewH60,
  CODE.crewKc135,
  CODE.crewKc46,
  CODE.crewB52,
  CODE.crewB1,
  CODE.crewB2,
];

export const FIGHTER_AVIONICS_CODES: readonly string[] = [
  CODE.avionicsA10,
  CODE.avionicsF15,
  CODE.avionicsF16,
  CODE.avionicsF22,
  CODE.avionicsF35,
];

const crewCodes = new Set<string>(CREW_CODES);
const fighterAvionicsCodes = new Set<string>(FIGHTER_AVIONICS_CODES);

const MAINTAIN = ["INSPECT", "TROUBLESHOOT", "REMOVE AND REPLACE", "OPERATIONAL CHECK"] as const;

function crew(code: string, title: string, sourceId: string): Afsc {
  return {
    code,
    title,
    dutyTitle: "CREW CHIEF",
    plainJob: "Owns the forms, the servicing, and who gets the panel.",
    tasks: ["INSPECT", "TROUBLESHOOT", "SERVICE", "OPERATIONAL CHECK"],
    org: "AMU",
    sourceId,
  };
}

function avionics(code: string, title: string, dutyTitle: string, plainJob: string, sourceId: string): Afsc {
  return {
    code,
    title,
    dutyTitle,
    plainJob,
    tasks: MAINTAIN,
    org: "AMU",
    sourceId,
  };
}

export const AFSCs: readonly Afsc[] = [
  crew(CODE.crewA10, "Tactical Aircraft Maintenance", "cfetp-2a3x3"),
  crew(CODE.crewF15, "Tactical Aircraft Maintenance", "cfetp-2a3x3"),
  crew(CODE.crewF16, "Tactical Aircraft Maintenance", "cfetp-2a3x3"),
  crew(CODE.crewF22, "Tactical Aircraft Maintenance (5th Generation)", "cfetp-2a3x7"),
  crew(CODE.crewF35, "Tactical Aircraft Maintenance (5th Generation)", "cfetp-2a3x7"),
  crew(CODE.crewC130, "Airlift and Special Mission Aircraft Maintenance", "cfetp-2a5x1"),
  crew(CODE.crewC5, "Airlift and Special Mission Aircraft Maintenance", "cfetp-2a5x1"),
  crew(CODE.crewC17, "Airlift and Special Mission Aircraft Maintenance", "cfetp-2a5x1"),
  crew(CODE.crewAwacs, "Airlift and Special Mission Aircraft Maintenance", "cfetp-2a5x1"),
  crew(CODE.crewH60, "Helicopter Maintenance (training fiction)", "training-fiction"),
  crew(CODE.crewKc135, "Refuel/Bomber Aircraft Maintenance", "cfetp-2a5x4"),
  crew(CODE.crewKc46, "Refuel/Bomber Aircraft Maintenance", "cfetp-2a5x4"),
  crew(CODE.crewB52, "Refuel/Bomber Aircraft Maintenance", "cfetp-2a5x4"),
  crew(CODE.crewB1, "Refuel/Bomber Aircraft Maintenance", "cfetp-2a5x4"),
  crew(CODE.crewB2, "Refuel/Bomber Aircraft Maintenance", "cfetp-2a5x4"),
  avionics(
    CODE.avionicsA10,
    "Fighter Aircraft Integrated Avionics",
    "AVIONICS",
    "Works the A-10 displays and boxes on the jet.",
    "cfetp-2a3x4x",
  ),
  avionics(
    CODE.avionicsF15,
    "Fighter Aircraft Integrated Avionics",
    "AVIONICS",
    "Works the Eagle displays and boxes on the jet.",
    "cfetp-2a3x4x",
  ),
  avionics(
    CODE.avionicsF16,
    "Fighter Aircraft Integrated Avionics",
    "AVIONICS",
    "Works the Viper displays and boxes on the jet.",
    "cfetp-2a3x4x",
  ),
  avionics(
    CODE.avionicsF22,
    "Advanced Fighter Aircraft Integrated Avionics",
    "ADV AVION",
    "Works the Raptor integrated displays on the jet.",
    "cfetp-2a3x5",
  ),
  avionics(
    CODE.avionicsF35,
    "Advanced Fighter Aircraft Integrated Avionics",
    "ADV AVION",
    "Works the Lightning integrated displays on the jet.",
    "cfetp-2a3x5",
  ),
  {
    code: CODE.heavyAvionics,
    title: "Heavy Aircraft Integrated Avionics",
    dutyTitle: "HEAVY AV",
    plainJob: "Works the heavy jet avionics racks and boxes.",
    tasks: MAINTAIN,
    org: "MXS",
    sourceId: "cfetp-2a9x4x",
  },
  {
    code: CODE.armament,
    title: "Aircraft Armament Systems",
    dutyTitle: "ARMAMENT",
    plainJob: "Works the stations on the jet. No load steps play here.",
    tasks: ["INSPECT", "TROUBLESHOOT", "REMOVE AND REPLACE"],
    org: "AMU",
    sourceId: "cfetp-2w1x1",
  },
  {
    code: CODE.propulsion,
    title: "Aerospace Propulsion",
    dutyTitle: "PROPULSION",
    plainJob: "Works the engines and the APU on this tail.",
    tasks: MAINTAIN,
    org: "MXS",
    sourceId: "cfetp-2a6x1",
  },
  {
    code: CODE.egress,
    title: "Aircrew Egress Systems",
    dutyTitle: "EGRESS",
    plainJob: "Owns the seat and the canopy. The bay shows the call only.",
    tasks: ["INSPECT", "TROUBLESHOOT", "REMOVE AND REPLACE"],
    org: "MXS",
    sourceId: "cfetp-2a6x3",
  },
  {
    code: CODE.fuels,
    title: "Aircraft Fuel Systems",
    dutyTitle: "FUELS",
    plainJob: "Works the fuel system on the jet. POL brings the R-11.",
    tasks: MAINTAIN,
    org: "MXS",
    sourceId: "cfetp-2a6x4",
  },
  {
    code: CODE.hydraulics,
    title: "Aircraft Hydraulic Systems",
    dutyTitle: "HYDRAULICS",
    plainJob: "Works the fluid lines that move the gear and the ramp.",
    tasks: MAINTAIN,
    org: "MXS",
    sourceId: "cfetp-2a6x5",
  },
  {
    code: CODE.electrical,
    title: "Aircraft Electrical and Environmental Systems",
    dutyTitle: "E AND E",
    plainJob: "Works ship power, lights, cooling, and cabin pressure.",
    tasks: MAINTAIN,
    org: "MXS",
    sourceId: "cfetp-2a6x6",
  },
  {
    code: CODE.ndi,
    title: "Nondestructive Inspection",
    dutyTitle: "NDI",
    plainJob: "Looks at a part in place and writes the finding.",
    tasks: ["INSPECT", "EVALUATE THE FINDING"],
    org: "MXS",
    sourceId: "cfetp-2a7x2",
  },
  {
    code: CODE.structures,
    title: "Aircraft Structural Maintenance",
    dutyTitle: "STRUCTURES",
    plainJob: "Works panels and skin. The bay shows no coating method.",
    tasks: ["INSPECT", "REPAIR PANELS", "REPAIR COATING"],
    org: "MXS",
    sourceId: "cfetp-2a7x3",
  },
  {
    code: CODE.backshop,
    title: "Avionics Backshop Test Station and Components / Electronic Warfare Systems",
    dutyTitle: "BACKSHOP",
    plainJob: "Bench-tests a box after it comes off the jet.",
    tasks: ["TEST THE BOX", "RETURN THE BOX"],
    org: "MXS",
    sourceId: "cfetp-2a0x1x",
  },
  {
    code: CODE.munitions,
    title: "Munitions Systems",
    dutyTitle: "MUNITIONS",
    plainJob: "Keeps the count off the jet. No build steps play here.",
    tasks: ["ACCOUNT FOR THE ITEM", "CONFIRM THE RECORD"],
    org: "MUNS",
    sourceId: "cfetp-2w0x1",
  },
  {
    code: CODE.age,
    title: "Aerospace Ground Equipment",
    dutyTitle: "AGE",
    plainJob: "Rolls the named piece: stand, Dash-60, power cart, or air cart.",
    tasks: ["DELIVER A STAND", "DELIVER A POWER UNIT", "DELIVER A TEST STAND", "RUN THE EQUIPMENT"],
    org: "MXS",
    sourceId: "cfetp-2a6x2",
  },
];

const byCode = new Map(AFSCs.map((afsc) => [afsc.code, afsc]));

export function afscByCode(code: string): Afsc | undefined {
  return byCode.get(code);
}

const DESK_TITLE: Record<string, string> = {
  EXPEDITER: "EXPEDITER",
  PROSUPER: "PRO SUPER",
  OPS: "OPS CHECK",
  CLEAR: "7 LEVEL",
};

const DESK_JOB: Record<string, string> = {
  EXPEDITER: "Takes the radio call and sends the shop or the cart.",
  PROSUPER: "Walks the jet and the forms, then signs or holds exceptional release.",
  OPS: "Runs the ops check after the shop leaves the jet.",
  CLEAR: "A 7-level clears the Red X after the ops check.",
};

export function dutyTitle(code: string): string {
  return DESK_TITLE[code] ?? byCode.get(code)?.dutyTitle ?? code;
}

export function plainJob(code: string): string {
  return DESK_JOB[code] ?? byCode.get(code)?.plainJob ?? "";
}

export function shopOrg(category: Category, code: string): Org {
  if (code === CODE.munitions) return "MUNS";
  const onTheJet =
    crewCodes.has(code) ||
    fighterAvionicsCodes.has(code) ||
    (code === CODE.armament && (category === "fighters" || category === "bombers"));
  return onTheJet ? "AMU" : "MXS";
}
