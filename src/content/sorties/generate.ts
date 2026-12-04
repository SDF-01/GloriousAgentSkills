import type { Airframe, Category, Sortie, Zone } from "../../rules/types.ts";
import { CODE, CREW_CODES, FIGHTER_AVIONICS_CODES, dutyTitle } from "../afsc.ts";
import { maintenanceJob, type JobTask } from "./build.ts";

type ShopKey =
  | "crew"
  | "avionics"
  | "propulsion"
  | "egress"
  | "fuels"
  | "hydraulics"
  | "electrical"
  | "ndi"
  | "structures"
  | "backshop"
  | "armament"
  | "munitions";

type TaskDraft = {
  id: string;
  key: ShopKey;
  label: string;
  reply: string;
};

type Template = {
  id: string;
  title: string;
  symbol: "RED X" | "RED DASH" | "RED DIAGONAL";
  lines: readonly string[];
  finding: string;
  checks: readonly { id: string; label: string }[];
  correctCheckId: string;
  zone: Zone;
  objective: string;
  tasks: readonly TaskDraft[];
  parallel?: boolean;
  dispatch?: boolean;
  equipment?: string;
  categories?: readonly Category[];
};

const SHOP: Record<ShopKey, readonly string[]> = {
  crew: CREW_CODES,
  avionics: [...FIGHTER_AVIONICS_CODES, CODE.heavyAvionics],
  propulsion: [CODE.propulsion],
  egress: [CODE.egress],
  fuels: [CODE.fuels],
  hydraulics: [CODE.hydraulics],
  electrical: [CODE.electrical],
  ndi: [CODE.ndi],
  structures: [CODE.structures],
  backshop: [CODE.backshop],
  armament: [CODE.armament],
  munitions: [CODE.munitions],
};

function task(id: string, key: ShopKey, label: string, reply: string): TaskDraft {
  return { id, key, label, reply };
}

function checks(correctId: string, correct: string, decoyId: string, decoy: string): Template["checks"] {
  return [
    { id: correctId, label: correct },
    { id: decoyId, label: decoy },
  ];
}

