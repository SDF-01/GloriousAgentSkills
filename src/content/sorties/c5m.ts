import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const c5m = maintenanceJob({
  id: "c5m",
  airframeId: "c5m",
  title: "NOSE GEAR LEAK",
  symbol: "RED X",
  lines: ["NOSE GEAR IS LEAKING", "AFTER LANDING."],
  finding: "THE NOSE GEAR NEEDS A STAND.",
  checks: [
    { id: "nose-check", label: "CHECK THE NOSE GEAR" },
    { id: "light-check", label: "CHECK A CABIN LIGHT" },
  ],
  correctCheckId: "nose-check",
  zone: "gear",
  objective: "NDI and hydraulics can work after AGE brings a stand.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  parallel: true,
  tasks: [
    { id: "inspect", afscCode: CODE.ndi, label: "INSPECT THE NOSE GEAR", reply: "NDI finished the inspection." },
    { id: "leak", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE LEAK", reply: "Hydraulics cleared the leak." },
  ],
});
