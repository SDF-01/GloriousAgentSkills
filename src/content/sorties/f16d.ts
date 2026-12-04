import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const f16d = maintenanceJob({
  id: "f16d",
  airframeId: "f16d",
  title: "SEAT CAUTION",
  symbol: "RED X",
  lines: ["REAR COCKPIT SEAT CAUTION.", "NOBODY HAS SAT IN THE SEAT."],
  finding: "RAILS STILL NEED INSPECTION.",
  checks: [
    { id: "rail-check", label: "CHECK THE RAIL INSPECTION" },
    { id: "fuel-check", label: "CHECK FUEL QUANTITY" },
  ],
  correctCheckId: "rail-check",
  zone: "cockpit",
  objective: "NDI inspects, then egress clears the caution. No seat steps.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "inspect", afscCode: CODE.ndi, label: "INSPECT THE RAILS", reply: "NDI finished the inspection." },
    { id: "seat", afscCode: CODE.egress, label: "TROUBLESHOOT THE CAUTION", reply: "Egress cleared the caution." },
  ],
});