const TEMPLATES: readonly Template[] = [
  job("dark-rack", "DISPLAY STAYS DARK", "RED X", ["A DISPLAY STAYS DARK.", "THE RACK BEHIND IT IS QUIET."], "THE RACK HAS NO POWER.", checks("rack-power", "CHECK RACK POWER", "tank-qty", "CHECK TANK QUANTITY"), "rack-power", "cockpit", "Restore power, then avionics troubleshoots the display.", [task("power", "electrical", "RESTORE RACK POWER", "Power is back at the rack."), task("screen", "avionics", "TROUBLESHOOT THE DISPLAY", "Avionics cleared the display.")], false, true, "DASH-60 GENERATOR"),
  job("motor-bay", "ENGINE WILL NOT MOTOR", "RED X", ["AN ENGINE WILL NOT MOTOR.", "THE BAY IS QUIET."], "THE BAY HAS NO AIR.", checks("bay-air", "CHECK AIR AT THE BAY", "seat-light", "CHECK THE SEAT LIGHT"), "bay-air", "engine", "AGE brings air, then propulsion troubleshoots the engine.", [task("engine", "propulsion", "TROUBLESHOOT THE ENGINE", "Propulsion cleared the engine.")], false, true, "AIR CART"),
  job("coat-owed", "COATING DOES NOT MATCH", "RED DASH", ["THE COATING DOES NOT MATCH.", "AN INSPECTION IS STILL OWED."], "THE PANEL CAN BE REACHED.", checks("panel-reach", "CHECK HOW TO REACH IT", "fuel-flow", "CHECK FUEL FLOW"), "panel-reach", "fuselage", "NDI inspects, then structures repairs the coating.", [task("inspect", "ndi", "INSPECT THE PANEL", "NDI finished the inspection."), task("coat", "structures", "REPAIR THE COATING", "Structures cleared the coating.")], false, true, "MAINTENANCE STAND"),
  job("gear-leak", "GEAR IS LEAKING", "RED X", ["THE GEAR IS LEAKING.", "AN INSPECTION IS STILL OPEN."], "THE GEAR NEEDS A STAND.", checks("gear-stand", "CHECK ACCESS TO THE GEAR", "screen-test", "CHECK THE DISPLAY"), "gear-stand", "gear", "AGE brings a stand, NDI inspects, then hydraulics.", [task("inspect", "ndi", "INSPECT THE GEAR", "NDI finished the inspection."), task("leak", "hydraulics", "TROUBLESHOOT THE LEAK", "Hydraulics cleared the leak.")], false, true, "MAINTENANCE STAND"),
  job("qty-owed", "TANK QUANTITY DISAGREES", "RED DASH", ["TANK QUANTITY DOES NOT MATCH.", "AN INSPECTION IS STILL OPEN."], "THE TANK PANELS ARE CLOSED.", checks("tank-panels", "CHECK THE TANK PANELS", "gear-light", "CHECK THE GEAR LIGHT"), "tank-panels", "wing", "NDI inspects, then fuels troubleshoots quantity.", [task("inspect", "ndi", "INSPECT THE TANK", "NDI finished the inspection."), task("qty", "fuels", "TROUBLESHOOT QUANTITY", "Fuels cleared the quantity.")], false, true, "MAINTENANCE STAND"),
  job("lights-panel", "CARGO LIGHTS ARE OUT", "RED DASH", ["CARGO LIGHTS ARE OUT.", "A PANEL DOES NOT SIT FLUSH."], "THE PANEL BLOCKS THE LIGHT BAY.", checks("light-panel", "CHECK THE LIGHT PANEL", "engine-oil", "CHECK ENGINE OIL"), "light-panel", "fuselage", "Crew chief opens access, then electrical.", [task("access", "crew", "SERVICE THE ACCESS", "The crew chief opened the panel."), task("lights", "electrical", "TROUBLESHOOT THE LIGHTS", "Electrical cleared the lights.")], false, true, undefined, ["cargo"]),
  job("hot-panel", "CABIN STAYS HOT", "RED X", ["THE CABIN STAYS HOT.", "A PANEL OVER THE BAY IS PROUD."], "THE COOLING BAY NEEDS A STAND.", checks("cool-bay", "CHECK THE COOLING BAY", "store-count", "COUNT TRAINING STORES"), "cool-bay", "fuselage", "Crew chief opens access, then electrical.", [task("access", "crew", "SERVICE THE ACCESS", "The crew chief opened the bay."), task("cool", "electrical", "TROUBLESHOOT COOLING", "Electrical cleared the cabin heat.")], false, true, "MAINTENANCE STAND"),
  job("ramp-owed", "RAMP WILL NOT LOCK", "RED X", ["THE RAMP WILL NOT SHOW LOCKED.", "AN INSPECTION IS STILL OWED."], "THE RAMP NEEDS A STAND.", checks("ramp-stand", "CHECK ACCESS TO THE RAMP", "hud-test", "CHECK THE HUD"), "ramp-stand", "tail", "NDI inspects the ramp, then hydraulics.", [task("inspect", "ndi", "INSPECT THE RAMP", "NDI finished the inspection."), task("ramp", "hydraulics", "TROUBLESHOOT THE RAMP", "Hydraulics cleared the ramp.")], false, true, "MAINTENANCE STAND", ["cargo"]),
  job("rough-panel", "ENGINE FELT ROUGH", "RED X", ["AN ENGINE FELT ROUGH.", "A PANEL BY THE ENGINE IS PROUD."], "THE ENGINE BAY NEEDS A STAND.", checks("engine-bay", "CHECK THE ENGINE BAY", "cabin-temp", "CHECK CABIN TEMP"), "engine-bay", "engine", "Crew chief opens access, then propulsion.", [task("access", "crew", "SERVICE THE ACCESS", "The crew chief opened the bay."), task("engine", "propulsion", "TROUBLESHOOT THE ENGINE", "Propulsion cleared the engine.")], false, true, "MAINTENANCE STAND"),
  job("fuel-panel", "QUANTITY AND A PANEL", "RED DASH", ["TANK QUANTITY DISAGREES.", "A TANK PANEL DOES NOT SIT FLUSH."], "THE TANK PANEL IS PROUD.", checks("tank-panel", "CHECK THE TANK PANEL", "seat-rail", "CHECK A SEAT RAIL"), "tank-panel", "wing", "Crew chief opens access, then fuels.", [task("access", "crew", "SERVICE THE ACCESS", "The crew chief opened the panel."), task("qty", "fuels", "TROUBLESHOOT QUANTITY", "Fuels cleared the quantity.")], false, true, "MAINTENANCE STAND"),
  job("display-panel", "DISPLAY AND A PANEL", "RED X", ["A DISPLAY STAYS DARK.", "THE PANEL OVER IT DOES NOT SIT."], "THE DISPLAY BAY NEEDS A STAND.", checks("display-bay", "CHECK THE DISPLAY BAY", "ramp-lock", "CHECK THE RAMP LOCK"), "display-bay", "cockpit", "Crew chief opens access, then avionics.", [task("access", "crew", "SERVICE THE ACCESS", "The crew chief opened the bay."), task("screen", "avionics", "TROUBLESHOOT THE DISPLAY", "Avionics cleared the display.")], false, true, "MAINTENANCE STAND"),
  job("apu-start", "APU WILL NOT START", "RED X", ["THE APU WILL NOT START.", "THE BAY HAS NO POWER."], "THE APU BAY HAS NO POWER.", checks("apu-power", "CHECK APU POWER", "coat-color", "CHECK THE COATING"), "apu-power", "engine", "AGE brings power, then propulsion.", [task("apu", "propulsion", "TROUBLESHOOT THE APU", "Propulsion cleared the APU.")], false, true, "DASH-60 GENERATOR"),
  job("nose-leak", "NOSE GEAR LEAKS", "RED X", ["THE NOSE GEAR LEAKS.", "AN INSPECTION IS ALSO OPEN."], "EITHER OPEN ITEM CAN GO FIRST.", checks("nose-access", "CHECK NOSE GEAR ACCESS", "cargo-light", "CHECK A CARGO LIGHT"), "nose-access", "gear", "NDI and hydraulics can work after the stand is in place.", [task("inspect", "ndi", "INSPECT THE NOSE GEAR", "NDI finished the inspection."), task("leak", "hydraulics", "TROUBLESHOOT THE LEAK", "Hydraulics cleared the leak.")], true, true, "MAINTENANCE STAND"),
  job("coat-open", "COATING STILL OPEN", "RED DASH", ["COATING DOES NOT MATCH.", "AN INSPECTION IS ALSO OPEN."], "EITHER OPEN ITEM CAN GO FIRST.", checks("coat-access", "CHECK COATING ACCESS", "apu-start", "TRY THE APU"), "coat-access", "wing", "NDI and structures can work after the stand is in place.", [task("inspect", "ndi", "INSPECT THE COATING", "NDI finished the inspection."), task("coat", "structures", "REPAIR THE COATING", "Structures cleared the coating.")], true, true, "MAINTENANCE STAND"),
  job("fuel-open", "QUANTITY STILL OPEN", "RED DASH", ["TANK QUANTITY DISAGREES.", "AN INSPECTION IS ALSO OPEN."], "EITHER OPEN ITEM CAN GO FIRST.", checks("qty-access", "CHECK TANK ACCESS", "hud-lamp", "CHECK THE HUD LAMP"), "qty-access", "wing", "NDI and fuels can work after the stand is in place.", [task("inspect", "ndi", "INSPECT THE TANK", "NDI finished the inspection."), task("qty", "fuels", "TROUBLESHOOT QUANTITY", "Fuels cleared the quantity.")], true, true, "MAINTENANCE STAND"),
  job("hot-and-dark", "CABIN HOT, DISPLAY DARK", "RED X", ["THE CABIN IS HOT.", "A DISPLAY IS ALSO DARK."], "BOTH BAYS ARE STILL CLOSED.", checks("both-bays", "CHECK BOTH BAYS", "munitions-count", "COUNT MUNITIONS"), "both-bays", "fuselage", "Electrical and avionics can work after the stand arrives.", [task("cool", "electrical", "TROUBLESHOOT COOLING", "Electrical cleared the heat."), task("screen", "avionics", "TROUBLESHOOT THE DISPLAY", "Avionics cleared the display.")], true, true, "MAINTENANCE STAND"),
  job("rough-and-leak", "ROUGH ENGINE, GEAR LEAK", "RED X", ["AN ENGINE FELT ROUGH.", "THE GEAR IS ALSO LEAKING."], "BOTH AREAS NEED A STAND.", checks("both-areas", "CHECK ENGINE AND GEAR", "display-glow", "CHECK A DISPLAY"), "both-areas", "engine", "Propulsion and hydraulics can work after the stand arrives.", [task("engine", "propulsion", "TROUBLESHOOT THE ENGINE", "Propulsion cleared the engine."), task("gear", "hydraulics", "TROUBLESHOOT THE LEAK", "Hydraulics cleared the leak.")], true, true, "MAINTENANCE STAND"),
  job("lights-and-qty", "LIGHTS AND QUANTITY", "RED DASH", ["CABIN LIGHTS ARE OUT.", "TANK QUANTITY ALSO DISAGREES."], "BOTH SYSTEMS ARE STILL OPEN.", checks("both-systems", "CHECK LIGHTS AND QUANTITY", "ramp-skin", "CHECK RAMP SKIN"), "both-systems", "wing", "Electrical and fuels can work in either order.", [task("lights", "electrical", "TROUBLESHOOT THE LIGHTS", "Electrical cleared the lights."), task("qty", "fuels", "TROUBLESHOOT QUANTITY", "Fuels cleared the quantity.")], true, true),
  job("coat-and-dark", "COATING AND A DISPLAY", "RED DASH", ["COATING DOES NOT MATCH.", "A DISPLAY IS ALSO DARK."], "BOTH FINDINGS ARE STILL OPEN.", checks("coat-screen", "CHECK COATING AND DISPLAY", "apu-bay", "CHECK THE APU BAY"), "coat-screen", "fuselage", "Structures and avionics can work after the stand arrives.", [task("coat", "structures", "REPAIR THE COATING", "Structures cleared the coating."), task("screen", "avionics", "TROUBLESHOOT THE DISPLAY", "Avionics cleared the display.")], true, true, "MAINTENANCE STAND"),
  job("ramp-and-hot", "RAMP AND CABIN", "RED X", ["THE RAMP WILL NOT SHOW LOCKED.", "THE CABIN IS ALSO HOT."], "RAMP AND CABIN ARE BOTH OPEN.", checks("ramp-cabin", "CHECK RAMP AND CABIN", "store-pin", "CHECK A TRAINING STORE"), "ramp-cabin", "tail", "Hydraulics and electrical can work after the stand arrives.", [task("ramp", "hydraulics", "TROUBLESHOOT THE RAMP", "Hydraulics cleared the ramp."), task("cool", "electrical", "TROUBLESHOOT COOLING", "Electrical cleared the cabin heat.")], true, true, "MAINTENANCE STAND", ["cargo"]),
  job("leak-and-coat", "LEAK AND COATING", "RED X", ["GEAR LEAKS AND COATING IS OPEN.", "AN INSPECTION IS OWED TOO."], "INSPECTION COMES FIRST.", checks("owed-inspect", "CHECK THE OPEN INSPECTION", "radio-check", "CHECK THE RADIO"), "owed-inspect", "gear", "NDI inspects, then hydraulics and structures.", [task("inspect", "ndi", "INSPECT THE AREA", "NDI finished the inspection."), task("leak", "hydraulics", "TROUBLESHOOT THE LEAK", "Hydraulics cleared the leak."), task("coat", "structures", "REPAIR THE COATING", "Structures cleared the coating.")], false, true, "MAINTENANCE STAND"),
  job("shared-rack", "TWO SYSTEMS, ONE RACK", "RED X", ["A DISPLAY IS DARK.", "AN ENGINE WILL NOT MOTOR."], "THE SHARED RACK HAS NO POWER.", checks("shared-power", "CHECK SHARED RACK POWER", "gear-door", "CHECK A GEAR DOOR"), "shared-power", "bay", "AGE brings power, electrical restores it, then both shops.", [task("power", "electrical", "RESTORE RACK POWER", "Power is back at the rack."), task("screen", "avionics", "TROUBLESHOOT THE DISPLAY", "Avionics cleared the display."), task("engine", "propulsion", "TROUBLESHOOT THE ENGINE", "Propulsion cleared the engine.")], false, true, "DASH-60 GENERATOR"),
  job("engine-shake", "ENGINE VIBRATED", "RED X", ["AN ENGINE VIBRATED ON LANDING.", "AN INSPECTION IS STILL OWED."], "THE BAY NEEDS A STAND.", checks("shake-bay", "CHECK THE ENGINE BAY", "light-bulb", "CHECK A BAY LIGHT"), "shake-bay", "engine", "NDI inspects, then propulsion.", [task("inspect", "ndi", "INSPECT THE ENGINE BAY", "NDI finished the inspection."), task("engine", "propulsion", "TROUBLESHOOT THE ENGINE", "Propulsion cleared the engine.")], false, true, "MAINTENANCE STAND"),
  job("gear-disagree", "GEAR INDICATION", "RED X", ["THE GEAR INDICATION DISAGREES.", "THE INDICATOR HAS NO POWER."], "THE INDICATOR HAS NO POWER.", checks("gear-power", "CHECK INDICATOR POWER", "coat-edge", "CHECK A COATING EDGE"), "gear-power", "gear", "Electrical restores power, then hydraulics.", [task("power", "electrical", "RESTORE INDICATOR POWER", "Power is back at the indicator."), task("gear", "hydraulics", "TROUBLESHOOT THE GEAR", "Hydraulics cleared the gear.")], false, true, "POWER CART"),
  job("ramp-skin", "RAMP SKIN", "RED DASH", ["RAMP SKIN DOES NOT SIT FLUSH.", "AN INSPECTION IS STILL OWED."], "THE RAMP NEEDS A STAND.", checks("ramp-skin", "CHECK THE RAMP SKIN", "qty-gauge", "CHECK A QUANTITY GAUGE"), "ramp-skin", "tail", "NDI inspects, then structures.", [task("inspect", "ndi", "INSPECT THE RAMP SKIN", "NDI finished the inspection."), task("skin", "structures", "REPAIR THE SKIN", "Structures cleared the skin.")], false, true, "B-4 MAINTENANCE STAND", ["cargo"]),
  job("surface-slow", "A SURFACE MOVES SLOWLY", "RED X", ["A SURFACE MOVES SLOWLY.", "A PANEL OVER IT IS PROUD."], "THE BAY NEEDS A STAND.", checks("surface-bay", "CHECK THE SURFACE BAY", "cargo-door", "CHECK A CARGO DOOR"), "surface-bay", "wing", "Crew chief opens access, then hydraulics.", [task("access", "crew", "SERVICE THE ACCESS", "The crew chief opened the bay."), task("surface", "hydraulics", "TROUBLESHOOT THE SURFACE", "Hydraulics cleared the surface.")], false, true, "MAINTENANCE STAND"),
  job("bay-dark", "A BAY STAYS DARK", "RED DASH", ["A BAY LIGHT STAYS DARK.", "THE RACK BESIDE IT HAS NO POWER."], "THE RACK HAS NO POWER.", checks("bay-rack", "CHECK RACK POWER", "nose-tire", "CHECK A NOSE TIRE"), "bay-rack", "bay", "AGE brings power, electrical restores it, then avionics.", [task("power", "electrical", "RESTORE RACK POWER", "Power is back at the rack."), task("light", "avionics", "TROUBLESHOOT THE BAY", "Avionics cleared the bay.")], false, true, "DASH-60 GENERATOR"),
  job("seat-rails", "SEAT CAUTION", "RED X", ["A SEAT CAUTION IS ON.", "RAIL INSPECTION IS STILL OWED."], "THE COCKPIT NEEDS A STAND.", checks("seat-access", "CHECK COCKPIT ACCESS", "tank-cap", "CHECK A TANK CAP"), "seat-access", "cockpit", "NDI inspects, then egress. No seat steps are shown.", [task("inspect", "ndi", "INSPECT THE RAILS", "NDI finished the inspection."), task("seat", "egress", "TROUBLESHOOT THE CAUTION", "Egress cleared the caution.")], false, true, "MAINTENANCE STAND"),
  job("store-stuck", "TRAINING STORE STUCK", "RED X", ["A TRAINING STORE IS STILL ON.", "THE STATION STILL WILL NOT MOVE."], "THE STATION NEEDS A STAND.", checks("station-access", "CHECK STATION ACCESS", "cabin-fan", "CHECK THE CABIN FAN"), "station-access", "station", "Armament clears the station, then hydraulics.", [task("station", "armament", "CLEAR THE STATION", "Armament cleared the station."), task("move", "hydraulics", "TROUBLESHOOT THE STATION", "Hydraulics cleared the station.")], false, true, "MAINTENANCE STAND"),
  job("shape-missing", "TRAINING SHAPE MISSING", "RED DASH", ["A TRAINING SHAPE NEVER ARRIVED.", "A STATION LIGHT IS STILL ON."], "THE SHAPE IS NOT ON THE JET.", checks("shape-record", "CHECK THE SHAPE RECORD", "engine-start", "TRY AN ENGINE START"), "shape-record", "station", "Munitions accounts for it, then armament. No AGE.", [task("account", "munitions", "ACCOUNT FOR THE SHAPE", "Munitions accounted for the shape."), task("light", "armament", "TROUBLESHOOT THE LIGHT", "Armament cleared the light.")], false, false),
  job("box-chain", "A BOX HAS TO LEAVE", "RED X", ["A BOX HAS TO LEAVE THE JET.", "THE DISPLAY STAYS DARK."], "THE BAY NEEDS A STAND.", checks("box-bay", "CHECK THE BOX BAY", "gear-pin", "CHECK A GEAR PIN"), "box-bay", "bay", "Backshop tests the box, then avionics.", [task("bench", "backshop", "TEST THE BOX", "The box is back from the backshop."), task("screen", "avionics", "TROUBLESHOOT THE DISPLAY", "Avionics cleared the display.")], false, true, "MAINTENANCE STAND"),
];

