import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { sfx } from "../../audio/sfx.ts";
import {
  FUEL_GAME,
  clampFuel,
  createRefuelState,
  formatClock,
  flightSecondsForFuel,
  stepRefuel,
  type RefuelState,
} from "../../rules/fuel.ts";
import { patchAircraftState } from "../aircraft-state.ts";
import { CabinetControls } from "../cabinet-ui.ts";
import { HUD } from "../hangar-chrome.ts";
import { bindKeys, directionOf, isBack, isConfirm } from "../keys.ts";
import { PixelBlock, addScanlines, focusGame } from "../pixel-text.ts";
import { SCREEN_WORLD } from "../screen-layout.ts";
import { preloadSpecialistPacks, prepareSpecialistAnims } from "../specialist-load.ts";
import { SPECIALIST_FRAME, specialistTextureKey, type SpecialistAction, type SpecialistFacing } from "../specialist-packs.ts";
import { COLOR } from "../theme.ts";

const METER = { x: 24, y: 34, w: 26, h: 176 } as const;
const GAUGE = { x: 56, y: 34, w: 9, h: 176 } as const;
/** Belly ground-refuel port on the ZZ art (2172x724) and where it lands on screen; the jet is cropped to its underside. */
const PORT_TEX = { x: 800, y: 482 } as const;
const PORT = { x: 300, y: 155 } as const;
const JET_SCALE = 0.5;
const CREW_SCALE = 0.42;
const FLOOR_Y = 245;
const STAND_X = 262;
/** One 4-frame walk strip covers about one step (~38 screen px at this scale), so speed follows the frame rate. */
const WALK_FPS = 10;
const WALK_SPEED = (38 * WALK_FPS) / 4;
const CART = { x: 490, y: 243 } as const;

type MState = "walkin" | "reach" | "hold" | "release" | "walkout";

type Phase = "intro" | "play" | "result";

export class RefuelScene extends Phaser.Scene {
  private phase: Phase = "intro";
  private state: RefuelState = createRefuelState();
  private reduced = false;
  private up = false;
  private gfx!: Phaser.GameObjects.Graphics;
  private jet!: Phaser.GameObjects.Image;
  private crew!: Phaser.GameObjects.Sprite;
  private title!: PixelBlock;
  private info!: PixelBlock;
  private hint!: PixelBlock;
  private card!: PixelBlock;
  private controls?: CabinetControls;
  private wasOverlapping = false;
  private pulse = 0;
  private mState: MState = "walkin";
  private mTime = 0;
  private pose = "";
  private hoseAt = { x: 0, y: 0 };

  constructor() { super("refuel"); }

  preload(): void {
    preloadSpecialistPacks(this);
  }

  create(): void {
    focusGame(this);
    music.play("hangar");
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.phase = "intro";
    this.state = createRefuelState();
    this.up = false;
    this.wasOverlapping = false;
    this.pulse = 0;
    this.controls = undefined;

    const top = SCREEN_WORLD.top;
    const bottom = top + SCREEN_WORLD.height;
    this.add.rectangle(240, 135, 480, SCREEN_WORLD.height + 4, 0x1b222c).setDepth(0);
    this.add.rectangle(240, (FLOOR_Y + bottom) / 2, 480, bottom - FLOOR_Y, 0x2a2e36).setDepth(1);
    this.add.rectangle(240, FLOOR_Y + 1, 480, 2, 0x14171d).setDepth(1);

    // Close-up of the fuel receptacle: the jet is cropped to this window, never shown whole.
    const windowRect = this.add.graphics().setVisible(false);
    windowRect.fillRect(72, top, 408, bottom - top);
    this.jet = this.add.image(PORT.x, PORT.y, "f15ex-side-zz").setDepth(2);
    this.jet.setOrigin(PORT_TEX.x / this.jet.width, PORT_TEX.y / this.jet.height);
    this.jet.setMask(windowRect.createGeometryMask());
    const startScale = this.reduced ? JET_SCALE : JET_SCALE * 0.78;
    this.jet.setScale(startScale);
    if (!this.reduced) {
      this.tweens.add({ targets: this.jet, scale: JET_SCALE, duration: 650, ease: "Sine.easeOut" });
    }

    prepareSpecialistAnims(this);
    this.crew = this.add.sprite(this.reduced ? STAND_X : 500, FLOOR_Y, specialistTextureKey("fuels", "idle", "left"), 0)
      .setOrigin(128 / SPECIALIST_FRAME.width, 311 / SPECIALIST_FRAME.height).setDepth(5).setScale(CREW_SCALE);
    this.mState = this.reduced ? "reach" : "walkin";
    this.mTime = 0;
    this.pose = "";
    this.hoseAt = { x: 0, y: 0 };

    this.gfx = this.add.graphics().setDepth(10);
    this.title = new PixelBlock(this, 76, top + 6).setDepth(20);
    this.info = new PixelBlock(this, 76, top + 18).setDepth(20);
    this.hint = new PixelBlock(this, 76, bottom - 18).setDepth(20);
    this.card = new PixelBlock(this, 150, 70).setDepth(30);
    this.title.setBlock(["REFUEL"], HUD.warn);
    addScanlines(this);

    bindKeys(this, (event) => this.onKey(event));
    const onKeyUp = (event: KeyboardEvent) => {
      if (directionOf(event) === "up") this.up = false;
    };
    const release = () => { this.up = false; };
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", release);
    this.input.on("pointerdown", () => { if (this.phase === "play") this.up = true; else if (this.phase === "intro") this.startPlay(); });
    this.input.on("pointerup", release);
    this.events.once("shutdown", () => {
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
      this.input.off("pointerdown");
      this.input.off("pointerup");
      this.tweens.killAll();
      this.controls?.destroy();
    });
    this.draw();
  }

