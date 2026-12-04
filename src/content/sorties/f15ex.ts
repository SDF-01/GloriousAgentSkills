import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

/**
 * Mackey F-15EX hangar tutorial: Code 3 left generator fail after teaser flight.
 * PRD / inspect / E&E / AGE / ground find / Super canopy path. Training fiction only.
 * Not flagged tutorial:true (fighters beginner slot is f16c in catalog rules).
 */
export const f15exGenerator = maintenanceJob({
  id: "f15ex-generator",
  airframeId: "f15ex",
  title: "LEFT GENERATOR FAIL",
  symbol: "RED X",
  lines: [
    "CODE 3 LEFT GENERATOR FAIL.",
    "PILOT RESET HAD NO RESULT.",
    "ON THE SCHEDULE NEXT SORTIE.",
  ],
  finding: "LEFT GENERATOR FAILED",
  findingDecoy: "RIGHT GENERATOR FAILED",
  pool: "opener",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "gen-inspect", label: "INSPECT THE AIRCRAFT" },
    { id: "prd", label: "TROUBLESHOOT THE PRD" },
  ],
  correctCheckId: "gen-inspect",
  zone: "engine",
  objective:
    "Inspect before calling AGE. Use the PRD for writeup detail, clear a loose item under the jet, request E and E through the Expediter, then earn Pro Super exceptional release. Training fiction only.",
  dispatch: true,
  equipment: "DASH-60 GENERATOR",
  equipmentAfter: "inspect",
  tasks: [
    {
      id: "inspect",
      afscCode: CODE.crewF15,
      label: "ACCESS THE GENERATOR AREA",
      reply: "Crew chief confirmed the left generator failed in training fiction.",
    },
    {
      id: "electrical",
      afscCode: CODE.electrical,
      label: "TROUBLESHOOT GENERATOR POWER",
      reply: "E and E confirmed the left generator fault and completed the power path in training fiction.",
    },
    {
      id: "ground",
      afscCode: CODE.crewF15,
      // "Service the ground find" was jargon to a new player.
      label: "SERVICE THE AREA UNDER THE JET",
      reply: "Crew chief picked up a loose item found under the jet on the postflight.",
    },
  ],
});

/** Default catalog job for F-15EX (non-tutorial picker). */
export const f15ex = maintenanceJob({
  id: "f15ex",
  airframeId: "f15ex",
  title: "DISPLAY IS BLANK",
  symbol: "RED X",
  lines: ["MISSION DISPLAY IS BLANK.", "NO POWER AT THE AVIONICS RACK."],
  finding: "THE RACK HAS NO POWER",
  findingDecoy: "THE GEAR INDICATION FAILED",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "rack-check", label: "CHECK RACK POWER" },
    { id: "gear-check", label: "CHECK THE GEAR" },
  ],
  correctCheckId: "rack-check",
  zone: "cockpit",
  objective: "AGE brings power, electrical restores it, then avionics.",
  dispatch: true,
  equipment: "DASH-60 GENERATOR",
  tasks: [
    { id: "power", afscCode: CODE.electrical, label: "RESTORE RACK POWER", reply: "Power is back at the rack." },
    { id: "screen", afscCode: CODE.avionicsF15, label: "TROUBLESHOOT THE DISPLAY", reply: "Avionics cleared the display." },
  ],
});

/** Pro Super walkaround finding before ER (Mackey canopy beat). */
export const f15exCanopy = maintenanceJob({
  id: "f15ex-canopy",
  airframeId: "f15ex",
  title: "DIRTY CANOPY",
  symbol: "RED DIAGONAL",
  lines: ["PRO SUPER FOUND FILM", "ON THE CANOPY."],
  finding: "THE CANOPY NEEDS CLEANING",
  findingDecoy: "THE GENERATOR NEEDS RESET",
  pool: "er-followup",
  discoverySource: "PRO SUPER",
  checks: [
    { id: "canopy-check", label: "CHECK THE CANOPY" },
    { id: "gen-check", label: "CHECK THE GENERATOR" },
  ],
  correctCheckId: "canopy-check",
  zone: "cockpit",
  objective: "Clear the Pro Super walkaround finding, then request exceptional release again.",
  dispatch: true,
  tasks: [
    {
      id: "clean",
      afscCode: CODE.crewF15,
      label: "SERVICE THE CANOPY",
      reply: "Crew chief cleaned the canopy film. Training fiction only.",
    },
  ],
});

/** Post-tutorial Mackey scenarios (training fiction). Randomized after the generator beat. */
export const f15exHydLeak = maintenanceJob({
  id: "f15ex-hyd-leak",
  airframeId: "f15ex",
  title: "NOSE GEAR LEAK",
  symbol: "RED X",
  lines: ["NOSE GEAR IS LEAKING.", "INSPECTION STILL OPEN."],
  finding: "NOSE GEAR SEAL WEEPING",
  findingDecoy: "THE HUD STAYS BLANK",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "nose-access", label: "CHECK NOSE GEAR ACCESS" },
    { id: "hud-glow", label: "CHECK THE HUD" },
  ],
  correctCheckId: "nose-access",
  zone: "gear",
  objective: "Bring a stand, inspect, then hydraulics clears the leak.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "inspect", afscCode: CODE.ndi, label: "INSPECT THE NOSE GEAR", reply: "NDI finished the inspection." },
    { id: "leak", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE LEAK", reply: "Hydraulics cleared the leak." },
  ],
});