function job(
  id: string,
  title: string,
  symbol: Template["symbol"],
  lines: readonly string[],
  finding: string,
  checkList: Template["checks"],
  correctCheckId: string,
  zone: Zone,
  objective: string,
  tasks: readonly TaskDraft[],
  parallel = false,
  dispatch = true,
  equipment?: string,
  categories?: readonly Category[],
): Template {
  return {
    id,
    title,
    symbol,
    lines,
    finding,
    checks: checkList,
    correctCheckId,
    zone,
    objective,
    tasks,
    parallel,
    dispatch,
    equipment,
    categories,
  };
}

function resolve(roster: readonly string[], key: ShopKey): string | null {
  return SHOP[key].find((code) => roster.includes(code)) ?? null;
}

function crewOn(roster: readonly string[]): string | null {
  return CREW_CODES.find((code) => roster.includes(code)) ?? null;
}

function resolveTask(roster: readonly string[], key: ShopKey): { code: string; substituted: boolean } | null {
  const direct = resolve(roster, key);
  if (direct) return { code: direct, substituted: false };
  if (key !== "hydraulics" && key !== "electrical") return null;
  const crew = crewOn(roster);
  return crew ? { code: crew, substituted: true } : null;
}

function substitutedObjective(tasks: readonly JobTask[]): string {
  const names = [...new Set(tasks.map((task) => dutyTitle(task.afscCode)))];
  if (names.length <= 1) return `${names[0] ?? "CREW CHIEF"} performs ${tasks.length > 1 ? "both tasks" : "this task"} on this aircraft.`;
  if (names.length === 2) return `${names[0]} and ${names[1]} perform this task on this aircraft.`;
  const last = names[names.length - 1] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${last} perform this task on this aircraft.`;
}

function categoryMatches(airframe: Airframe, categories?: readonly Category[]): boolean {
  if (!categories) return true;
  if (categories.includes(airframe.category)) return true;
  // AWACS uses the heavy/cargo job shapes without inventing a second template set.
  if (airframe.category === "surveillance" && categories.includes("cargo")) return true;
  return false;
}

/**
 * The F-15 family and the F-16 start their engines with a jet fuel starter (JFS), not an
 * auxiliary power unit; public cutaways label it that way. Their generated jobs say JFS.
 */
const JFS_AIRFRAMES: ReadonlySet<string> = new Set(["f15c", "f15d", "f15e", "f15ex", "f16c", "f16d"]);

export function starterWords(airframeId: string): (text: string) => string {
  if (!JFS_AIRFRAMES.has(airframeId)) return (text) => text;
  return (text) => text.replace(/\bAPU\b/g, "JFS");
}

export function generateJobs(airframe: Airframe): Sortie[] {
  const jobs: Sortie[] = [];
  for (const template of TEMPLATES) {
    if (!categoryMatches(airframe, template.categories)) continue;
    const tasks: JobTask[] = [];
    const seen = new Set<string>();
    let missing = false;
    let substituted = false;
    let repeated = false;
    for (const item of template.tasks) {
      const resolved = resolveTask(airframe.roster, item.key);
      if (!resolved) {
        missing = true;
        break;
      }
      // A crew chief standing in for two shops (hydraulics and electrical) does both
      // tasks, one after the other. The second used to overwrite the first, so the job
      // card described two problems while only one was ever worked.
      if (seen.has(resolved.code) && !resolved.substituted) continue;
      if (seen.has(resolved.code)) repeated = true;
      seen.add(resolved.code);
      if (resolved.substituted) substituted = true;
      tasks.push({
        id: item.id,
        afscCode: resolved.code,
        label: item.label,
        reply: resolved.substituted ? "The crew chief cleared the system." : item.reply,
      });
    }
    if (missing || tasks.length === 0) continue;
    const say = starterWords(airframe.id);
    jobs.push(
      maintenanceJob({
        id: `${airframe.id}-${template.id}`,
        airframeId: airframe.id,
        title: say(template.title),
        symbol: template.symbol,
        lines: template.lines.map(say),
        finding: say(template.finding),
        checks: template.checks.map((check) => ({ ...check, label: say(check.label) })),
        correctCheckId: template.correctCheckId,
        zone: template.zone,
        objective: say(substituted ? substitutedObjective(tasks) : template.objective),
        tasks: tasks.map((item) => ({ ...item, label: say(item.label), reply: say(item.reply) })),
        parallel: template.parallel && tasks.length > 1 && !repeated,
        dispatch: template.dispatch,
        equipment: template.equipment,
        pool: "generated",
        discoverySource: "PILOT REPORTED",
        validationStatus: "pending",
      }),
    );
  }
  return jobs;
}