  /** Hangar fuels-crew art: switch strip, then loop it or hold a frame. */
  private setPose(action: SpecialistAction, facing: SpecialistFacing, animate: boolean, flip = false): void {
    const key = specialistTextureKey("fuels", action, facing);
    const id = `${key}:${animate && !this.reduced}:${flip}`;
    if (id === this.pose || !this.textures.exists(key)) return;
    this.pose = id;
    this.crew.setFlipX(flip);
    if (animate && !this.reduced) this.crew.play({ key, frameRate: action === "walk" ? WALK_FPS : SPECIALIST_FRAME.fps, repeat: -1 });
    else this.crew.stop().setTexture(key, 0);
  }

  private stepCrew(dt: number): void {
    this.mTime += dt;
    const c = this.crew;
    if (this.mState === "walkin") {
      c.x = Math.max(STAND_X, c.x - WALK_SPEED * dt);
      if (c.x <= STAND_X) { this.mState = "reach"; this.mTime = 0; }
    } else if (this.mState === "reach" && this.phase === "play" && this.mTime > 0.4) {
      this.mState = "hold";
    } else if (this.mState === "release" && this.mTime > 0.3) {
      this.mState = "walkout";
    } else if (this.mState === "walkout") {
      c.x += WALK_SPEED * dt;
    }
    const target = this.hoseEnd();
    if (this.hoseAt.x === 0 || this.reduced) this.hoseAt = { x: target.x, y: target.y };
    else {
      const k = 1 - Math.exp(-14 * dt);
      this.hoseAt = { x: this.hoseAt.x + (target.x - this.hoseAt.x) * k, y: this.hoseAt.y + (target.y - this.hoseAt.y) * k };
    }
    switch (this.mState) {
      case "walkin": this.setPose("walk", "left", true); break;
      // Same left-walking strip as the walk-in, mirrored, so both directions share one stride.
      case "walkout": this.setPose("walk", "left", true, true); break;
      case "hold": this.setPose("work", "right", this.state.overlapping); break;
      default: this.setPose("idle", "right", false);
    }
  }

  /** Where the hose end is held (or lies) for the current maintainer state. */
  private hoseEnd(): { x: number; y: number; held: boolean; raised: boolean } {
    const c = this.crew;
    if (this.mState === "reach" || this.mState === "hold") return { x: c.x + 37, y: FLOOR_Y - 34, held: true, raised: true };
    if (this.mState === "walkin") return { x: c.x - 20, y: FLOOR_Y - 42, held: true, raised: false };
    return { x: STAND_X + 42, y: FLOOR_Y - 3, held: false, raised: false };
  }

  private onKey(event: KeyboardEvent): void {
    if (isBack(event)) { this.leave(); return; }
    if (this.phase === "intro") {
      if (isConfirm(event)) this.startPlay();
      return;
    }
    if (this.phase === "play") {
      if (directionOf(event) === "up") this.up = true;
      else if (isConfirm(event)) this.finish();
      return;
    }
    if (event.key === "r" || event.key === "R") this.restart();
    else this.controls?.handleKey(event);
  }

  private startPlay(): void {
    this.phase = "play";
    this.state = createRefuelState();
    this.wasOverlapping = false;
    if (this.mState === "walkin" || this.mState === "walkout") this.crew.setX(STAND_X);
    this.mState = "reach";
    this.mTime = 0;
    this.draw();
  }

