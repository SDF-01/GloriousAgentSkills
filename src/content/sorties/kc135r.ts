import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const kc135r = maintenanceJob({
  id: "kc135r",
  airframeId: "kc135r",
  tutorial: true,
  title: "CABIN WILL NOT HOLD",
  symbol: "RED X",
  lines: ["CABIN WILL NOT HOLD", "PRESSURE IN CRUISE."],
  finding: "THE PRESSURE SYSTEM IS OPEN.",
  checks: [
    { id: "press-check", label: "CHECK CABIN PRESSURE" },
    { id: "gear-check", label: "CHECK THE GEAR" },
  ],
  correctCheckId: "press-check",
  zone: "fuselage",
  objective: "Electrical and environmental troubleshoots cabin pressure.",
  dispatch: true,
  tasks: [
    { id: "press", afscCode: CODE.electrical, label: "TROUBLESHOOT PRESSURE", reply: "Electrical cleared the pressure." },
  ],
});
