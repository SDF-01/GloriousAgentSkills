import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { sfx } from "../../audio/sfx.ts";
import { airframeById } from "../../content/airframes.ts";
import { bindKeys, isConfirm } from "../keys.ts";
import { addBanner, focusGame, PixelBlock, textWidth } from "../pixel-text.ts";
import { blockInput } from "../input-lock.ts";
import { reducedMotion } from "../preferences.ts";
import { prefersTouch } from "../flight-touch.ts";
import { fitArtwork } from "../screen-layout.ts";
import { canFly, getRunResult } from "../session.ts";
import { ensureChockFreeSide } from "../strip-chocks.ts";
import { COLOR, VIEW } from "../theme.ts";
import { FLIGHT_CONTROLS_LAUNCH } from "../hud/controls-copy.ts";

const GENERATED = 1.8;
const PREPARE = 3.5;
const COUNT = 4.6;
const BLAST = 6.7;
const DONE = 8.15;
export const LAUNCH_SKIP_HINT = "TAP OR ENTER TO SKIP";

const DIGIT: Record<string, readonly string[]> = {
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
};

export class LaunchScene extends Phaser.Scene {
  private elapsed = 0;
  private done = false;
  private reduced = false;
  private cue = 0;
  private mds = "F-22A";
  private tail = "FL-220";
  private art!: Phaser.GameObjects.Graphics;
  private jet!: Phaser.GameObjects.Image;
  /** Fitted display scale for the current jet texture (ZZ art is ~2172px wide). */
  private jetBase = 1;
  private title!: PixelBlock;
  private detail!: PixelBlock;
  private hint!: PixelBlock;

  constructor() {
    super("launch");
  }

  preload(): void {
    // The launch animation is long enough for the flight chunk to arrive before GO.
    void import("./FlightScene.ts");
    if (!this.textures.exists("f15ex-launch-side")) {
      this.load.image("f15ex-launch-side", "airpower/f15ex/side/f15ex_kadena_launch.webp");
    }
  }

