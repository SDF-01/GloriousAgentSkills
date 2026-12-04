import Phaser from "phaser";
import { sfx } from "../audio/sfx.ts";
import { wrapText } from "./font.ts";
import { textPages } from "./cabinet-layout.ts";
import { inputBlocked } from "./input-lock.ts";
import { directionOf, isBack, isConfirm } from "./keys.ts";
import { GLASS, glassPanel, icon } from "./hud-kit.ts";
import { PixelBlock } from "./pixel-text.ts";
import { COLOR, VIEW } from "./theme.ts";
import { SCREEN_WORLD } from "./screen-layout.ts";

export type CabinetButton = {
  label: string;
  detail?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  icon?: string;
  /** Hitbox only: no painted chrome (for overlay HUDs). */
  ghost?: boolean;
  illustrated?: { artwork: string; button: string; recommended?: boolean };
  action: () => void;
};

export class CabinetControls {
  private objects: Phaser.GameObjects.GameObject[] = [];
  private frames: Phaser.GameObjects.Graphics[] = [];
  private cardSkins: {
    frame: Phaser.GameObjects.NineSlice;
    button: Phaser.GameObjects.NineSlice;
    keycap: Phaser.GameObjects.Image;
    label: PixelBlock;
    text: string;
  }[] = [];
  private buttons: CabinetButton[] = [];
  private cursor = 0;
  private scene: Phaser.Scene;
  private depth: number;
  private onFocus?: (index: number) => void;
  private shutdown = () => this.destroy();

  constructor(scene: Phaser.Scene, depth = 10, onFocus?: (index: number) => void) {
    this.scene = scene;
    this.depth = depth;
    this.onFocus = onFocus;
    scene.events.once("shutdown", this.shutdown);
  }

  set(buttons: CabinetButton[], initialFocus = 0): void {
    this.clear();
    this.buttons = buttons;
    this.cursor = initialFocus;
    buttons.forEach((button, index) => {
      if (button.illustrated) {
        this.drawIllustratedCard(button, index);
        return;
      }
      if (button.ghost) {
        const zone = this.scene.add.zone(button.x, button.y, button.width, button.height)
          .setOrigin(0).setDepth(this.depth + 2).setInteractive({ useHandCursor: true });
        zone.on("pointerover", () => this.select(index));
        zone.on("pointerdown", () => {
          if (inputBlocked(this.scene)) return;
          this.select(index);
          this.activate();
        });
        this.objects.push(zone);
        return;
      }
      const frame = this.scene.add.graphics().setDepth(this.depth);
      const inset = button.icon ? 24 : 5;
      if (button.icon) {
        const icon = this.scene.add.image(button.x + 11, button.y + button.height - 3, button.icon, 0)
          .setOrigin(.5, 1).setDepth(this.depth + 1);
        icon.setScale((button.height - 7) / icon.height);
        this.objects.push(icon);
      }
      const text = new PixelBlock(this.scene, button.x + inset, button.y + Math.max(4, Math.floor((button.height - 9) / 2))).setDepth(this.depth + 1).setBold();
      const lines = [
        ...wrapText(button.label, Math.floor((button.width - inset - 5) / 6)),
        ...(button.detail ? wrapText(button.detail, Math.floor((button.width - inset - 5) / 6)) : []),
      ];
      if (lines.length * 9 > button.height - 6) {
        throw new Error(`Cabinet button is too small: ${button.label}`);
      }
      text.setBlock(lines, COLOR.text);
      const zone = this.scene.add.zone(button.x, button.y, button.width, button.height)
        .setOrigin(0).setDepth(this.depth + 2).setInteractive({ useHandCursor: true });
      zone.on("pointerover", () => this.select(index));
      zone.on("pointerdown", () => {
        if (inputBlocked(this.scene)) return;
        this.select(index);
        this.activate();
      });
      this.frames.push(frame);
      this.objects.push(frame, text, zone);
    });
    this.paint();
  }

