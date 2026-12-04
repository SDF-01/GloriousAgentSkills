import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const c130h = maintenanceJob({
  id: "c130h",
  airframeId: "c130h",
  tutorial: true,
  title: "RAMP WILL NOT LOCK",
  symbol: "RED X",
  lines: ["RAMP DOES NOT SHOW", "LOCKED."],
  finding: "THE RAMP NEEDS A STAND.",
  checks: [
    { id: "ramp-check", label: "CHECK THE RAMP" },
    { id: "hud-check", label: "CHECK A DISPLAY" },
  ],
  correctCheckId: "ramp-check",
  zone: "tail",
  objective: "AGE brings a stand, then hydraulics troubleshoots the ramp.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "ramp", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE RAMP", reply: "Hydraulics cleared the ramp." },
  ],
});
