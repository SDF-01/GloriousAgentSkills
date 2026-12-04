import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const b2a = maintenanceJob({
  id: "b2a",
  airframeId: "b2a",
  title: "COATING DISCREPANCY",
  symbol: "RED DASH",
  lines: ["COATING DISCREPANCY.", "INSPECTION STILL OWED."],
  finding: "THE AREA NEEDS A STAND.",
  checks: [
    { id: "coat-check", label: "CHECK THE COATING AREA" },
    { id: "apu-check", label: "CHECK THE APU" },
  ],
  correctCheckId: "coat-check",
  zone: "wing",
  objective: "NDI inspects, then structures repairs the coating.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "inspect", afscCode: CODE.ndi, label: "INSPECT THE COATING", reply: "NDI finished the inspection." },
    { id: "coat", afscCode: CODE.structures, label: "REPAIR THE COATING", reply: "Structures cleared the coating." },
  ],
});
