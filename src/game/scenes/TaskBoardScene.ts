import Phaser from "phaser";
import { sfx } from "../../audio/sfx.ts";
import { CabinetControls } from "../cabinet-ui.ts";
import { GLASS, glassPanel, icon, redSlash } from "../hud-kit.ts";
import { bindKeys, isBack, isConfirm } from "../keys.ts";
import { focusGame, PixelBlock, textWidth } from "../pixel-text.ts";
import { SCREEN_WORLD } from "../screen-layout.ts";
import { F15EX_RIG, F15EX_RIG_KEY, F15EX_RIG_URL } from "../rig/f15ex-rig.ts";
import { anchorWorld, textureLayout, type RigLayout } from "../rig/rig.ts";
import { reducedMotion } from "../preferences.ts";
import {
  BOARD_BACK,
  HINT_Y,
  JET_CAPTION,
  JET_STRIP,
  PLAY_BACK_BUTTON,
  RESULT_PANEL,
  RESULT_SHADE,
  RETRY_BUTTON,
  TASK_ZONE,
  boardRow,
  chipLines,
  chipState,
  jetCaption,
  resultButton,
  rowDetail,
  settleRun,
  tierChip,
} from "../tasks/board-layout.ts";
import { TASK_BOARD_RETURN, type BoardReturn } from "../tasks/hangar-link.ts";
import { hintFor, playHint, prefersTouchInput, type HintStep } from "../tasks/input-hints.ts";
import {
  CART_START_X,
  CART_STEP,
  DOCK_X,
  GENERATOR_TIERS,
  GREEN_BAND,
  POWER_BUTTON,
  earnedTier,
  generatorPrompt,
  moveCart,
  startGenerator,
  tickGenerator,
  type GeneratorState,
} from "../tasks/generator-task.ts";
import {
  TASKS,
  TIERS,
  loadProgress,
  nextTier,
  saveProgress,
  type TaskId,
  type TaskProgress,
  type Tier,
} from "../tasks/task-progress.ts";
import {
  FUEL_TIERS,
  GAUGE_COUNT,
  GAUGE_NAMES,
  LISTEN_HINT,
  earnedFuel,
  feedPath,
  flagButton,
  flagLabel,
  flagPump,
  fuelPrompt,
  gaugeBox,
  gaugeReading,
  listen,
  pickGauge,
  pumpCard,
  pumpLabel,
  pumpTrace,
  startFuel,
  starvedTank,
  tickFuel,
  type Box,
  type FuelState,
} from "../tasks/fuel-task.ts";
import {
  SAFE_FLAG,
  SEAT_AREA,
  SEAT_TIERS,
  SPOT_COUNT,
  callTeammate,
  earnedSeat,
  seatPrompt,
  seatTeammates,
  spotBox,
  spotLabel,
  spotsGlowing,
  startSeat,
  tapSpot,
  teammateBox,
  teammateLabel,
  tickSeat,
  type SeatState,
} from "../tasks/seat-task.ts";
import {
  AVIONICS_TIERS,
  BOX_COUNT,
  EMPTY_LABEL,
  NEW_LABEL,
  RACK_FRAME,
  RESTART_BUTTON,
  RESTART_LABEL,
  SPARE_BOX,
  SPARE_LABEL,
  TEST_BAR,
  TEST_LABEL,
  TEST_MS,
  avionicsPrompt,
  boxLabel,
  earnedAvionics,
  fitSlot,
  lightRed,
  rackBox,
  restart,
  slotEmpty,
  slotHasSpare,
  startAvionics,
  takeSpare,
  tapBox as tapRackBox,
  tickAvionics,
  type AvionicsState,
} from "../tasks/avionics-task.ts";
import { COLOR } from "../theme.ts";

const CART_KEY = "task-dash60-cart";
const CART_ART = "airpower/hangar/kadena/eq_heater_gpu_cart.png";
const JET_KEY = "f15ex-side-zz";
const JET_URL = "airpower/f15ex/side/f15ex_side_zz.webp";
const FLOOR_Y = 196;

/** Dock jet: texture left stays at DOCK_X+22, ground line (not the texture bottom) sits on the floor. */
function dockLayout(): RigLayout {
  return textureLayout(F15EX_RIG, { left: DOCK_X + 22, floorY: FLOOR_Y, maxW: 210, maxH: 80, pinGround: true });
}
const GAUGE = { x: 120, y: 132, r: 46 } as const;

const GOLD_MS: Record<TaskId, number> = {
  generator: GENERATOR_TIERS.gold.timeLimitMs!,
  fuel: FUEL_TIERS.gold.timeLimitMs!,
  seat: SEAT_TIERS.gold.timeLimitMs!,
  avionics: AVIONICS_TIERS.gold.timeLimitMs!,
};

export type TaskBoardData = {
  returnTo?: string;
  /** Dev test launcher: open straight into this task and tier, badges or not. */
  start?: { id: TaskId; tier: Tier };
  /** Dev test launcher: keep test runs out of the real redx.tasks.v1 badges. */
  progressKey?: string;
  /** Dev test launcher: every tier is open, and any tier's clear is recorded. */
  anyTier?: boolean;
  /**
   * The hangar plays `start` as one step of the job: no board, the way out says
   * BACK TO JOB, and finishing the run (badge or not) completes the step.
   */
  step?: boolean;
};

/** A tap box with centred text, created once and then only shown, hidden or relabelled. */
type TapButton = {
  rect: Phaser.GameObjects.Rectangle;
  text: PixelBlock;
  show(visible: boolean): void;
  paint(label: string, color: number, stroke?: number): void;
};

/**
 * F-15EX TASK BOARD: quick practice tasks around the jet, opened from the hangar menu.
 * It runs on top of the paused hangar and resumes it on exit, so a job in progress is
 * kept. Practice only: times and badges never change maintenance points.
 *
 * Each run creates its tap targets once and then only updates what they look like, so
 * two taps landing close together are never lost to a rebuild. Every run ends in the
 * same result band over the dimmed, solved scene.
 */
