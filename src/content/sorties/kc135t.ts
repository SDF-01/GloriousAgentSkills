import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const kc135t = maintenanceJob({
  id: "kc135t",
  airframeId: "kc135t",
  title: "QUANTITY DISAGREES",
  symbol: "RED DASH",
  lines: ["TANK QUANTITY DISAGREES.", "INDICATORS ALREADY MATCH."],
  finding: "THE INDICATORS ALREADY MATCH.",
  checks: [
    { id: "qty-check", label: "CHECK THE QUANTITY" },
    { id: "door-check", label: "CHECK A DOOR" },
  ],
  correctCheckId: "qty-check",
  zone: "wing",
  objective: "Fuels troubleshoots quantity. No AGE.",
  dispatch: true,
  tasks: [
    { id: "qty", afscCode: CODE.fuels, label: "TROUBLESHOOT QUANTITY", reply: "Fuels cleared the quantity." },
  ],
});