  private restart(): void {
    this.controls?.destroy();
    this.controls = undefined;
    this.card.setBlock([], COLOR.text);
    this.startPlay();
  }

  private finish(): void {
    if (this.phase !== "play") return;
    this.phase = "result";
    this.up = false;
    patchAircraftState(this.game.registry, { fuel: clampFuel(this.state.fuel) });
    this.mState = "release";
    this.mTime = 0;
    sfx.saved();
    this.controls = new CabinetControls(this, 40);
    this.controls.set([
      { label: "1 BACK TO HANGAR", x: 150, y: 150, width: 180, height: 22, action: () => this.leave() },
      { label: "2 REFUEL AGAIN", x: 150, y: 176, width: 180, height: 22, action: () => this.restart() },
    ]);
    this.draw();
  }

  private leave(): void {
    this.scene.start("debrief");
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepCrew(dt);
    if (this.phase !== "play") {
      if (this.mState === "walkin" || this.mState === "walkout" || this.mState === "release") this.draw();
      return;
    }
    this.state = stepRefuel(this.state, this.up ? 1 : 0, dt);
    this.pulse += dt;
    if (this.state.overlapping !== this.wasOverlapping) this.wasOverlapping = this.state.overlapping;
    if (this.state.done) { this.finish(); return; }
    this.draw();
  }

