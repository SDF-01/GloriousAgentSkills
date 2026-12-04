/**
 * DEV ONLY. TEST LAUNCHER: one tap to any part of the game, so a tester never has to
 * replay the opening. Opened by ?test (or the TEST MENU chip); ?jump=<id> skips it.
 * Loaded only from BootScene behind import.meta.env.DEV, so it is not in production.
 */
import Phaser from "phaser";
import { CabinetControls } from "../cabinet-ui.ts";
import { bindKeys } from "../keys.ts";
import { focusGame, PixelBlock } from "../pixel-text.ts";
import { SCREEN_WORLD } from "../screen-layout.ts";
import { COLOR } from "../theme.ts";
import { TASKS } from "../tasks/task-progress.ts";
import {
  GROUP_HEADER_Y,
  LAUNCHER_LINES_Y,
  LAUNCHER_TITLE_Y,
  TASK_HEADER_Y,
  TOP_GROUPS,
  groupHeaderX,
  launcherButtons,
  taskRowLabel,
} from "./launcher-layout.ts";
import { LAUNCHER_SCENE, jumpUrl, type Jump } from "./test-jumps.ts";

export type LauncherData = { note?: string; run(jump: Jump): void };

export class TestLauncherScene extends Phaser.Scene {
  private url!: PixelBlock;

  constructor() { super(LAUNCHER_SCENE); }

  create(data: LauncherData): void {
    focusGame(this);
    this.add.rectangle(240, 135, SCREEN_WORLD.width, SCREEN_WORLD.height, COLOR.bg).setDepth(0);
    const text = (x: number, y: number, line: string, color: number, center = false) => {
      const block = new PixelBlock(this, x, y).setDepth(5);
      if (center) block.centerHorizontally();
      block.setBlock([line], color);
      return block;
    };
    text(0, LAUNCHER_TITLE_Y, "TEST LAUNCHER (DEV BUILD ONLY)", COLOR.sodium, true);
    TOP_GROUPS.forEach((group, index) => text(groupHeaderX(index), GROUP_HEADER_Y, group, COLOR.dim));
    text(groupHeaderX(0), TASK_HEADER_Y, "TASK BOARD (TEST BADGES ONLY)", COLOR.dim);
    TASKS.forEach((_, index) => {
      const label = taskRowLabel(index);
      text(label.x, label.y, label.text, COLOR.text);
    });
    const buttons = launcherButtons();
    this.url = text(8, LAUNCHER_LINES_Y[0], "", COLOR.green);
    text(8, LAUNCHER_LINES_Y[1], "TEST MENU (TOP RIGHT) COMES BACK HERE. MUSIC IS OFF.", COLOR.dim);
    text(8, LAUNCHER_LINES_Y[2], data?.note ?? "EVERY ?jump= LINK IS LISTED IN DOCS/OPERATIONS.MD.", data?.note ? COLOR.sodium : COLOR.dim);
    const controls = new CabinetControls(this, 10, (index) => this.showUrl(buttons[index]?.jump));
    controls.set(buttons.map(({ jump, box }) => ({ ...box, label: jump.label, action: () => data.run(jump) })));
    this.showUrl(buttons[0]?.jump);
    bindKeys(this, (event) => controls.handleKey(event));
  }

  /** The bookmarkable link for the focused button. */
  private showUrl(jump: Jump | undefined): void {
    if (jump) this.url.setBlock([`BOOKMARK: ${jumpUrl(jump.id, window.location.origin)}`], COLOR.green);
  }
}
