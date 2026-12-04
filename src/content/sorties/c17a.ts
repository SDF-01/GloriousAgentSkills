import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const c17a = maintenanceJob({
  id: "c17a",
  airframeId: "c17a",
  title: "CARGO LIGHTS OUT",
  symbol: "RED DASH",
  lines: ["CARGO COMPARTMENT", "LIGHTS ARE OUT."],
  finding: "THE LIGHT CIRCUIT IS OPEN.",
  checks: [
    { id: "light-check", label: "CHECK THE LIGHT CIRCUIT" },
    { id: "gear-check", label: "CHECK THE GEAR" },
  ],
  correctCheckId: "light-check",
  zone: "fuselage",
  objective: "Electrical troubleshoots the cargo lights. No AGE.",
  dispatch: true,
  tasks: [
    { id: "lights", afscCode: CODE.electrical, label: "TROUBLESHOOT THE LIGHTS", reply: "Electrical cleared the lights." },
  ],
});
