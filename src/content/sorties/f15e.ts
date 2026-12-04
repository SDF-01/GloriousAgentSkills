import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const f15e = maintenanceJob({
  id: "f15e",
  airframeId: "f15e",
  title: "TRAINING SHAPE MISSING",
  symbol: "RED DASH",
  lines: ["A TRAINING SHAPE NEVER ARRIVED.", "A STATION LIGHT IS STILL ON."],
  finding: "THE SHAPE IS NOT ON THE JET.",
  checks: [
    { id: "record-check", label: "CHECK THE SHAPE RECORD" },
    { id: "engine-check", label: "CHECK THE ENGINE" },
  ],
  correctCheckId: "record-check",
  zone: "station",
  objective: "Munitions accounts for it, then armament. No AGE.",
  dispatch: false,
  tasks: [
    { id: "account", afscCode: CODE.munitions, label: "ACCOUNT FOR THE SHAPE", reply: "Munitions accounted for the shape." },
    { id: "light", afscCode: CODE.armament, label: "TROUBLESHOOT THE LIGHT", reply: "Armament cleared the light." },
  ],
});