export class TaskBoardScene extends Phaser.Scene {
  private returnTo = "sortie";
  private progressKey?: string;
  private anyTier = false;
  private startAt?: { id: TaskId; tier: Tier };
  /** Running one mini-game as a hangar job step (see TaskBoardData.step). */
  private asStep = false;
  private progress!: TaskProgress;
  private controls!: CabinetControls;
  private view: Phaser.GameObjects.GameObject[] = [];
  private status!: PixelBlock;
  private touch = false;
  /** Reduced motion holds the pump stutter still (it still shows as a broken line). */
  private reduced = false;
  private mode: "board" | "play" | "result" = "board";
  private active?: TaskId;
  private hint: HintStep = "board";
  private prompt!: PixelBlock;
  private clock!: PixelBlock;
  private back?: TapButton;
  private retry?: TapButton;
  private retryShown = false;
  /** Badges earned during this visit, for the hangar's welcome-back line. */
  private earned: BoardReturn["earned"] = [];

  // GENERATOR
  private gen?: GeneratorState;
  /** Last generator drawing. The play loop calls draw every frame; skip it when nothing moved. */
  private genStamp = "";
  private holding = false;
  private cart?: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
  private art?: Phaser.GameObjects.Graphics;
  // FUEL PUMPS
  private fuel?: FuelState;
  private fuelArt?: Phaser.GameObjects.Graphics;
  private feedArt?: Phaser.GameObjects.Graphics;
  private pumpCards: Phaser.GameObjects.Rectangle[] = [];
  private pumpNames: PixelBlock[] = [];
  private pumpHints: PixelBlock[] = [];
  private flagButtons: TapButton[] = [];
  private gaugePanels: Phaser.GameObjects.Rectangle[] = [];
  private gaugeTitles: PixelBlock[] = [];
  // EJECTION SEAT
  private seat?: SeatState;
  private spotRects: Phaser.GameObjects.Rectangle[] = [];
  private spotTexts: PixelBlock[] = [];
  private mateButtons: TapButton[] = [];
  private seatGlow = true;
  // AVIONICS
  private avionics?: AvionicsState;
  private rackRects: Phaser.GameObjects.Rectangle[] = [];
  private rackTexts: PixelBlock[] = [];
  private cartRect?: Phaser.GameObjects.Rectangle;
  private cartText?: PixelBlock;
  private restartButton?: TapButton;
  private avionicsArt?: Phaser.GameObjects.Graphics;

  constructor() { super("task-board"); }

  init(data: TaskBoardData): void {
    this.returnTo = data?.returnTo ?? "sortie";
    this.progressKey = data?.progressKey;
    this.anyTier = data?.anyTier === true;
    this.startAt = data?.start;
    this.asStep = data?.step === true && data.start !== undefined;
  }

  preload(): void {
    if (!this.textures.exists(CART_KEY)) this.load.image(CART_KEY, CART_ART);
    if (!this.textures.exists(JET_KEY)) this.load.image(JET_KEY, JET_URL);
    if (!this.cache.json.exists(F15EX_RIG_KEY)) this.load.json(F15EX_RIG_KEY, F15EX_RIG_URL);
  }

