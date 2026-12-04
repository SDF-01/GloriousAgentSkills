import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const f15d = maintenanceJob({
  id: "f15d",
  airframeId: "f15d",
  title: "DISPLAY AND SEAT",
  symbol: "RED X",
  lines: ["FRONT DISPLAY IS DEAD.", "SEAT CAUTION IS ALSO UP."],
  finding: "BOTH ITEMS ARE STILL OPEN.",
  checks: [
    { id: "both-check", label: "CHECK DISPLAY AND SEAT" },
    { id: "ramp-check", label: "CHECK A RAMP" },
  ],
  correctCheckId: "both-check",
  zone: "cockpit",
  objective: "Avionics and egress can work after the stand is in place.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  parallel: true,
  tasks: [
    { id: "screen", afscCode: CODE.avionicsF15, label: "TROUBLESHOOT THE DISPLAY", reply: "Avionics cleared the display." },
    { id: "seat", afscCode: CODE.egress, label: "TROUBLESHOOT THE CAUTION", reply: "Egress cleared the caution." },
  ],
});
