import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const uh60 = maintenanceJob({
  id: "uh60",
  airframeId: "uh60",
  title: "CABIN STAYS HOT",
  symbol: "RED X",
  lines: ["THE CABIN STAYS HOT.", "A PANEL OVER THE BAY IS PROUD."],
  finding: "THE COOLING BAY NEEDS A STAND.",
  checks: [
    { id: "cool-bay", label: "CHECK THE COOLING BAY" },
    { id: "rotor-oil", label: "CHECK ROTOR OIL" },
  ],
  correctCheckId: "cool-bay",
  zone: "fuselage",
  objective: "Crew chief opens access, then electrical clears cabin heat.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "access", afscCode: CODE.crewH60, label: "SERVICE THE ACCESS", reply: "The crew chief opened the bay." },
    { id: "cool", afscCode: CODE.electrical, label: "TROUBLESHOOT COOLING", reply: "Electrical cleared the cabin heat." },
  ],
});