  handleKey(event: KeyboardEvent): void {
    if (event.repeat || inputBlocked(this.scene) || this.buttons.length === 0) return;
    const direction = directionOf(event);
    if (direction || event.key === "Tab") {
      const delta = direction === "left" || direction === "up" || event.shiftKey ? -1 : 1;
      this.select((this.cursor + delta + this.buttons.length) % this.buttons.length);
      sfx.move();
    } else if (/^[1-9]$/.test(event.key) && Number(event.key) <= this.buttons.length) {
      this.select(Number(event.key) - 1);
      this.activate();
    } else if (isConfirm(event)) {
      this.activate();
    }
  }

  destroy(): void {
    this.scene.events.off("shutdown", this.shutdown);
    this.clear();
  }

  blur(): void {
    this.cursor = -1;
    this.paint();
  }

  private clear(): void {
    for (const object of this.objects) object.destroy();
    this.objects = [];
    this.frames = [];
    this.cardSkins = [];
    this.buttons = [];
  }

  private select(index: number): void {
    this.cursor = index;
    this.paint();
    this.onFocus?.(index);
  }

  private activate(): void {
    this.buttons[this.cursor]?.action();
  }

  private paint(): void {
    this.cardSkins.forEach((skin, index) => {
      const state = index === this.cursor ? "selected" : "idle";
      skin.frame.setTexture(`welcome-card-${state}`);
      skin.button.setTexture(`welcome-button-${state}`);
      skin.keycap.setTexture(`welcome-keycap-${state}`);
      skin.label.setBlock([skin.text], index === this.cursor ? COLOR.bg : COLOR.text, "center");
    });
    this.frames.forEach((frame, index) => {
      const button = this.buttons[index];
      if (!button) return;
      frame.clear();
      const selected = index === this.cursor;
      glassPanel(frame, button.x, button.y, button.width, button.height, selected
        ? { fill: 0x16406e, fillBottom: 0x0f2d52, edge: GLASS.cyan, edgeWidth: 1.6, glow: GLASS.cyan }
        : {});
    });
  }

  private drawIllustratedCard(button: CabinetButton, index: number): void {
    const style = button.illustrated!;
    const slice = (kind: string, x: number, y: number, width: number, height: number) => {
      const image = this.scene.add.nineslice(x, y, `welcome-${kind}-idle`, undefined,
        width * 4, height * 4, 24, 24, 24, 24).setOrigin(0).setScale(.25).setDepth(this.depth);
      this.objects.push(image);
      return image;
    };
    const frame = slice("card", button.x, button.y, button.width, button.height);
    const image = this.scene.add.image(button.x + button.width / 2, button.y + 31, style.artwork)
      .setDepth(this.depth + 1);
    image.setScale(Math.min((button.width - 16) / image.width, 47 / image.height));
    this.objects.push(image);
    const text = (x: number, y: number, lines: string[], scale: number, color: number) => {
      const block = new PixelBlock(this.scene, x, y).setScale(scale).setDepth(this.depth + 2);
      block.setBlock(lines, color, "center");
      this.objects.push(block);
      return block;
    };
    if (style.recommended) {
      const tag = this.scene.add.rectangle(button.x + 4, button.y + 4, 82, 11, COLOR.sodium)
        .setOrigin(0).setDepth(this.depth + 2);
      this.objects.push(tag);
      text(button.x + 4 + (82 - "RECOMMENDED".length * 6 * .8) / 2, button.y + 6, ["RECOMMENDED"], .8, COLOR.bg);
    }
    text(button.x + (button.width - button.label.length * 6 * .95) / 2, button.y + 58, [button.label], .95, COLOR.text);
    const details = (button.detail ?? "").split("\n");
    text(button.x + (button.width - Math.max(...details.map((line) => line.length)) * 6 * .85) / 2,
      button.y + 71, details, .85, 0x96deea);
    const action = slice("button", button.x + 30, button.y + 96, button.width - 39, 15);
    const keycap = this.scene.add.image(button.x + 16, button.y + 103, "welcome-keycap-idle")
      .setDisplaySize(18, 18).setDepth(this.depth + 1);
    this.objects.push(keycap);
    text(button.x + 13, button.y + 100, [String(index + 1)], 1, COLOR.text);
    const scale = .85;
    const label = text(button.x + 30 + (button.width - 39 - style.button.length * 6 * scale) / 2,
      button.y + 100, [style.button], scale, COLOR.bg);
    this.cardSkins.push({ frame, button: action, keycap, label, text: style.button });
    const zone = this.scene.add.zone(button.x, button.y, button.width, button.height)
      .setOrigin(0).setDepth(this.depth + 3).setInteractive({ useHandCursor: true });
    zone.on("pointerover", () => {
      this.select(index);
      frame.setTexture("welcome-card-hover");
      action.setTexture("welcome-button-hover");
      keycap.setTexture("welcome-keycap-hover");
    });
    zone.on("pointerout", () => this.paint());
    zone.on("pointerdown", () => {
      if (inputBlocked(this.scene)) return;
      this.select(index);
      frame.setTexture("welcome-card-pressed");
      action.setTexture("welcome-button-pressed");
      keycap.setTexture("welcome-keycap-pressed");
      this.activate();
    });
    this.objects.push(zone);
  }
}

