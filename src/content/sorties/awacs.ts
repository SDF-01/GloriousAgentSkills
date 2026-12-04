import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const awacs = maintenanceJob({
  id: "awacs",
  airframeId: "awacs",
  title: "CONSOLE STAYS DARK",
  symbol: "RED X",
  lines: ["A MISSION CONSOLE STAYS DARK.", "THE RACK BEHIND IT IS QUIET."],
  finding: "THE RACK HAS NO POWER.",
  checks: [
    { id: "rack-check", label: "CHECK RACK POWER" },
    { id: "gear-check", label: "CHECK THE GEAR" },
  ],
  correctCheckId: "rack-check",
  zone: "bay",
  objective: "AGE brings power, electrical restores it, then heavy avionics.",
  dispatch: true,
  equipment: "DASH-60 GENERATOR",
  tasks: [
    { id: "power", afscCode: CODE.electrical, label: "RESTORE RACK POWER", reply: "Power is back at the rack." },
    { id: "screen", afscCode: CODE.heavyAvionics, label: "TROUBLESHOOT THE DISPLAY", reply: "Avionics cleared the display." },
  ],
});
