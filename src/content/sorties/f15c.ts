import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const f15c = maintenanceJob({
  id: "f15c",
  airframeId: "f15c",
  title: "ENGINE FELT ROUGH",
  symbol: "RED X",
  lines: ["RIGHT ENGINE FELT ROUGH.", "THE ENGINE PANEL IS CLOSED."],
  finding: "THE ENGINE BAY NEEDS A STAND.",
  checks: [
    { id: "bay-check", label: "CHECK THE ENGINE BAY" },
    { id: "hud-check", label: "CHECK THE HUD" },
  ],
  correctCheckId: "bay-check",
  zone: "engine",
  objective: "Crew chief opens the bay, then propulsion troubleshoots the engine.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "skin", afscCode: CODE.crewF15, label: "SERVICE THE ACCESS", reply: "The crew chief opened the bay." },
    { id: "engine", afscCode: CODE.propulsion, label: "TROUBLESHOOT THE ENGINE", reply: "Propulsion cleared the engine." },
  ],
});
