import Phaser from "phaser";
import { missionConnectMode } from "../../content/hangar-env.ts";
import { CabinetControls, cabinetBackground, cabinetHeading } from "../cabinet-ui.ts";
import { bindKeys } from "../keys.ts";
import { addBanner, addScanlines, focusGame, PixelBlock } from "../pixel-text.ts";
import { getRunResult } from "../session.ts";
import { COLOR } from "../theme.ts";

const PATH_FOOTER = "After connect: return to recap, then more hangar jobs.";

const COPY: Record<string, string[]> = {
  boom: [
    "OPTIONAL MISSION CONNECT",
    "KC-135 boom fiction only.",
    "No live refueling steps.",
    "Maintenance score does not change.",
    PATH_FOOTER,
  ],
  airdrop: [
    "OPTIONAL MISSION CONNECT",
    "Cargo airdrop fiction only.",
    "No live drop procedures.",
    "Maintenance score does not change.",
    PATH_FOOTER,
  ],
  transit: [
    "OPTIONAL MISSION CONNECT",
    "Helicopter transit fiction only.",
    "No live hoist procedures.",
    "Maintenance score does not change.",
    PATH_FOOTER,
  ],
};

export class MissionConnectScene extends Phaser.Scene {
  constructor() {
    super("mission-connect");
  }

  create(): void {
    focusGame(this);
    const result = getRunResult(this.game.registry);
    if (!result) {
      this.scene.start("attract");
      return;
    }
    const mode = missionConnectMode(result.airframeId);
    cabinetBackground(this, result.airframeId);
    cabinetHeading(this, "MISSION CONNECT");
    const lines = COPY[mode ?? ""] ?? [
      "OPTIONAL MISSION CONNECT",
      "Training fiction only.",
      "Maintenance score does not change.",
      PATH_FOOTER,
    ];
    new PixelBlock(this, 24, 48).setBlock(lines, COLOR.text);
    const controls = new CabinetControls(this);
    controls.set([
      {
        label: "1 RETURN TO RECAP",
        x: 16,
        y: 200,
        width: 448,
        height: 28,
        action: () => this.scene.start("debrief"),
      },
    ]);
    bindKeys(this, (event) => controls.handleKey(event));
    addBanner(this);
    addScanlines(this);
  }
}
