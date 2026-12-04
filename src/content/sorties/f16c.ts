import { CODE } from "../afsc.ts";
import { maintenanceJob } from "./build.ts";

export const f16c = maintenanceJob({
  id: "f16c",
  airframeId: "f16c",
  tutorial: true,
  title: "HUD WENT DARK",
  symbol: "RED X",
  lines: ["HUD WENT DARK ON FINAL.", "NO OTHER CAUTION LIGHTS."],
  finding: "THE HUD ITSELF IS DARK.",
  checks: [
    { id: "hud-check", label: "CHECK THE HUD" },
    { id: "gear-check", label: "CHECK THE GEAR" },
  ],
  correctCheckId: "hud-check",
  zone: "cockpit",
  objective: "Log it, isolate the HUD, then fighter avionics clears it.",
  dispatch: true,
  tasks: [
    {
      id: "screen",
      afscCode: CODE.avionicsF16,
      label: "TROUBLESHOOT THE HUD",
      reply: "Avionics cleared the HUD.",
    },
  ],
});
