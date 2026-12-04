import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { sfx } from "../../audio/sfx.ts";
import { blockInput, inputBlocked } from "../input-lock.ts";
import { reducedMotion } from "../preferences.ts";
import { addBanner, focusGame, PixelBlock } from "../pixel-text.ts";
import { fitArtwork, SCREEN_WORLD, TITLE_BASE_LABELS, TITLE_LOGO } from "../screen-layout.ts";
import { COLOR, VIEW } from "../theme.ts";
import { newTrainingSession } from "../training-flow.ts";

export class AttractScene extends Phaser.Scene {
  private prompt!: PixelBlock;
  private promptOn = true;

  constructor() {
    super("attract");
  }

  create(): void {
    focusGame(this);
    sfx.unlock();
    music.stop();
    music.prime();
    this.cameras.main.setBackgroundColor(0x002957);
    const map = this.add.image(VIEW.width / 2, VIEW.height / 2, "pacific").setOrigin(0.5, 0.5);
    map.setScale(fitArtwork(map.width, map.height, SCREEN_WORLD.width, SCREEN_WORLD.height));
    for (const base of TITLE_BASE_LABELS) {
      const width = base.name.length * 6;
      const plate = this.add.graphics().setDepth(6);
      plate.fillStyle(0x071018, 0.94);
      plate.fillRect(base.x - 3, base.y - 3, width + 6, 13);
      plate.lineStyle(1, COLOR.sodium, 1);
      plate.strokeRect(base.x - 3.5, base.y - 3.5, width + 6, 13);
      const name = new PixelBlock(this, base.x, base.y);
      name.setDepth(7);
      name.setBlock([base.name], 0xfff3c4);
    }
    const logo = this.add.image(TITLE_LOGO.x, TITLE_LOGO.y, "airpower-logo").setDepth(8);
    logo.setScale(fitArtwork(logo.width, logo.height, TITLE_LOGO.maxWidth, TITLE_LOGO.maxHeight));
    this.prompt = new PixelBlock(this, 0, 252);
    this.prompt.setDepth(8);
    this.prompt.centerHorizontally();
    this.prompt.setBlock(["PRESS ANY BUTTON TO START"], COLOR.green);
    const path = new PixelBlock(this, 0, 266);
    path.setDepth(8);
    path.centerHorizontally();
    path.setBlock(["BASE  THEN  F-15EX  THEN  TEASER  THEN  HANGAR"], COLOR.dim);
    addBanner(this).setY(282);
    // Reduced motion: the prompt stays lit instead of blinking.
    if (!reducedMotion()) this.time.addEvent({
      delay: 500,
      loop: true,
      callback: () => {
        this.promptOn = !this.promptOn;
        this.prompt.setVisible(this.promptOn);
      },
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || inputBlocked(this)) return;
      if (event.key === "Shift" || event.key === "Control" || event.key === "Alt" || event.key === "Meta") return;
      event.preventDefault();
      this.startGame();
    };
    window.addEventListener("keydown", onKey);
    this.events.once("shutdown", () => window.removeEventListener("keydown", onKey));
    this.input.on("pointerdown", () => this.startGame());
  }

  private startGame(): void {
    if (inputBlocked(this)) return;
    blockInput(this);
    sfx.start();
    music.play("loading");
    newTrainingSession(this.game.registry);
    this.scene.start("base");
  }
}