export class CabinetDialog {
  private objects: Phaser.GameObjects.GameObject[] = [];
  private controls: CabinetControls;
  private body: PixelBlock;
  private counter: PixelBlock;
  private pages: string[][];
  private page = 0;
  private closed = false;
  private touch = false;
  private closeAction: () => void;
  private scene: Phaser.Scene;
  private shutdown = () => this.destroy();

  /**
   * `banner` adds a red alert strip under the title, like the PILOT DEBRIEF DETAILS card
   * in the hangar art ("CODE 3 - LEFT GENERATOR FAIL").
   */
  constructor(
    scene: Phaser.Scene,
    title: string,
    text: string,
    close: () => void,
    /** `rows`: lines per page (6). `footer`: a small fixed line under the text, outside the pages. */
    options: { banner?: string; rows?: number; footer?: string } = {},
  ) {
    this.scene = scene;
    this.closeAction = close;
    this.touch = coarsePointer();
    this.pages = textPages(text, 60, options.rows ?? 6);
    const rows = Math.max(...this.pages.map((page) => page.length));
    const multiplePages = this.pages.length > 1;
    const bannerH = options.banner ? 16 : 0;
    const footerH = options.footer ? 10 : 0;
    const height = 88 + bannerH + footerH + rows * 9 + (multiplePages ? 19 : 0);
    const top = Math.round((VIEW.height - height) / 2);
    const buttonY = top + 50 + bannerH + footerH + rows * 9 + (multiplePages ? 19 : 0);
    const shade = scene.add.rectangle(240, 135, SCREEN_WORLD.width, SCREEN_WORLD.height, 0x000000, .55).setDepth(60);
    shade.setInteractive();
    const card = scene.add.graphics().setDepth(61);
    glassPanel(card, 48, top, 384, height, { edge: GLASS.edgeLite, edgeWidth: 1.4, alpha: 0.98, ticks: true });
    card.fillStyle(0x0d2244, 1);
    card.fillRect(49, top + 1, 382, 26);
    card.lineStyle(1.2, GLASS.edgeLite, 1);
    card.lineBetween(49, top + 27, 431, top + 27);
    icon(card, "doc", 57, top + 8, 11, GLASS.white);
    card.lineStyle(1, GLASS.edgeLite, 1);
    for (let i = 0; i < 3; i += 1) card.lineBetween(406 + i * 5, top + 18, 409 + i * 5, top + 9);
    const heading = new PixelBlock(scene, 74, top + 10).setDepth(62).setBold();
    heading.setBlock(wrapText(title, 54), GLASS.white);
    this.objects.push(shade, card, heading);
    if (options.banner) {
      card.fillStyle(GLASS.redBand, 1);
      card.fillRect(56, top + 32, 368, 13);
      card.lineStyle(1.2, GLASS.red, 1);
      card.strokeRect(56.5, top + 32.5, 367, 12);
      icon(card, "warning", 60, top + 34, 9, 0xffd43b);
      const banner = new PixelBlock(scene, 74, top + 35).setDepth(62).setBold();
      banner.setBlock([wrapText(options.banner, 56)[0] ?? ""], GLASS.white);
      this.objects.push(banner);
    }
    this.body = new PixelBlock(scene, 60, top + 35 + bannerH).setDepth(62);
    if (options.footer) {
      const footer = new PixelBlock(scene, 60, top + 39 + bannerH + rows * 9).setDepth(62).setScale(0.78);
      footer.setBlock([options.footer], GLASS.muted);
      this.objects.push(footer);
    }
    this.counter = new PixelBlock(scene, 60, top + 42 + bannerH + footerH + rows * 9).setDepth(62);
    this.controls = new CabinetControls(scene, 63);
    // Keys mean nothing on an iPad: the button just says what it does there.
    const closeButton = { label: this.touch ? "CLOSE" : "CLOSE / ENTER / ESC", x: multiplePages ? 232 : 60, y: buttonY,
      width: multiplePages ? 188 : 360, height: 26, action: () => this.close() };
    this.controls.set(!multiplePages ? [closeButton] : [
      closeButton,
      { label: "PREV", x: 60, y: buttonY, width: 78, height: 26, action: () => this.turn(-1) },
      { label: "NEXT", x: 146, y: buttonY, width: 78, height: 26, action: () => this.turn(1) },
    ]);
    this.objects.push(this.body, this.counter);
    scene.events.once("shutdown", this.shutdown);
    this.paint();
  }