export const f15exFuelQty = maintenanceJob({
  id: "f15ex-fuel-qty",
  airframeId: "f15ex",
  title: "TANK QUANTITY DISAGREES",
  symbol: "RED DASH",
  lines: ["TANK QUANTITY DOES NOT MATCH.", "PANEL ACCESS STILL NEEDED."],
  finding: "TANK PANEL BLOCKS THE PROBE",
  findingDecoy: "THE SEAT LIGHT STAYS ON",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "tank-panels", label: "CHECK THE TANK PANELS" },
    { id: "seat-light", label: "CHECK THE SEAT LIGHT" },
  ],
  correctCheckId: "tank-panels",
  zone: "wing",
  objective: "Open tank access, then fuels clears quantity.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "access", afscCode: CODE.crewF15, label: "SERVICE THE ACCESS", reply: "Crew chief opened the tank panel." },
    { id: "qty", afscCode: CODE.fuels, label: "TROUBLESHOOT QUANTITY", reply: "Fuels cleared the quantity." },
  ],
});

export const f15exEngineRough = maintenanceJob({
  id: "f15ex-engine-rough",
  airframeId: "f15ex",
  title: "ENGINE FELT ROUGH",
  symbol: "RED X",
  lines: ["LEFT ENGINE FELT ROUGH.", "BAY PANEL IS PROUD."],
  finding: "ENGINE BAY NEEDS ACCESS",
  findingDecoy: "CABIN TEMP STAYS HIGH",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "engine-bay", label: "CHECK THE ENGINE BAY" },
    { id: "cabin-temp", label: "CHECK CABIN TEMP" },
  ],
  correctCheckId: "engine-bay",
  zone: "engine",
  objective: "Open the bay, then propulsion clears the rough engine.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "access", afscCode: CODE.crewF15, label: "SERVICE THE ACCESS", reply: "Crew chief opened the engine bay." },
    { id: "engine", afscCode: CODE.propulsion, label: "TROUBLESHOOT THE ENGINE", reply: "Propulsion cleared the engine." },
  ],
});

export const f15exSeatCaution = maintenanceJob({
  id: "f15ex-seat-caution",
  airframeId: "f15ex",
  title: "SEAT CAUTION",
  symbol: "RED X",
  lines: ["SEAT CAUTION IS ON.", "RAIL INSPECTION IS OWED."],
  finding: "SEAT RAIL NEEDS INSPECTION",
  findingDecoy: "A TANK CAP IS LOOSE",
  pool: "hand",
  discoverySource: "GROUND FIND",
  checks: [
    { id: "seat-access", label: "CHECK COCKPIT ACCESS" },
    { id: "tank-cap", label: "CHECK A TANK CAP" },
  ],
  correctCheckId: "seat-access",
  zone: "cockpit",
  objective: "NDI inspects rails, then egress clears the caution. No seat steps shown.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "inspect", afscCode: CODE.ndi, label: "INSPECT THE RAILS", reply: "NDI finished the inspection." },
    { id: "seat", afscCode: CODE.egress, label: "TROUBLESHOOT THE CAUTION", reply: "Egress cleared the caution." },
  ],
});

export const f15exStoreStuck = maintenanceJob({
  id: "f15ex-store-stuck",
  airframeId: "f15ex",
  title: "TRAINING STORE STUCK",
  symbol: "RED X",
  // Stores hang on wing pylons on the public loadout charts; a name, no load steps.
  lines: ["TRAINING STORE WILL NOT MOVE.", "LEFT WING PYLON SHOWS LOADED."],
  finding: "STATION NEEDS A STAND",
  findingDecoy: "THE CABIN FAN IS DEAD",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "station-access", label: "CHECK STATION ACCESS" },
    { id: "cabin-fan", label: "CHECK THE CABIN FAN" },
  ],
  correctCheckId: "station-access",
  zone: "station",
  objective: "Armament clears the station, then hydraulics frees it.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "station", afscCode: CODE.armament, label: "CLEAR THE STATION", reply: "Armament cleared the station." },
    { id: "move", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE STATION", reply: "Hydraulics cleared the station." },
  ],
});

/*
 * Parts placed from public F-15 cutaways: the speed brake on the spine behind the
 * cockpit, the air refueling receptacle at the left wing root, the 20 mm gun at the right
 * wing root, and the conformal fuel tanks (CFTs) along the fuselage sides. Where things
 * are, and which team owns them; no procedures. Training fiction only.
 */