  create(): void {
    focusGame(this);
    this.scene.bringToTop();
    this.progress = loadProgress(undefined, this.progressKey);
    this.earned = [];
    this.touch = prefersTouchInput();
    this.reduced = reducedMotion();
    this.add.rectangle(240, 135, SCREEN_WORLD.width, SCREEN_WORLD.height, COLOR.bg).setDepth(0).setInteractive();
    this.controls = new CabinetControls(this, 20);
    this.status = new PixelBlock(this, 0, HINT_Y).setDepth(30);
    this.status.centerHorizontally();
    bindKeys(this, (event) => this.onKey(event));
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") this.holding = false;
    };
    window.addEventListener("keyup", onKeyUp);
    this.events.once("shutdown", () => window.removeEventListener("keyup", onKeyUp));
    if (!this.asStep) this.showBoard();
    if (this.startAt) this.startTask(this.startAt.id, this.startAt.tier);
  }

  // ------------------------------------------------------------------ shared pieces

  private clearView(): void {
    for (const object of this.view) object.destroy();
    this.view = [];
    this.controls.set([]);
    this.active = undefined;
    this.gen = undefined;
    this.genStamp = "";
    this.fuel = undefined;
    this.seat = undefined;
    this.avionics = undefined;
    this.cart = undefined;
    this.art = undefined;
    this.fuelArt = undefined;
    this.feedArt = undefined;
    this.avionicsArt = undefined;
    this.pumpCards = [];
    this.pumpNames = [];
    this.pumpHints = [];
    this.flagButtons = [];
    this.gaugePanels = [];
    this.gaugeTitles = [];
    this.spotRects = [];
    this.spotTexts = [];
    this.mateButtons = [];
    this.rackRects = [];
    this.rackTexts = [];
    this.cartRect = undefined;
    this.cartText = undefined;
    this.restartButton = undefined;
    this.back = undefined;
    this.retry = undefined;
    this.retryShown = false;
    this.holding = false;
  }

  private text(x: number, y: number, lines: string[], color: number, center = false, depth = 10): PixelBlock {
    const block = new PixelBlock(this, x, y).setDepth(depth);
    if (center) block.centerHorizontally();
    block.setBlock(lines, color);
    this.view.push(block);
    return block;
  }

  private centredText(box: Box, line: string, color: number, depth: number, dy?: number): PixelBlock {
    const block = new PixelBlock(this, box.x + Math.round((box.width - textWidth(line)) / 2), box.y + (dy ?? Math.round((box.height - 7) / 2)))
      .setDepth(depth);
    block.setBlock([line], color);
    this.view.push(block);
    return block;
  }

  private button(box: Box, label: string, color: number, action: () => void, depth = 8, always = false): TapButton {
    const rect = this.add.rectangle(box.x, box.y, box.width, box.height, COLOR.panel)
      .setOrigin(0).setDepth(depth).setStrokeStyle(1, color).setInteractive({ useHandCursor: true });
    rect.on("pointerdown", () => {
      if (rect.visible && (always || this.mode === "play")) action();
    });
    this.view.push(rect);
    const text = this.centredText(box, label, color, depth + 1);
    return {
      rect,
      text,
      show: (visible) => {
        rect.setVisible(visible);
        text.setVisible(visible);
        if (rect.input) rect.input.enabled = visible;
      },
      paint: (line, ink, stroke) => {
        rect.setStrokeStyle(stroke ?? 1, ink);
        text.setX(box.x + Math.round((box.width - textWidth(line)) / 2));
        text.setBlock([line], ink);
      },
    };
  }

  /** An interactive box created once per run; taps go to `action` only during play. */
  private tapZone(box: Box, fill: number, action: () => void, depth = 8): Phaser.GameObjects.Rectangle {
    const rect = this.add.rectangle(box.x, box.y, box.width, box.height, fill)
      .setOrigin(0).setDepth(depth).setStrokeStyle(1, COLOR.line).setInteractive({ useHandCursor: true });
    rect.on("pointerdown", () => {
      if (rect.visible && this.mode === "play") action();
    });
    this.view.push(rect);
    return rect;
  }

  private setHint(step: HintStep): void {
    this.hint = step;
    const text = hintFor(step, this.touch);
    // As a job step there is no board to go back to: the way out is the job.
    const shown = this.asStep ? text.replace("THE TASK BOARD", "THE JOB").replace("ESC BACK.", "ESC: THE JOB.") : text;
    this.status.setBlock([shown], step === "over" ? COLOR.sodium : COLOR.dim);
  }

  /** Title, clock, prompt, the "this jet" strip and the way back: the same for every task. */
  private playFrame(id: TaskId, tier: Tier): void {
    const task = TASKS.find((item) => item.id === id)!;
    this.mode = "play";
    this.active = id;
    // The hangar's glass header band behind the jet strip, title, clock and prompt; the
    // mini-games were orange text on a bare background, a jump cut from the hangar.
    const header = this.add.graphics().setDepth(2);
    glassPanel(header, 0, -33, 480, 66, { fill: GLASS.navyLift, fillBottom: GLASS.navyDeep, alpha: 0.97 });
    header.lineStyle(1.2, GLASS.edgeLite, 1);
    header.lineBetween(0, 33, 480, 33);
    this.view.push(header);
    this.text(8, 6, [`${task.title} - ${tier.toUpperCase()}`], GLASS.white).setBold();
    this.clock = this.text(300, 6, [""], COLOR.text);
    this.prompt = this.text(8, 20, [""], COLOR.text);
    this.addJetStrip(id);
    this.back = this.asStep
      ? this.button(PLAY_BACK_BUTTON, "BACK TO JOB", COLOR.dim, () => this.leaveStep(false), 12, true)
      : this.button(PLAY_BACK_BUTTON, PLAY_BACK_BUTTON.label, COLOR.dim, () => this.showBoard(), 12, true);
    this.retry = this.button(RETRY_BUTTON, RETRY_BUTTON.label, COLOR.sodium, () => this.startTask(id, tier), 12);
    this.retry.show(false);
  }

  /** A small F-15EX side view with the task's area marked. Never flipped: it mirrors the markings. */
  private addJetStrip(id: TaskId): void {
    if (!this.textures.exists(JET_KEY)) return;
    const strip = textureLayout(F15EX_RIG, { left: JET_STRIP.x, top: JET_STRIP.y, maxW: JET_STRIP.width, maxH: JET_STRIP.height });
    const jet = this.add.image(strip.x, strip.y, JET_KEY).setOrigin(0).setDepth(3);
    jet.setFlipX(false);
    jet.setScale(strip.scale);
    this.view.push(jet);
    const point = anchorWorld(strip, F15EX_RIG, `zone.${TASK_ZONE[id]}`);
    const marker = this.add.graphics().setDepth(4);
    const x = Math.round(point.x);
    const y = Math.round(point.y);
    marker.lineStyle(2, COLOR.sodium, 1).strokeCircle(x, y, 4);
    this.view.push(marker);
    this.text(JET_CAPTION.x, JET_CAPTION.y, [jetCaption(id)], COLOR.dim);
  }

  private showClock(elapsedMs: number, overTime: boolean, limitMs: number | null): void {
    const target = limitMs === null ? "" : `  GOLD ${(limitMs / 1000).toFixed(1)}S`;
    this.clock.setBlock([`TIME ${(elapsedMs / 1000).toFixed(1)}S${target}`], overTime ? COLOR.sodium : COLOR.text);
  }

  /** Once gold time is missed: offer RETRY right away, and say so on the hint line. */
  private checkOverTime(overTime: boolean): void {
    if (!overTime || this.retryShown || this.mode !== "play") return;
    this.retryShown = true;
    this.retry?.show(true);
    this.setHint("over");
    sfx.warning();
  }

  // ------------------------------------------------------------------ board

  private showBoard(): void {
    this.clearView();
    this.mode = "board";
    // Header strip in the hangar's glass: icon, red slash, bold title, muted subtitle.
    const header = this.add.graphics().setDepth(9);
    glassPanel(header, 0, 0, 480, 31, { fill: GLASS.navyLift, fillBottom: GLASS.navyDeep, alpha: 0.97 });
    icon(header, "board", 6, 6, 18, GLASS.cyan);
    redSlash(header, 29, 5, 20);
    this.view.push(header);
    this.text(46, 5, ["F-15EX TASK BOARD"], GLASS.white).setBold().setScale(1.25);
    this.text(47, 19, ["PRACTICE TASKS. TRAINING FICTION. NOT A TECHNICAL ORDER."], GLASS.muted).setScale(0.78);
    this.controls.set([
      ...TASKS.map((task, index) => ({
        ...boardRow(index),
        label: `${index + 1} ${task.title}`,
        detail: rowDetail(this.progress[task.id], task.blurb),
        action: () => this.startTask(task.id, nextTier(this.progress[task.id])),
      })),
      { ...BOARD_BACK, label: "5 BACK TO THE HANGAR", action: () => this.exit() },
    ]);
    TASKS.forEach((task, index) => {
      const record = this.progress[task.id];
      TIERS.forEach((tier, tierIndex) => {
        const box = tierChip(index, tierIndex);
        const state = chipState(record, tier);
        const ink = state === "earned" ? COLOR.green : state === "next" ? COLOR.sodium : COLOR.dim;
        const rect = this.add.rectangle(box.x, box.y, box.width, box.height, COLOR.panel)
          .setOrigin(0).setDepth(21).setStrokeStyle(state === "next" || tier === nextTier(record) ? 2 : 1, state === "locked" ? COLOR.line : ink)
          .setInteractive({ useHandCursor: true });
        rect.on("pointerdown", () => {
          if (this.mode !== "board") return;
          if (state === "locked" && !this.anyTier) this.status.setBlock([`EARN ${TIERS[tierIndex - 1]!.toUpperCase()} ON ${task.title} FIRST.`], COLOR.sodium);
          else this.startTask(task.id, tier);
        });
        this.view.push(rect);
        const [top, bottom] = chipLines(record, tier);
        this.centredText(box, top, ink, 22, 4);
        this.centredText(box, bottom, ink, 22, 15);
      });
    });
    this.setHint("board");
  }

  private exit(): void {
    this.game.registry.set(TASK_BOARD_RETURN, { earned: this.earned } satisfies BoardReturn);
    this.scene.stop();
    if (this.scene.isPaused(this.returnTo)) this.scene.resume(this.returnTo);
    else this.scene.start(this.returnTo);
  }

  /** Back to the hangar from a job step. Done once the run finished; a badge is a bonus. */
  private leaveStep(done: boolean): void {
    const id = this.startAt!.id;
    this.game.registry.set(TASK_BOARD_RETURN, { earned: this.earned, step: { id, done } } satisfies BoardReturn);
    this.scene.stop();
    if (this.scene.isPaused(this.returnTo)) this.scene.resume(this.returnTo);
    else this.scene.start(this.returnTo);
  }

  private startTask(id: TaskId, tier: Tier): void {
    if (id === "generator") this.startGeneratorTask(tier);
    else if (id === "fuel") this.startFuelTask(tier);
    else if (id === "seat") this.startSeatTask(tier);
    else this.startAvionicsTask(tier);
  }

  // ------------------------------------------------------------------ result band

  /** Record a clear, then show one result band over the dimmed, solved scene. */
  private finishTask(id: TaskId, tier: Tier, elapsedMs: number, earned: boolean): void {
    if (this.mode !== "play") return;
    this.mode = "result";
    this.holding = false;
    this.back?.show(false);
    this.retry?.show(false);
    const settled = settleRun({ progress: this.progress, id, tier, elapsedMs, earned, goldMs: GOLD_MS[id], anyTier: this.anyTier });
    this.progress = settled.progress;
    if (earned) saveProgress(this.progress, undefined, this.progressKey);
    const plan = settled.plan;
    if (settled.newBadge) this.earned.push({ id, tier });
    if (earned) sfx.saved();
    else sfx.blocked();
    const shade = this.add.rectangle(RESULT_SHADE.x, RESULT_SHADE.y, RESULT_SHADE.width, RESULT_SHADE.height, COLOR.bg, 0.62)
      .setOrigin(0).setDepth(14);
    const ink = earned || this.asStep ? COLOR.green : COLOR.sodium;
    // A glass card with a glow in the result colour, like the hangar's selected tiles.
    const panel = this.add.graphics().setDepth(15);
    glassPanel(panel, RESULT_PANEL.x, RESULT_PANEL.y, RESULT_PANEL.width, RESULT_PANEL.height,
      { edge: ink, edgeWidth: 2, glow: ink, ticks: true, alpha: 0.98 });
    this.view.push(shade, panel);
    // As a job step the fault is fixed whatever the clock said; the badge is a bonus.
    const bannerText = this.asStep && !earned ? "FIXED" : plan.banner;
    const detail = this.asStep && !earned ? "THE JOB CAN MOVE ON. NO BADGE THIS TIME." : plan.detail;
    const banner = new PixelBlock(this, RESULT_PANEL.x + Math.round((RESULT_PANEL.width - textWidth(bannerText) * 2) / 2), RESULT_PANEL.y + 16)
      .setDepth(16).setScale(2);
    banner.setBlock([bannerText], this.asStep ? COLOR.green : ink);
    this.view.push(banner);
    this.centredText({ ...RESULT_PANEL, height: 0 }, detail, COLOR.text, 16, 52);
    if (this.asStep) {
      const slot = resultButton(0, 1);
      const width = Math.min(RESULT_PANEL.width - 40, textWidth("1 BACK TO THE JOB") + 40);
      this.controls.set([{ ...slot, x: RESULT_PANEL.x + Math.round((RESULT_PANEL.width - width) / 2), width, label: "1 BACK TO THE JOB", action: () => this.leaveStep(true) }], 0);
      this.status.setBlock([this.touch ? "TAP TO GET BACK TO THE JOB." : "ENTER OR ESC: BACK TO THE JOB."], COLOR.dim);
      return;
    }
    this.controls.set(plan.choices.map((choice, index) => ({
      ...resultButton(index, plan.choices.length),
      label: choice.label,
      action: () => {
        if (choice.play) this.startTask(id, choice.play);
        else this.showBoard();
      },
    })), plan.focus);
    this.setHint("result");
  }

  // ------------------------------------------------------------------ GENERATOR

  private startGeneratorTask(tier: Tier): void {
    this.clearView();
    this.genStamp = "";
    this.gen = startGenerator(tier);
    this.playFrame("generator", tier);
    const config = GENERATOR_TIERS[tier];
    if (this.textures.exists(JET_KEY)) {
      const placed = dockLayout();
      const jet = this.add.image(placed.x, placed.y, JET_KEY).setOrigin(0, 0).setDepth(2);
      jet.setFlipX(false);
      jet.setScale(placed.scale);
      this.view.push(jet);
      this.mountDockDebug(placed);
    }
    this.art = this.add.graphics().setDepth(5);
    this.view.push(this.art);
    if (this.textures.exists(CART_KEY)) {
      const cart = this.add.image(CART_START_X, FLOOR_Y, CART_KEY).setOrigin(0.5, 1).setDepth(6);
      cart.setScale(44 / cart.height);
      this.cart = cart;
    } else {
      this.cart = this.add.rectangle(CART_START_X, FLOOR_Y, 44, 30, COLOR.sodium).setOrigin(0.5, 1).setDepth(6);
    }
    this.cart.setInteractive({ draggable: true, useHandCursor: true });
    this.cart.on("drag", (_pointer: Phaser.Input.Pointer, dragX: number) => this.moveCartTo(dragX));
    this.view.push(this.cart);
    this.text(8, FLOOR_Y + 4, ["DASH-60"], COLOR.dim);
    if (config.power) {
      const button = this.add.rectangle(POWER_BUTTON.x, POWER_BUTTON.y, POWER_BUTTON.width, POWER_BUTTON.height, COLOR.panel)
        .setOrigin(0).setDepth(8).setStrokeStyle(1, COLOR.sodium).setInteractive({ useHandCursor: true });
      button.on("pointerdown", () => { if (this.mode === "play") this.holding = true; });
      button.on("pointerup", () => { this.holding = false; });
      button.on("pointerout", () => { this.holding = false; });
      this.view.push(button);
      this.centredText(POWER_BUTTON, "HOLD POWER", COLOR.text, 9);
    }
    this.drawGenerator();
  }

  private moveCartTo(x: number): void {
    if (!this.gen || this.mode !== "play") return;
    const before = this.gen.step;
    this.gen = moveCart(this.gen, x);
    if (before === "plug" && this.gen.step !== "plug") sfx.saved();
    this.drawGenerator();
    if (this.gen.step === "done") this.finishTask("generator", this.gen.tier, this.gen.elapsedMs, earnedTier(this.gen));
  }

  private drawGenerator(): void {
    const run = this.gen;
    const g = this.art;
    if (!run || !g || !this.cart) return;
    const config = GENERATOR_TIERS[run.tier];
    this.cart.setX(run.cartX);
    this.prompt.setBlock([generatorPrompt(run)], run.overTime ? COLOR.sodium : COLOR.text);
    this.showClock(run.elapsedMs, run.overTime, config.timeLimitMs);
    if (this.mode === "play" && !this.retryShown) this.setHintOnce(playHint("generator", run.step));
    const plugged = run.step !== "plug";
    const stamp = `${run.step}|${run.cartX}|${run.needle.toFixed(2)}|${this.holding ? 1 : 0}|${run.steadyMs > 0 ? 1 : 0}|${plugged ? 1 : 0}`;
    if (stamp === this.genStamp) return;
    this.genStamp = stamp;
    g.clear();
    g.fillStyle(COLOR.line, 1).fillRect(0, FLOOR_Y, 480, 2);
    // The power point is a generic training marker, not a real receptacle location.
    const socket = anchorWorld(dockLayout(), F15EX_RIG, "socket.gpu");
    g.fillStyle(plugged ? COLOR.green : COLOR.sodium, 1).fillRect(socket.x - 4, socket.y - 4, 8, 8);
    if (plugged) g.lineStyle(2, COLOR.text, 1).lineBetween(run.cartX + 18, FLOOR_Y - 20, socket.x, socket.y);
    else g.lineStyle(1, COLOR.dim, 1).strokeRect(DOCK_X - 26, FLOOR_Y - 48, 52, 48);
    if (!config.power) return;
    // Gauge: a half dial with the green band; the needle shows the generator output.
    const angle = (value: number) => Math.PI + value * Math.PI;
    g.lineStyle(4, COLOR.line, 1).beginPath().arc(GAUGE.x, GAUGE.y, GAUGE.r, Math.PI, 2 * Math.PI).strokePath();
    g.lineStyle(4, COLOR.green, 1).beginPath().arc(GAUGE.x, GAUGE.y, GAUGE.r, angle(GREEN_BAND.low), angle(GREEN_BAND.high)).strokePath();
    const a = angle(run.needle);
    g.lineStyle(2, run.step === "power" && run.steadyMs > 0 ? COLOR.green : COLOR.text, 1)
      .lineBetween(GAUGE.x, GAUGE.y, GAUGE.x + Math.cos(a) * (GAUGE.r - 6), GAUGE.y + Math.sin(a) * (GAUGE.r - 6));
    g.fillStyle(COLOR.text, 1).fillCircle(GAUGE.x, GAUGE.y, 3);
    if (this.holding && run.step === "power") {
      g.lineStyle(2, COLOR.sodium, 1).strokeRect(POWER_BUTTON.x - 2, POWER_BUTTON.y - 2, POWER_BUTTON.width + 4, POWER_BUTTON.height + 4);
    }
  }

  /** Same overlay as the hangar, on the docked jet. */
  private mountDockDebug(layout: RigLayout): void {
    if (new URLSearchParams(window.location.search).get("debug") !== "anchors") return;
    void import("../dev/rig-debug.ts").then(({ mountRigDebug }) => {
      mountRigDebug(this, layout, F15EX_RIG);
    });
  }

  /** Avoid redrawing the hint line every frame. */
  private setHintOnce(step: HintStep): void {
    if (this.hint !== step) this.setHint(step);
  }

  // ------------------------------------------------------------------ FUEL PUMPS

  private startFuelTask(tier: Tier): void {
    this.clearView();
    this.fuel = startFuel(tier);
    this.playFrame("fuel", tier);
    const count = this.fuel.pumps;
    // Feed lines sit under the cards and tanks; icons, traces and levels draw on top.
    this.feedArt = this.add.graphics().setDepth(7);
    this.fuelArt = this.add.graphics().setDepth(10);
    this.view.push(this.feedArt, this.fuelArt);
    for (let i = 0; i < count; i++) {
      const card = pumpCard(i, count);
      this.pumpCards.push(this.tapZone(card, COLOR.panel, () => this.applyFuel(listen(this.fuel!, i))));
      this.pumpNames.push(this.centredText(card, pumpLabel(i), COLOR.text, 10, 5));
      this.pumpHints.push(this.centredText(card, LISTEN_HINT, COLOR.dim, 10, 44));
      const flag = this.button(flagButton(i, count), flagLabel(i), COLOR.text, () => this.applyFuel(flagPump(this.fuel!, i)));
      flag.show(false);
      this.flagButtons.push(flag);
    }
    if (FUEL_TIERS[tier].gauges) {
      for (let i = 0; i < GAUGE_COUNT; i++) {
        const box = gaugeBox(i);
        // Tanks show from the start so the feed lines read; they take taps in the tank step.
        this.gaugePanels.push(this.tapZone(box, COLOR.panel, () => this.applyFuel(pickGauge(this.fuel!, i))));
        this.gaugeTitles.push(this.centredText(box, GAUGE_NAMES[i]!, COLOR.text, 10, 4));
      }
    }
    this.refreshFuel();
  }

  private applyFuel(next: FuelState): void {
    const before = this.fuel;
    if (!before || this.mode !== "play" || next === before) return;
    this.fuel = next;
    const listened = next.selected !== null && (next.selected !== before.selected || next.listened.length !== before.listened.length);
    if (next.miss) sfx.wrong();
    else if (next.step !== before.step) sfx.saved();
    else if (listened) {
      const trace = pumpTrace(next, next.selected!, !this.reduced);
      if (trace?.stutter) sfx.stutter();
      else sfx.hum();
    } else sfx.move();
    this.refreshFuel();
    if (next.step === "done") this.finishTask("fuel", next.tier, next.elapsedMs, earnedFuel(next));
  }

  /** Labels, strokes and which buttons show: these change only on taps. */
  private refreshFuel(): void {
    const state = this.fuel;
    if (!state) return;
    this.prompt.setBlock([fuelPrompt(state)], state.miss ? COLOR.sodium : COLOR.text);
    if (this.mode === "play" && !this.retryShown) this.setHintOnce(playHint("fuel", state.step));
    for (let i = 0; i < state.pumps; i++) {
      const card = pumpCard(i, state.pumps);
      const found = state.step !== "find" && i === state.badPump;
      const selected = state.selected === i;
      this.pumpCards[i]!.setStrokeStyle(found || selected ? 2 : 1, found ? COLOR.green : selected ? COLOR.sodium : COLOR.line);
      const name = found ? "FLAGGED" : pumpLabel(i);
      this.pumpNames[i]!.setX(card.x + Math.round((card.width - textWidth(name)) / 2));
      this.pumpNames[i]!.setBlock([name], found ? COLOR.green : COLOR.text);
      // One neutral FLAG, under the pump being heard only.
      this.flagButtons[i]!.show(state.step === "find" && selected);
    }
    const tankStep = state.step === "gauge";
    this.gaugePanels.forEach((panel, i) => {
      if (panel.input) panel.input.enabled = tankStep;
      const done = state.step === "done" && i === starvedTank(state);
      panel.setStrokeStyle(tankStep || done ? 2 : 1, done ? COLOR.green : tankStep ? COLOR.sodium : COLOR.line);
    });
    this.paintFuel();
  }

  /** Pump icons, traces (live, for the pulse and gold bursts), feed lines and tanks. */
  private paintFuel(): void {
    const state = this.fuel;
    const g = this.fuelArt;
    const feeds = this.feedArt;
    if (!state || !g || !feeds) return;
    this.showClock(state.elapsedMs, state.overTime, FUEL_TIERS[state.tier].timeLimitMs);
    g.clear();
    feeds.clear();
    const withTanks = FUEL_TIERS[state.tier].gauges;
    for (let i = 0; i < state.pumps; i++) {
      const card = pumpCard(i, state.pumps);
      // A generic pump: a ring with four vanes. Whole-pixel centre so no vane drops out.
      const cx = Math.round(card.x + card.width / 2);
      const cy = Math.round(card.y + 26);
      g.lineStyle(2, COLOR.dim, 1).strokeCircle(cx, cy, 9);
      g.lineStyle(1, COLOR.dim, 1).lineBetween(cx - 6, cy, cx + 6, cy).lineBetween(cx, cy - 6, cx, cy + 6);
      const trace = pumpTrace(state, i, !this.reduced);
      this.pumpHints[i]!.setVisible(!trace);
      if (trace) {
        const left = card.x + 8;
        const step = (card.width - 16) / trace.segments.length;
        trace.segments.forEach((on, k) => {
          if (on) g.fillStyle(trace.stutter ? COLOR.sodium : COLOR.green, 1).fillRect(Math.round(left + k * step), card.y + 46, Math.ceil(step), 3);
          else g.fillStyle(COLOR.line, 1).fillRect(Math.round(left + k * step + step / 2 - 1), card.y + 46, 2, 3);
        });
      }
      if (withTanks) {
        // Generic feed line: which tank this pump feeds in the game.
        const path = feedPath(i, state.pumps);
        const lit = state.step !== "find" && i === state.badPump;
        feeds.lineStyle(lit ? 2 : 1, lit ? COLOR.sodium : COLOR.line, 1);
        for (let k = 1; k < path.length; k++) feeds.lineBetween(path[k - 1]!.x, path[k - 1]!.y, path[k]!.x, path[k]!.y);
      }
    }
    if (!withTanks) return;
    for (let i = 0; i < GAUGE_COUNT; i++) {
      const box = gaugeBox(i);
      // A generic level tube with a mark. The starved tank drops once it is found.
      const tube = { x: box.x + 25, y: box.y + 16, width: 20, height: 62 };
      const { level, mark } = gaugeReading(state, i);
      g.lineStyle(1, COLOR.dim, 1).strokeRect(tube.x, tube.y, tube.width, tube.height);
      const fill = Math.round(tube.height * level);
      g.fillStyle(COLOR.text, 1).fillRect(tube.x + 2, tube.y + tube.height - fill, tube.width - 4, fill);
      const markY = tube.y + tube.height - Math.round(tube.height * mark);
      g.lineStyle(2, COLOR.green, 1).lineBetween(tube.x - 6, markY, tube.x + tube.width + 6, markY);
    }
  }

  // ------------------------------------------------------------------ EJECTION SEAT

  private startSeatTask(tier: Tier): void {
    this.clearView();
    this.seat = startSeat(tier);
    this.playFrame("seat", tier);
    // A generic seat outline: back, headrest and seat pan. Not a real seat or its parts.
    const g = this.add.graphics().setDepth(4);
    const a = SEAT_AREA;
    g.lineStyle(1, COLOR.line, 1)
      .strokeRect(a.x + 56, a.y + 2, a.width - 112, 18)
      .strokeRect(a.x + 16, a.y + 20, a.width - 32, a.height - 64)
      .strokeRect(a.x + 4, a.y + a.height - 44, a.width - 8, 40);
    this.view.push(g);
    this.text(a.x, a.y + a.height + 4, ["SEAT (TRAINING OUTLINE)"], COLOR.dim);
    for (let i = 0; i < SPOT_COUNT; i++) {
      const box = spotBox(i);
      this.spotRects.push(this.tapZone(box, COLOR.panel, () => this.applySeat(tapSpot(this.seat!, i))));
      this.spotTexts.push(this.centredText(box, spotLabel(i), COLOR.dim, 9));
    }
    seatTeammates(tier).forEach((who, i) => {
      const mate = this.button(teammateBox(i), teammateLabel(tier, who), COLOR.sodium, () => this.applySeat(callTeammate(this.seat!, who)));
      mate.show(false);
      this.mateButtons.push(mate);
    });
    this.refreshSeat();
  }

  private applySeat(next: SeatState): void {
    const before = this.seat;
    if (!before || this.mode !== "play" || next === before) return;
    this.seat = next;
    if (next.miss) sfx.wrong();
    else if (next.step !== before.step) sfx.saved();
    else sfx.move();
    this.refreshSeat();
    if (next.step === "done") this.finishTask("seat", next.tier, next.elapsedMs, earnedSeat(next));
  }

  private refreshSeat(): void {
    const state = this.seat;
    if (!state) return;
    this.seatGlow = spotsGlowing(state);
    this.prompt.setBlock([seatPrompt(state)], state.miss ? COLOR.sodium : COLOR.text);
    this.showClock(state.elapsedMs, state.overTime, SEAT_TIERS[state.tier].timeLimitMs);
    if (this.mode === "play" && !this.retryShown) this.setHintOnce(playHint("seat", state.step));
    for (let i = 0; i < SPOT_COUNT; i++) {
      const box = spotBox(i);
      const placed = state.placed.includes(i);
      const glowing = !placed && this.seatGlow && state.required.includes(i);
      this.spotRects[i]!.setFillStyle(placed ? COLOR.red : COLOR.panel)
        .setStrokeStyle(glowing ? 2 : 1, glowing ? COLOR.sodium : COLOR.line);
      const label = placed ? SAFE_FLAG : spotLabel(i);
      this.spotTexts[i]!.setX(box.x + Math.round((box.width - textWidth(label)) / 2));
      this.spotTexts[i]!.setBlock([label], placed ? COLOR.text : glowing ? COLOR.sodium : COLOR.dim);
    }
    for (const mate of this.mateButtons) mate.show(state.step === "call");
  }

  // ------------------------------------------------------------------ AVIONICS

  private startAvionicsTask(tier: Tier): void {
    this.clearView();
    this.avionics = startAvionics(tier);
    this.playFrame("avionics", tier);
    // A generic equipment rack. Not a real bay, unit or connector.
    const frame = this.add.graphics().setDepth(4);
    frame.lineStyle(1, COLOR.line, 1).strokeRect(RACK_FRAME.x, RACK_FRAME.y, RACK_FRAME.width, RACK_FRAME.height);
    this.view.push(frame);
    this.text(RACK_FRAME.x, RACK_FRAME.y + RACK_FRAME.height + 4, ["RACK (TRAINING OUTLINE)"], COLOR.dim);
    for (let i = 0; i < BOX_COUNT; i++) {
      const box = rackBox(i);
      this.rackRects.push(this.tapZone(box, COLOR.panel, () => {
        const state = this.avionics!;
        this.applyAvionics(state.step === "fit" ? fitSlot(state, i) : tapRackBox(state, i));
      }));
      const label = new PixelBlock(this, box.x + 6, box.y + 6).setDepth(9);
      this.view.push(label);
      this.rackTexts.push(label);
    }
    if (AVIONICS_TIERS[tier].swap) {
      this.text(SPARE_BOX.x, SPARE_BOX.y - 10, ["CART"], COLOR.dim);
      this.text(TEST_BAR.x, TEST_BAR.y - 10, [TEST_LABEL], COLOR.dim);
      this.cartRect = this.tapZone(SPARE_BOX, COLOR.panel, () => this.applyAvionics(takeSpare(this.avionics!)));
      this.cartText = this.centredText(SPARE_BOX, SPARE_LABEL, COLOR.text, 9, 20);
      this.restartButton = this.button(RESTART_BUTTON, RESTART_LABEL, COLOR.sodium, () => this.applyAvionics(restart(this.avionics!)));
      this.restartButton.show(false);
    }
    this.avionicsArt = this.add.graphics().setDepth(11);
    this.view.push(this.avionicsArt);
    this.refreshAvionics();
  }

  private applyAvionics(next: AvionicsState): void {
    const before = this.avionics;
    if (!before || this.mode !== "play" || next === before) return;
    this.avionics = next;
    if (next.miss) sfx.wrong();
    else if (next.step !== before.step) sfx.move();
    this.refreshAvionics();
    if (next.step === "done") this.finishTask("avionics", next.tier, next.elapsedMs, earnedAvionics(next));
  }

  /** Boxes, cart and restart: these change only on taps and step changes. */
  private refreshAvionics(): void {
    const state = this.avionics;
    if (!state) return;
    this.prompt.setBlock([avionicsPrompt(state)], state.miss ? COLOR.sodium : COLOR.text);
    if (this.mode === "play" && !this.retryShown) this.setHintOnce(playHint("avionics", state.step));
    for (let i = 0; i < BOX_COUNT; i++) {
      const empty = slotEmpty(state, i);
      const spare = slotHasSpare(state, i);
      const target = empty && state.step === "fit";
      this.rackRects[i]!.setFillStyle(empty ? COLOR.bg : COLOR.panel).setStrokeStyle(target ? 2 : 1, target ? COLOR.sodium : COLOR.line);
      this.rackTexts[i]!.setBlock([empty ? EMPTY_LABEL : spare ? NEW_LABEL : boxLabel(i)], empty ? COLOR.dim : spare ? COLOR.green : COLOR.text);
    }
    if (this.cartRect && this.cartText) {
      const full = state.step === "find" || state.step === "spare";
      const held = state.step === "fit";
      const lit = state.step === "spare" || held;
      this.cartRect.setFillStyle(full || held ? COLOR.panel : COLOR.bg).setStrokeStyle(lit ? 2 : 1, lit ? COLOR.sodium : COLOR.line);
      const label = held ? "IN HAND" : SPARE_LABEL;
      this.cartText.setX(SPARE_BOX.x + Math.round((SPARE_BOX.width - textWidth(label)) / 2));
      this.cartText.setBlock([label], held ? COLOR.sodium : COLOR.text);
      this.cartText.setVisible(full || held);
    }
    this.restartButton?.show(state.step === "restart");
    this.paintAvionics();
  }

  /** Status lights, the self-test bar and the clock: repainted every frame. */
  private paintAvionics(): void {
    const state = this.avionics;
    const g = this.avionicsArt;
    if (!state || !g) return;
    g.clear();
    for (let i = 0; i < BOX_COUNT; i++) {
      if (slotEmpty(state, i)) continue;
      const box = rackBox(i);
      // An intermittent fault looks normal between flickers: green, like every other light.
      const color = lightRed(state, i) ? COLOR.red : COLOR.green;
      g.fillStyle(color, 1).fillCircle(box.x + box.width - 12, box.y + box.height - 12, 5);
    }
    if (AVIONICS_TIERS[state.tier].swap) {
      g.lineStyle(1, COLOR.dim, 1).strokeRect(TEST_BAR.x, TEST_BAR.y, TEST_BAR.width, TEST_BAR.height);
      const fill = Math.round((TEST_BAR.width - 2) * state.testMs / TEST_MS);
      if (fill > 0) g.fillStyle(COLOR.green, 1).fillRect(TEST_BAR.x + 1, TEST_BAR.y + 1, fill, TEST_BAR.height - 2);
    }
    this.showClock(state.elapsedMs, state.overTime, AVIONICS_TIERS[state.tier].timeLimitMs);
  }

  // ------------------------------------------------------------------ frame and keys

  update(_time: number, delta: number): void {
    if (this.mode !== "play") return;
    if (this.gen) {
      this.gen = tickGenerator(this.gen, delta, this.holding);
      this.drawGenerator();
      this.checkOverTime(this.gen.overTime);
      if (this.gen.step === "done") this.finishTask("generator", this.gen.tier, this.gen.elapsedMs, earnedTier(this.gen));
    } else if (this.fuel) {
      this.fuel = tickFuel(this.fuel, delta);
      this.paintFuel();
      this.checkOverTime(this.fuel.overTime);
    } else if (this.seat) {
      this.seat = tickSeat(this.seat, delta);
      // Gold: redraw the spots only when the glow switches on or off.
      if (spotsGlowing(this.seat) !== this.seatGlow) this.refreshSeat();
      else this.showClock(this.seat.elapsedMs, this.seat.overTime, SEAT_TIERS[this.seat.tier].timeLimitMs);
      this.checkOverTime(this.seat.overTime);
    } else if (this.avionics) {
      const before = this.avionics.step;
      this.avionics = tickAvionics(this.avionics, delta);
      if (this.avionics.step !== before) this.refreshAvionics();
      else this.paintAvionics();
      this.checkOverTime(this.avionics.overTime);
      if (this.avionics.step === "done") this.finishTask("avionics", this.avionics.tier, this.avionics.elapsedMs, earnedAvionics(this.avionics));
    }
  }

  private onKey(event: KeyboardEvent): void {
    const playing = this.mode === "play";
    if (event.repeat && !(playing && this.gen)) return;
    if (isBack(event)) {
      if (this.asStep) this.leaveStep(this.mode === "result");
      else if (this.mode === "board") this.exit();
      else this.showBoard();
      return;
    }
    if (!playing) {
      this.controls.handleKey(event);
      return;
    }
    const key = event.key.toLowerCase();
    if (key === "t" && this.retryShown && this.active) {
      const tier = this.gen?.tier ?? this.fuel?.tier ?? this.seat?.tier ?? this.avionics?.tier;
      if (tier) this.startTask(this.active, tier);
      return;
    }
    const digit = /^[1-9]$/.test(event.key) ? Number(event.key) - 1 : -1;
    if (this.gen) {
      if (event.key === "ArrowRight") this.moveCartTo(this.gen.cartX + CART_STEP);
      else if (event.key === "ArrowLeft") this.moveCartTo(this.gen.cartX - CART_STEP);
      else if (isConfirm(event) && this.gen.step === "power") this.holding = true;
    } else if (this.fuel) {
      if (this.fuel.step === "find" && digit >= 0) this.applyFuel(listen(this.fuel, digit));
      else if (this.fuel.step === "find" && isConfirm(event)) this.applyFuel(flagPump(this.fuel));
      else if (this.fuel.step === "gauge" && digit >= 0) this.applyFuel(pickGauge(this.fuel, digit));
    } else if (this.seat) {
      if (digit < 0) return;
      if (this.seat.step === "flags") this.applySeat(tapSpot(this.seat, digit));
      else {
        const who = seatTeammates(this.seat.tier)[digit];
        if (who) this.applySeat(callTeammate(this.seat, who));
      }
    } else if (this.avionics) {
      if (this.avionics.step === "find" && digit >= 0) this.applyAvionics(tapRackBox(this.avionics, digit));
      else if (this.avionics.step === "fit" && digit >= 0) this.applyAvionics(fitSlot(this.avionics, digit));
      else if (key === "s") this.applyAvionics(takeSpare(this.avionics));
      else if (key === "r") this.applyAvionics(restart(this.avionics));
    }
  }
}