  private draw(): void {
    const g = this.gfx;
    const s = this.state;
    g.clear();
    const top = SCREEN_WORLD.top;
    const bottom = top + SCREEN_WORLD.height;

    // Left rail behind the meter.
    g.fillStyle(0x0b0f14, 0.94).fillRect(0, top, 72, bottom - top);
    g.lineStyle(1, COLOR.line, 1).strokeRect(0.5, top + 0.5, 71, bottom - top - 1);

    // Receptacle marker and hose from the maintainer.
    const live = this.phase === "play" && s.overlapping;
    const ring = live ? COLOR.green : COLOR.sodium;
    const bob = this.reduced ? 0 : Math.sin(this.pulse * 6) * 1.5;
    g.lineStyle(2, ring, 1).strokeCircle(PORT.x, PORT.y, 9 + (live ? bob : 0));
    g.lineStyle(1, ring, 0.7).strokeCircle(PORT.x, PORT.y, 15);
    const end = { ...this.hoseEnd(), ...(this.hoseAt.x ? this.hoseAt : {}) };
    // Ground hose sags from the fuel cart to the airman's grip.
    const ground = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(CART.x, CART.y),
      new Phaser.Math.Vector2((CART.x + end.x) / 2, Math.max(end.y, FLOOR_Y) + 10),
      new Phaser.Math.Vector2(end.x, end.y),
    );
    g.lineStyle(6, 0x0d1016, 1);
    ground.draw(g, 24);
    g.lineStyle(4, live ? 0x2f7a4a : 0x23282f, 1);
    ground.draw(g, 24);
    if (end.raised) {
      // Hose rises from his grip into the belly port.
      const rise = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(end.x, end.y),
        new Phaser.Math.Vector2(end.x + (PORT.x - end.x) * 0.2, (end.y + PORT.y) / 2),
        new Phaser.Math.Vector2(PORT.x, PORT.y + 6),
      );
      g.lineStyle(6, 0x0d1016, 1);
      rise.draw(g, 20);
      g.lineStyle(4, live ? COLOR.green : 0x3a4048, 1);
      rise.draw(g, 20);
      g.fillStyle(live ? COLOR.green : COLOR.sodium, 1).fillRect(PORT.x - 3, PORT.y + 3, 6, 5);
    } else if (end.held) {
      g.fillStyle(0x2a2f36, 1).fillRect(end.x - 3, end.y - 3, 6, 6);
    }
    g.fillStyle(0x000000, 0.7).fillRect(PORT.x - 28, PORT.y - 34, 56, 12);
    this.drawLabel("BELLY PORT", PORT.x - 25, PORT.y - 32, ring);

    // Stardew-style meter.
    g.fillStyle(0x182029, 1).fillRect(METER.x, METER.y, METER.w, METER.h);
    g.lineStyle(1, HUD.frameLite, 1).strokeRect(METER.x + 0.5, METER.y + 0.5, METER.w - 1, METER.h - 1);
    const toY = (v: number) => METER.y + METER.h - v * METER.h;
    const barTop = toY(s.bar + FUEL_GAME.barSize);
    const barH = FUEL_GAME.barSize * METER.h;
    g.fillStyle(live ? 0x39ff7a : 0x2f9e57, live ? 0.85 : 0.6).fillRect(METER.x + 2, barTop, METER.w - 4, barH);
    g.lineStyle(1, 0xb8ffd0, 1).strokeRect(METER.x + 2.5, barTop + 0.5, METER.w - 5, barH - 1);
    this.drawFuelDrop(METER.x + METER.w / 2, toY(s.icon), live);

    // Fuel gauge fills while the bar covers the drop.
    g.fillStyle(0x182029, 1).fillRect(GAUGE.x, GAUGE.y, GAUGE.w, GAUGE.h);
    g.lineStyle(1, HUD.frameLite, 1).strokeRect(GAUGE.x + 0.5, GAUGE.y + 0.5, GAUGE.w - 1, GAUGE.h - 1);
    const fillH = Math.round(s.fuel * (GAUGE.h - 2));
    g.fillStyle(s.fuel > 0.66 ? COLOR.green : COLOR.sodium, 1).fillRect(GAUGE.x + 1, GAUGE.y + GAUGE.h - 1 - fillH, GAUGE.w - 2, fillH);

    const pct = Math.round(s.fuel * 100);
    const secs = flightSecondsForFuel(s.fuel);
    if (this.phase === "intro") {
      this.info.setBlock(["MAINTAINER REFUELS THE F-15EX"], COLOR.text);
      this.hint.setBlock(["ENTER: START   ESC: BACK"], COLOR.dim);
      this.drawCard(["HOLD THE GREEN BAR ON THE FUEL DROP", "", "UP ARROW: BAR RISES", "LET GO: BAR SINKS", "", "FUEL FLOWS ONLY WHILE COVERED", "MORE FUEL, LONGER NEXT FLIGHT", "", "PRESS ENTER OR TAP TO START"]);
    } else if (this.phase === "play") {
      this.info.setBlock([`FUEL ${pct}%  TIME ${Math.ceil(FUEL_GAME.duration - s.time)}  FLIGHT ${formatClock(secs)}`], live ? COLOR.green : COLOR.text);
      this.hint.setBlock(["UP: LIFT   ENTER: FINISH   ESC: LEAVE"], COLOR.dim);
      this.card.setBlock([], COLOR.text);
    } else {
      this.info.setBlock([`TANK ${pct}%`], COLOR.green);
      this.hint.setBlock(["1 HANGAR   2 AGAIN   ESC: HANGAR"], COLOR.dim);
      g.fillStyle(0x0b0f14, 0.92).fillRect(120, 58, 240, 150);
      g.lineStyle(1, HUD.frameLite, 1).strokeRect(120.5, 58.5, 239, 149);
      this.card.setPosition(132, 66);
      this.card.setBlock([
        "FUEL LOADED",
        `TANK ${pct}%`,
        `NEXT FLIGHT ${formatClock(secs)}`,
        pct >= 100 ? "FULL TANK. NICE WORK." : "REFUEL AGAIN FOR MORE TIME.",
      ], COLOR.text);
    }
  }

  private drawCard(lines: string[]): void {
    this.gfx.fillStyle(0x0b0f14, 0.9).fillRect(112, 60, 258, 118);
    this.gfx.lineStyle(1, HUD.frameLite, 1).strokeRect(112.5, 60.5, 257, 117);
    this.card.setPosition(122, 68);
    this.card.setBlock(lines, COLOR.text);
  }

  private labels: PixelBlock[] = [];
  private drawLabel(text: string, x: number, y: number, color: number): void {
    let block = this.labels[0];
    if (!block) {
      block = new PixelBlock(this, x, y).setDepth(12).setScale(0.5);
      this.labels[0] = block;
      this.events.once("shutdown", () => { this.labels = []; });
    }
    block.setPosition(x, y).setVisible(this.phase === "play");
    block.setBlock([text], color);
  }

  private drawFuelDrop(cx: number, cy: number, live: boolean): void {
    const g = this.gfx;
    const body = live ? 0xffd34d : 0xe39b3a;
    g.fillStyle(0x000000, 1).fillRect(cx - 5, cy - 8, 10, 16);
    g.fillStyle(body, 1).fillRect(cx - 4, cy - 6, 8, 13);
    g.fillStyle(body, 1).fillRect(cx - 2, cy - 8, 4, 2);
    g.fillStyle(0xfff0b0, 1).fillRect(cx - 3, cy - 4, 2, 5);
    g.fillStyle(0x7a3a10, 1).fillRect(cx - 1, cy + 1, 3, 4);
  }
}
