import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const f35a = maintenanceJob({
  id: "f35a",
  airframeId: "f35a",
  title: "BOX HAS TO LEAVE",
  symbol: "RED X",
  lines: ["A BOX HAS TO COME", "OFF THE JET."],
  finding: "THE BAY NEEDS A STAND.",
  checks: [
    { id: "bay-check", label: "CHECK THE BOX BAY" },
    { id: "fuel-check", label: "CHECK FUEL QUANTITY" },
  ],
  correctCheckId: "bay-check",
  zone: "bay",
  objective: "Backshop tests the box, then advanced avionics.",
  dispatch: true,
  equipment: "MAINTENANCE STAND",
  tasks: [
    { id: "bench", afscCode: CODE.backshop, label: "TEST THE BOX", reply: "The box is back from the backshop." },
    { id: "screen", afscCode: CODE.avionicsF35, label: "TROUBLESHOOT THE DISPLAY", reply: "Avionics cleared the display." },
  ],
});
