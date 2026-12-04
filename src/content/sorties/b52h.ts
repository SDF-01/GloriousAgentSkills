import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const b52h = maintenanceJob({
  id: "b52h",
  airframeId: "b52h",
  tutorial: true,
  title: "ENGINE WILL NOT MOTOR",
  symbol: "RED X",
  lines: ["NUMBER FOUR ENGINE", "WILL NOT MOTOR."],
  finding: "THE BAY HAS NO AIR.",
  checks: [
    { id: "air-check", label: "CHECK AIR AT THE BAY" },
    { id: "light-check", label: "CHECK A CABIN LIGHT" },
  ],
  correctCheckId: "air-check",
  zone: "engine",
  objective: "AGE brings an air cart, then propulsion troubleshoots the engine.",
  dispatch: true,
  equipment: "AIR CART",
  tasks: [
    { id: "engine", afscCode: CODE.propulsion, label: "TROUBLESHOOT THE ENGINE", reply: "Propulsion cleared the engine." },
  ],
});
