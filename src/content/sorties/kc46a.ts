import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const kc46a = maintenanceJob({
  id: "kc46a",
  airframeId: "kc46a",
  title: "APU WILL NOT START",
  symbol: "RED X",
  lines: ["APU WILL NOT START", "ON THE GROUND."],
  finding: "THE APU BAY HAS NO POWER.",
  checks: [
    { id: "apu-check", label: "CHECK APU POWER" },
    { id: "coat-check", label: "CHECK THE COATING" },
  ],
  correctCheckId: "apu-check",
  zone: "engine",
  objective: "AGE brings a power unit, then propulsion troubleshoots the APU.",
  dispatch: true,
  equipment: "POWER UNIT",
  tasks: [
    { id: "apu", afscCode: CODE.propulsion, label: "TROUBLESHOOT THE APU", reply: "Propulsion cleared the APU." },
  ],
});