  create(): void {
    focusGame(this);
    const result = getRunResult(this.game.registry);
    if (!result || !canFly(result, this.game.registry)) {
      this.scene.start(result ? "debrief" : "attract");
      return;
    }
    music.play("fight");
    const airframe = airframeById(result.airframeId);
    this.mds = airframe?.mds ?? result.mds;
    this.tail = airframe?.tail ?? "";
    this.elapsed = 0;
    this.done = false;
    this.reduced = reducedMotion();
    this.cue = 0;
    this.cameras.main.setBackgroundColor(COLOR.bg);
    this.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, COLOR.bg);
    this.art = this.add.graphics().setDepth(2);
    // Launch never shows wheel chalks. Prefer the stripped launch plate; runtime-strip as backup.
    // Hangar keeps the parked livery with chalks. Do not flipX (mirrors ZZ markings).
    let jetKey = result.airframeId;
    if (result.airframeId === "f15ex") {
      const source =
        this.textures.exists("f15ex-launch-side")
          ? "f15ex-launch-side"
          : this.textures.exists("f15ex-hangar-side")
            ? "f15ex-hangar-side"
            : this.textures.exists("f15ex")
              ? "f15ex"
              : "f15ex";
      jetKey = ensureChockFreeSide(this, source, "f15ex-launch-clean");
    }
    if (this.textures.exists(jetKey)) this.textures.get(jetKey).setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.jet = this.add.image(VIEW.width / 2, 150, jetKey).setDepth(4);
    // Old paint() scales (0.35-0.72) assumed ~100px catalog sprites. Fit hi-res packs once.
    this.jetBase = fitArtwork(this.jet.width, this.jet.height, 360, 118);
    this.jet.setScale(this.jetBase);
    this.jet.setFlipX(false);
    this.title = new PixelBlock(this, 0, 24);
    this.title.setDepth(6);
    this.detail = new PixelBlock(this, 0, 46);
    this.detail.centerHorizontally();
    this.detail.setDepth(6);
    this.hint = new PixelBlock(this, 0, 228);
    this.hint.centerHorizontally();
    this.hint.setDepth(6);
    addBanner(this);
    this.paint(0);
    sfx.saved();
    bindKeys(this, (event) => {
      if (event.repeat || !isConfirm(event)) return;
      this.skip();
    });
    // Touch players had no way to skip: the hint only offered Enter.
    this.input.on("pointerdown", () => this.skip());
  }

  private skip(): void {
    if (this.done || this.elapsed < 0.45) return;
    this.go();
  }

  update(_time: number, delta: number): void {
    if (this.done || !this.art) return;
    this.elapsed += Math.min(0.05, delta / 1000);
    this.paint(this.elapsed);
    if (this.elapsed >= DONE) this.go();
  }

  private go(): void {
    if (this.done) return;
    this.done = true;
    blockInput(this);
    this.scene.start("flight");
  }

  private paint(t: number): void {
    this.art.clear();
    if (t < GENERATED) this.paintGenerated(t);
    else if (t < PREPARE) this.paintPrepare(t);
    else this.paintCatapult(t);
    this.hint.setBlock([t < 0.45 ? "" : LAUNCH_SKIP_HINT], COLOR.dim);
  }

  private paintGenerated(t: number): void {
    const pop = Math.min(1, t / 0.32);
    const scale = 1 + (1 - pop) * 1.6;
    const label = "AIRCRAFT GENERATED";
    this.title.setScale(scale);
    this.title.setPosition(Math.round((VIEW.width - textWidth(label) * scale) / 2), 22);
    this.title.setBlock([label], COLOR.green);
    this.detail.setBlock([`${this.mds} ${this.tail} IS ON THE LINE.`], COLOR.text);
    this.jet.setVisible(true);
    this.jet.setPosition(VIEW.width / 2, 148);
    this.jet.setScale(this.jetBase * (0.72 + pop * 0.28));
    this.jet.setAlpha(pop);
    this.art.fillStyle(COLOR.green, (1 - pop) * 0.35);
    this.art.fillRect(0, 0, VIEW.width, VIEW.height);
    this.art.lineStyle(2, COLOR.green, 1);
    this.art.strokeRect(12.5, 12.5, VIEW.width - 25, VIEW.height - 44);
  }

  private paintPrepare(t: number): void {
    const label = "PREPARE THE LAUNCH";
    this.title.setScale(1);
    this.title.setPosition(Math.round((VIEW.width - textWidth(label)) / 2), 18);
    this.title.setBlock([label], COLOR.sodium);
    const local = t - GENERATED;
    const lines = [
      "FROM THE RUNWAY.",
      local > 0.35 ? "RUNWAY CLEAR." : "",
      local > 0.8 ? "CATAPULT LOCKED." : "",
      local > 1.25 ? "CONTROLS LIVE. Q/E THROTTLE. ESC PAUSE." : "",
    ].filter((line) => line.length > 0);
    this.detail.setPosition(0, 40);
    this.detail.centerHorizontally();
    this.detail.setBlock(lines, COLOR.text);
    this.jet.setVisible(true);
    this.jet.setAlpha(1);
    this.jet.setScale(this.jetBase);
    this.jet.setPosition(VIEW.width / 2, 156);
    if (this.cue < 1) {
      this.cue = 1;
      sfx.confirm();
    }
  }

  private paintCatapult(t: number): void {
    const local = t - PREPARE;
    const counting = t >= COUNT && t < BLAST;
    const blasting = t >= BLAST;
    const countIndex = counting ? Math.min(2, Math.floor((t - COUNT) / 0.7)) : 2;
    const digit = String(3 - countIndex);
    if (counting && this.cue < 2 + countIndex) {
      this.cue = 2 + countIndex;
      sfx.warning();
    }
    if (blasting && this.cue < 5) {
      this.cue = 5;
      sfx.launch();
    }

    this.art.fillStyle(0x10141c, 1);
    this.art.fillRect(0, 36, VIEW.width, 190);
    this.art.fillStyle(0x242a34, 1);
    for (let x = 16; x < VIEW.width; x += 28) this.art.fillRect(x, 42, 10, 6);
    this.art.fillStyle(0x1a1e28, 1);
    this.art.fillRect(0, 176, VIEW.width, 48);
    for (let x = 0; x < VIEW.width; x += 16) {
      // Grey runway chevrons only. Sodium yellow read as chalks under the jet.
      this.art.fillStyle(x % 32 === 0 ? 0x3a4554 : 0x12141c, 1);
      this.art.fillTriangle(x, 176, x + 16, 176, x + 8, 188);
    }
    this.art.fillStyle(0x3a414c, 1);
    this.art.fillRect(0, 188, VIEW.width, 4);
    const mouth = blasting ? 1 : 0.55;
    this.art.fillStyle(0x9aa4b4, mouth);
    this.art.fillRect(430, 48, 50, 128);
    // Reduced motion: edge lights hold steady instead of flashing.
    const blink = this.reduced || Math.floor(t * 8) % 2 === 0;
    for (let index = 0; index < 8; index += 1) {
      // Edge lights stay red/white only. Sodium yellow near the gear reads as chalks.
      this.art.fillStyle(blink === (index % 2 === 0) ? COLOR.red : 0xd8dee8, 1);
      this.art.fillRect(24 + index * 48, 52, 10, 6);
      this.art.fillRect(24 + index * 48, 164, 10, 6);
    }

    const blast = blasting ? Math.min(1, (t - BLAST) / 1.15) : 0;
    const jetX = Math.round(120 + blast * blast * 280);
    this.jet.setVisible(true);
    this.jet.setAlpha(1);
    this.jet.setScale(this.jetBase * 0.92);
    this.jet.setPosition(jetX, 158);
    if (blasting) {
      const half = (this.jet.displayWidth || 180) * 0.45;
      const flame = 16 + blast * 52;
      // Exhaust plume stays aft of the nozzles, clear of the landing gear.
      const plumeX = jetX - half - flame - 4;
      this.art.fillStyle(0xff6a2a, 1);
      this.art.fillRect(plumeX, 148, flame, 8);
      this.art.fillStyle(0xffd27a, 1);
      this.art.fillRect(plumeX + flame * 0.25, 150, flame * 0.55, 4);
      this.art.fillStyle(0xffffff, 0.35);
      for (let line = 0; line < 6; line += 1) {
        const y = 70 + line * 16;
        const shift = (t * 220 + line * 40) % 80;
        this.art.fillRect(20 + shift, y, 28, 2);
      }
    }
    if (t > DONE - 0.25) {
      this.art.fillStyle(0xffffff, (t - (DONE - 0.25)) / 0.25);
      this.art.fillRect(0, 0, VIEW.width, VIEW.height);
    }

    const label = blasting ? "LAUNCH" : "CATAPULT";
    this.title.setScale(blasting ? 2 : 1);
    this.title.setPosition(Math.round((VIEW.width - textWidth(label) * this.title.scaleX) / 2), blasting ? 70 : 16);
    this.title.setBlock([label], blasting ? COLOR.green : COLOR.sodium);
    if (counting) {
      this.drawDigit(digit, 228, 78);
      this.detail.setBlock([""], COLOR.text);
    } else if (!blasting) {
      this.detail.setBlock([local > 0.4 ? "STANDBY" : ""], COLOR.sodium);
    } else {
      this.detail.setY(118);
      this.detail.setBlock([prefersTouch() ? "HOLD ARROWS TO STEER. HOLD GUN TO FIRE." : FLIGHT_CONTROLS_LAUNCH], COLOR.text);
    }
  }

  private drawDigit(digit: string, x: number, y: number): void {
    const rows = DIGIT[digit];
    if (!rows) return;
    this.art.fillStyle(COLOR.sodium, 1);
    rows.forEach((bits, row) => {
      for (let col = 0; col < bits.length; col += 1) {
        if (bits[col] === "1") this.art.fillRect(x + col * 8, y + row * 8, 7, 7);
      }
    });
  }
}
