import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { sfx } from "../../audio/sfx.ts";
import { BASES } from "../../content/bases.ts";
import { bindKeys, directionOf, isBack, isConfirm } from "../keys.ts";
import { addBackButton, addBanner, addScanlines, focusGame, PixelBlock } from "../pixel-text.ts";
import { blockInput, inputBlocked } from "../input-lock.ts";
import { reducedMotion } from "../preferences.ts";
import { chooseTrainingBase } from "../training-flow.ts";
import { getBase } from "../session.ts";
import { COLOR, VIEW } from "../theme.ts";

const BOX_W = 200;
const BOX_H = 188;
const GAP = 24;

export class BaseScene extends Phaser.Scene {
  private index = 0;
  private plates: Phaser.GameObjects.Image[] = [];
  private cursor!: Phaser.GameObjects.Graphics;
  private lampOn = true;

  constructor() {
    super("base");
  }

  preload(): void {
    if (!this.textures.exists("base-kadena")) this.load.image("base-kadena", "menu/kadena.png");
    if (!this.textures.exists("base-jber")) this.load.image("base-jber", "menu/jber.png");
  }

  create(): void {
    this.plates = [];
    this.index = Math.max(0, BASES.findIndex((base) => base.id === getBase(this.game.registry)));
    this.lampOn = true;
    focusGame(this);
    music.play("loading");
    this.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, COLOR.bg);
    const title = new PixelBlock(this, 0, 6);
    title.centerHorizontally();
    title.setBlock(["STEP 1 / SELECT A BASE"], COLOR.sodium);
    const subtitle = new PixelBlock(this, 0, 18);
    subtitle.centerHorizontally();
    subtitle.setBlock(["NEXT: PICK YOUR AIRCRAFT"], COLOR.dim);
    addBackButton(this, 6, () => this.goBack());
    BASES.forEach((base, index) => {
      const { x, y } = cardOrigin(index);
      const plate = this.add.image(x, y, base.texture).setOrigin(0, 0);
      plate.setDisplaySize(BOX_W, BOX_H);
      this.plates.push(plate);
      this.add.rectangle(x + 4, y + 4, 12, 11, COLOR.bg).setOrigin(0, 0).setDepth(4);
      const key = new PixelBlock(this, x + 6, y + 6);
      key.setDepth(5);
      key.setBlock([String(index + 1)], COLOR.sodium);
      const zone = this.add.zone(x, y, BOX_W, BOX_H).setOrigin(0, 0).setInteractive();
      zone.on("pointerdown", () => {
        this.index = index;
        this.paint();
        this.choose();
      });
    });
    this.cursor = this.add.graphics().setDepth(20);
    this.paint();
    addBanner(this);
    addScanlines(this);
    // Reduced motion: the selection lamp stays lit instead of blinking.
    if (!reducedMotion()) this.time.addEvent({
      delay: 380,
      loop: true,
      callback: () => {
        this.lampOn = !this.lampOn;
        this.paint();
      },
    });
    bindKeys(this, (event) => this.onKey(event));
  }

  private paint(): void {
    this.cursor.clear();
    if (!this.lampOn) return;
    const { x, y } = cardOrigin(this.index);
    bracket(this.cursor, x - 3, y - 3, 1, 1);
    bracket(this.cursor, x + BOX_W + 2, y - 3, -1, 1);
    bracket(this.cursor, x - 3, y + BOX_H + 2, 1, -1);
    bracket(this.cursor, x + BOX_W + 2, y + BOX_H + 2, -1, -1);
  }

  private onKey(event: KeyboardEvent): void {
    if (event.repeat || inputBlocked(this)) return;
    if (isBack(event)) {
      this.goBack();
      return;
    }
    const slot = slotOf(event);
    if (slot !== null) {
      this.index = slot;
      this.paint();
      this.choose();
      return;
    }
    const direction = directionOf(event);
    if (direction === "right" || direction === "down") this.move(1);
    if (direction === "left" || direction === "up") this.move(-1);
    if (isConfirm(event)) this.choose();
  }

  private goBack(): void {
    if (inputBlocked(this)) return;
    blockInput(this);
    this.scene.start("attract");
  }

  private move(delta: number): void {
    this.index = (this.index + delta + BASES.length) % BASES.length;
    this.paint();
    sfx.move();
  }

  private choose(): void {
    if (inputBlocked(this)) return;
    const choice = BASES[this.index];
    if (!choice) return;
    blockInput(this);
    sfx.confirm();
    chooseTrainingBase(this.game.registry, choice.id);
    this.scene.start("airframe");
  }
}

function cardOrigin(index: number): { x: number; y: number } {
  const gridW = BOX_W * 2 + GAP;
  const x0 = Math.round((VIEW.width - gridW) / 2);
  return { x: x0 + index * (BOX_W + GAP), y: 32 };
}

function slotOf(event: KeyboardEvent): number | null {
  switch (event.key) {
    case "1":
      return 0;
    case "2":
      return 1;
    default:
      return null;
  }
}

function bracket(card: Phaser.GameObjects.Graphics, x: number, y: number, dx: number, dy: number): void {
  card.fillStyle(COLOR.sodium, 1);
  card.fillRect(dx > 0 ? x : x - 8, y, 9, 1);
  card.fillRect(x, dy > 0 ? y : y - 8, 1, 9);
}