  handleKey(event: KeyboardEvent): void {
    if (isBack(event) || event.key.toLowerCase() === "h") this.close();
    else if (event.key === "ArrowRight") this.turn(1);
    else if (event.key === "ArrowLeft") this.turn(-1);
    else this.controls.handleKey(event);
  }

  destroy(): void {
    this.scene.events.off("shutdown", this.shutdown);
    this.controls.destroy();
    for (const object of this.objects) object.destroy();
    this.objects = [];
  }

  private close(): void {
    if (this.closed) return;
    this.closed = true;
    this.destroy();
    this.closeAction();
  }

  private turn(delta: number): void {
    this.page = (this.page + delta + this.pages.length) % this.pages.length;
    this.paint();
  }

  private paint(): void {
    this.body.setBlock(this.pages[this.page] ?? [], COLOR.text);
    this.counter.setBlock(this.pages.length > 1
      ? [`PAGE ${this.page + 1}/${this.pages.length}${this.touch ? "" : "   LEFT/RIGHT TO READ"}`]
      : [], COLOR.dim);
  }
}

/** A finger, not a mouse: hide keyboard hints. */
function coarsePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function cabinetHeading(scene: Phaser.Scene, text: string): PixelBlock {
  const heading = new PixelBlock(scene, 0, 8).setDepth(8);
  heading.centerHorizontally();
  heading.setBlock(wrapText(text, 76), COLOR.sodium);
  return heading;
}

export function cabinetBackground(scene: Phaser.Scene, airframeId?: string): void {
  scene.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, COLOR.bg);
  if (!airframeId) return;
  // Prefer the clean left-facing ZZ side for F-15EX. Never flipX (mirrors markings).
  const key = airframeId === "f15ex" && scene.textures.exists("f15ex-side-zz")
    ? "f15ex-side-zz"
    : airframeId === "f15ex" && scene.textures.exists("f15ex-hangar-side")
      ? "f15ex-hangar-side"
      : airframeId;
  if (!scene.textures.exists(key)) return;
  scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
  const jet = scene.add.image(400, 72, key).setOrigin(0.5, 0.5).setAlpha(0.28).setDepth(1);
  jet.setFlipX(false);
  jet.setScale(Math.min(150 / jet.width, 52 / jet.height));
}