export const f15exSpeedBrake = maintenanceJob({
  id: "f15ex-speed-brake",
  airframeId: "f15ex",
  title: "SPEED BRAKE SLOW",
  symbol: "RED X",
  lines: ["SPEED BRAKE OPENED SLOWLY.", "PILOT FELT IT LAG ON LANDING."],
  finding: "THE SPEED BRAKE LAGS",
  findingDecoy: "THE NAV LIGHT IS OUT",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "brake-access", label: "CHECK SPEED BRAKE ACCESS" },
    { id: "nav-light", label: "CHECK THE NAV LIGHT" },
  ],
  correctCheckId: "brake-access",
  zone: "fuselage",
  objective: "A stand for the spine, crew chief access, then hydraulics clears the surface.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "access", afscCode: CODE.crewF15, label: "SERVICE THE ACCESS", reply: "Crew chief opened the way to the speed brake." },
    { id: "brake", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE SURFACE", reply: "Hydraulics cleared the speed brake." },
  ],
});

export const f15exRefuelDoor = maintenanceJob({
  id: "f15ex-refuel-door",
  airframeId: "f15ex",
  title: "REFUEL DOOR STUCK",
  symbol: "RED X",
  lines: ["AIR REFUELING RECEPTACLE DOOR", "WOULD NOT OPEN ON THE TANKER."],
  finding: "THE RECEPTACLE DOOR STAYS SHUT",
  findingDecoy: "THE SEAT LIGHT STAYS ON",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "door-access", label: "CHECK RECEPTACLE ACCESS" },
    { id: "seat-belt", label: "CHECK THE SEAT LIGHT" },
  ],
  correctCheckId: "door-access",
  zone: "wing",
  objective: "Crew chief access at the left wing root, then hydraulics clears the door.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "access", afscCode: CODE.crewF15, label: "SERVICE THE ACCESS", reply: "Crew chief opened the way to the receptacle." },
    { id: "door", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE DOOR", reply: "Hydraulics cleared the receptacle door." },
  ],
});

export const f15exGunDoor = maintenanceJob({
  id: "f15ex-gun-door",
  airframeId: "f15ex",
  title: "GUN BAY DOOR PROUD",
  symbol: "RED DIAGONAL",
  lines: ["GUN BAY DOOR DOES NOT SIT FLUSH.", "SEEN ON THE WALKAROUND."],
  finding: "THE GUN BAY DOOR SITS PROUD",
  findingDecoy: "THE FUEL PROBE IS STUCK",
  pool: "hand",
  discoverySource: "GROUND FIND",
  checks: [
    { id: "door-skin", label: "CHECK THE DOOR SKIN" },
    { id: "fuel-probe", label: "CHECK THE FUEL PROBE" },
  ],
  correctCheckId: "door-skin",
  zone: "wing",
  objective: "NDI inspects the door at the right wing root, then structures repairs the skin.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "inspect", afscCode: CODE.ndi, label: "INSPECT THE GUN BAY DOOR", reply: "NDI finished the inspection." },
    { id: "skin", afscCode: CODE.structures, label: "REPAIR THE DOOR SKIN", reply: "Structures cleared the door." },
  ],
});

export const f15exCftQty = maintenanceJob({
  id: "f15ex-cft-qty",
  airframeId: "f15ex",
  title: "CFT QUANTITY DISAGREES",
  symbol: "RED DASH",
  lines: ["CFT QUANTITY DOES NOT MATCH.", "THE OTHER TANKS READ RIGHT."],
  finding: "ONE CFT READS LOW",
  findingDecoy: "THE HUD STAYS BLANK",
  pool: "hand",
  discoverySource: "SCHEDULED MAINTENANCE",
  checks: [
    { id: "cft-access", label: "CHECK THE CFT ACCESS" },
    { id: "hud-glow", label: "CHECK THE HUD" },
  ],
  correctCheckId: "cft-access",
  zone: "fuselage",
  objective: "Crew chief access along the side, then fuels clears the quantity.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "access", afscCode: CODE.crewF15, label: "SERVICE THE ACCESS", reply: "Crew chief opened the CFT panel." },
    { id: "qty", afscCode: CODE.fuels, label: "TROUBLESHOOT QUANTITY", reply: "Fuels cleared the CFT quantity." },
  ],
});

/** The radar sits in the nose behind the radome on public F-15 cutaways. */
export const f15exRadar = maintenanceJob({
  id: "f15ex-radar",
  airframeId: "f15ex",
  title: "RADAR DROPPED OUT",
  symbol: "RED X",
  lines: ["RADAR DROPPED OUT IN FLIGHT.", "PILOT LOST TRACKS TWICE."],
  finding: "THE RADAR DROPS OUT",
  findingDecoy: "THE GEAR LIGHT STAYS ON",
  pool: "hand",
  discoverySource: "PILOT REPORTED",
  checks: [
    { id: "radar-check", label: "CHECK THE RADAR FAULT" },
    { id: "gear-light", label: "CHECK THE GEAR LIGHT" },
  ],
  correctCheckId: "radar-check",
  zone: "nose",
  objective: "AGE brings power, then avionics clears the radar. No bench steps are shown.",
  dispatch: true,
  equipment: "DASH-60 GENERATOR",
  tasks: [
    { id: "radar", afscCode: CODE.avionicsF15, label: "TROUBLESHOOT THE RADAR", reply: "Avionics cleared the radar for the next sortie." },
  ],
});

export const F15EX_SCENARIOS = [
  f15exGenerator,
  f15ex,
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
