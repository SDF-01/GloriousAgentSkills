import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

/** F-22 vertical-slice beat 1: radar return (Overview tutorial fiction). */
export const f22a = maintenanceJob({
  id: "f22a",
  airframeId: "f22a",
  title: "RADAR INTERMITTENT",
  symbol: "RED DASH",
  lines: ["RADAR DROPPED IN FLIGHT.", "AVIONICS SUPPORT IS NEEDED."],
  finding: "RADAR FAILS INTERMITTENTLY.",
  checks: [
    { id: "radar-check", label: "CHECK THE RADAR FAULT" },
    { id: "engine-check", label: "CHECK THE ENGINE" },
  ],
  correctCheckId: "radar-check",
  zone: "nose",
  objective: "Radio the Expediter, bring AGE power, clear the radar writeup with Avionics, then earn Pro Super exceptional release. Training fiction only.",
  dispatch: true,
  equipment: "DASH-60 GENERATOR",
  tasks: [
    {
      id: "avionics",
      afscCode: CODE.avionicsF22,
      label: "TROUBLESHOOT THE DISPLAY",
      reply: "Avionics restored radar cues for the next sortie. No live bench procedure is shown.",
    },
    {
      id: "supply",
      afscCode: CODE.backshop,
      label: "TEST THE BOX",
      reply: "Supply accounted for the replacement unit in training fiction.",
    },
  ],
});

/** F-22 vertical-slice beat 2: tire after first flight return. */
export const f22aTire = maintenanceJob({
  id: "f22a-tire",
  airframeId: "f22a",
  title: "TIRE PRESSURE LOW",
  symbol: "RED DASH",
  lines: ["NOSE TIRE READS LOW.", "SERVICING IS OWED."],
  finding: "THE TIRE NEEDS SERVICE.",
  checks: [
    { id: "tire-check", label: "CHECK THE TIRE PRESSURE" },
    { id: "radar-check", label: "CHECK THE RADAR FAULT" },
  ],
  correctCheckId: "tire-check",
  zone: "gear",
  objective: "With less hand-holding, service the tire, finish crew access, complete Weapons post-load review when loaded, then request exceptional release.",
  dispatch: true,
  equipment: "NITROGEN CART",
  tasks: [
    {
      id: "tire",
      afscCode: CODE.crewF22,
      label: "SERVICE THE TIRE",
      reply: "Crew chief corrected tire pressure. No live fill procedure is shown.",
    },
    {
      id: "inspect",
      afscCode: CODE.crewF22,
      label: "ACCESS THE GEAR AREA",
      reply: "Crew chief finished the visual gear look.",
    },
    {
      id: "weapons",
      afscCode: CODE.armament,
      label: "CLEAR THE STATION",
      reply: "Weapons NCO completed the visual post-load review fiction.",
    },
  ],
});

/** Occasional Pro Super minor finding path (canopy clean before ER). */
export const f22aCanopy = maintenanceJob({
  id: "f22a-canopy",
  airframeId: "f22a",
  title: "DIRTY CANOPY",
  symbol: "RED DIAGONAL",
  lines: ["PRO SUPER FOUND FILM", "ON THE CANOPY."],
  finding: "THE CANOPY NEEDS CLEANING.",
  checks: [
    { id: "canopy-check", label: "CHECK THE CANOPY" },
    { id: "tire-check", label: "CHECK THE TIRE PRESSURE" },
  ],
  correctCheckId: "canopy-check",
  zone: "cockpit",
  objective: "Clear the minor Pro Super walkaround finding, then request exceptional release again.",
  dispatch: true,
  tasks: [
    {
      id: "clean",
      afscCode: CODE.crewF22,
      label: "SERVICE THE CANOPY",
      reply: "Crew chief cleaned the canopy film. Training fiction only.",
    },
  ],
});
