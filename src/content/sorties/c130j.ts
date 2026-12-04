import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const c130j = maintenanceJob({
  id: "c130j",
  airframeId: "c130j",
  title: "PROP VIBRATED",
  symbol: "RED X",
  lines: ["NUMBER TWO PROP VIBRATED.", "THE ENGINE PANEL IS CLOSED."],
  finding: "THE ENGINE BAY NEEDS A STAND.",
  checks: [
    { id: "prop-check", label: "CHECK THE ENGINE BAY" },
    { id: "ramp-check", label: "CHECK THE RAMP" },
  ],
  correctCheckId: "prop-check",
  zone: "engine",
  objective: "Crew chief opens the bay, then propulsion troubleshoots the engine.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "skin", afscCode: CODE.crewC130, label: "SERVICE THE ACCESS", reply: "The crew chief opened the bay." },
    { id: "engine", afscCode: CODE.propulsion, label: "TROUBLESHOOT THE ENGINE", reply: "Propulsion cleared the engine." },
  ],
});
