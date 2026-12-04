import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const a10c = maintenanceJob({
  id: "a10c",
  airframeId: "a10c",
  title: "TRAINING STORE STUCK",
  symbol: "RED X",
  lines: ["TRAINING STORE STILL ON.", "THE STATION WILL NOT MOVE."],
  finding: "THE STATION NEEDS A STAND.",
  checks: [
    { id: "station-check", label: "CHECK THE STATION" },
    { id: "cabin-check", label: "CHECK THE CABIN" },
  ],
  correctCheckId: "station-check",
  zone: "station",
  objective: "Armament clears the store, then hydraulics moves the station.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "store", afscCode: CODE.armament, label: "CLEAR THE STATION", reply: "Armament cleared the station." },
    { id: "move", afscCode: CODE.hydraulics, label: "TROUBLESHOOT THE STATION", reply: "Hydraulics cleared the station." },
  ],
});
