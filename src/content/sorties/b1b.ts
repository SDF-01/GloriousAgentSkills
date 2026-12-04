import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const b1b = maintenanceJob({
  id: "b1b",
  airframeId: "b1b",
  title: "BAY DOOR INDICATION",
  symbol: "RED X",
  lines: ["BAY DOOR INDICATION", "ON A TRAINING JET."],
  finding: "THE DOOR BAY NEEDS A STAND.",
  checks: [
    { id: "door-check", label: "CHECK THE DOOR BAY" },
    { id: "screen-check", label: "CHECK A DISPLAY" },
  ],
  correctCheckId: "door-check",
  zone: "bay",
  objective: "Hydraulics troubleshoots the bay door after the stand arrives.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "door", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE DOOR", reply: "Hydraulics cleared the door." },
  ],
});
