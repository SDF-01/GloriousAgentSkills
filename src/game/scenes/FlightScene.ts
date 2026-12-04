import Phaser from "phaser";
import { flightSecondsForFuel } from "../../rules/fuel.ts";
import { music } from "../../audio/music.ts";
import { sfx } from "../../audio/sfx.ts";
import {
  cameraY,
  createArcadeFlight,
  FIELD_W,
  stepFlight,
  throttleDetent,
  VIEW_DEPTH,
  type FlightRound,
  type FlightState,
  type FlightStick,
  type FlightVec,
} from "../../rules/flight.ts";
import { getAircraftState, patchAircraftState } from "../aircraft-state.ts";
import { HudOverlay } from "../hud/overlay.ts";
import { GLASS, glassPanel } from "../hud-kit.ts";
import { toArcadeHudSnapshot } from "../hud/snapshot.ts";
import { focusGame, PixelBlock, textWidth } from "../pixel-text.ts";
import { FLIGHT_TOUCH_BUTTONS, SKIP_FLIGHT_BUTTON, touchCode } from "../flight-touch.ts";
import { blockInput } from "../input-lock.ts";
import { fitArtwork } from "../screen-layout.ts";
import { getAirframeId, getRunResult, setFlightReport } from "../session.ts";
import { COLOR, VIEW } from "../theme.ts";
import { HeldKeys } from "../held-keys.ts";
import { PAUSE_LABEL_LINES } from "../hud/controls-copy.ts";
import { flightFailBanner, flightRetryCue } from "../flight-outcome.ts";

/** Smaller jet so more of the 1942 playfield stays readable (Mackey 11-13). */
const JET_SCALE = 0.14;
/** Target on-screen size for F-15EX pack art (textures are 256px). */
const F15_JET_PX = 58;
const F15_ENEMY_PX = 38;
const NOSE_UP = -90;
const COUNTRY_KEY = "f2-country";
const COUNTRY_COPIES = 3;
const CLAW_KEY = "claw-large";
/** World Y of the bottom edge of the first countryside strip. */
const MAP_ORIGIN = 100;

/** Inbound bandit silhouettes from the mission enemy pack (*_down = nose toward player). */
const F15_ENEMY_KEYS = [
  "f15-enemy-j11",
  "f15-enemy-su30",
  "f15-enemy-su35",
  "f15-enemy-mig29",
  "f15-enemy-j16",
  "f15-enemy-j20",
  "f15-enemy-ucav",
] as const;

const F15_FIGHTER_KEYS = [
  "f15-enemy-j11",
  "f15-enemy-su30",
  "f15-enemy-su35",
  "f15-enemy-mig29",
  "f15-enemy-j16",
  "f15-enemy-j20",
] as const;

const F15_ENEMY_FILES: Record<(typeof F15_ENEMY_KEYS)[number], string> = {
  "f15-enemy-j11": "enemies/j11_inspired/j11_inspired_down.png",
  "f15-enemy-su30": "enemies/su30_inspired/su30_inspired_down.png",
  "f15-enemy-su35": "enemies/su35_inspired/su35_inspired_down.png",
  "f15-enemy-mig29": "enemies/mig29_inspired/mig29_inspired_down.png",
  "f15-enemy-j16": "enemies/j16_inspired/j16_inspired_down.png",
  "f15-enemy-j20": "enemies/j20_inspired/j20_inspired_down.png",
  "f15-enemy-ucav": "enemies/ucav_inspired/ucav_inspired_down.png",
};

export class FlightScene extends Phaser.Scene {
  private state: FlightState = createArcadeFlight();
  private lever = 0;
  private pitchCommand = 0;
  private bankCommand = 0;
  private ending = 0;
  private finished = false;
  private paused = false;
  private held = new HeldKeys();
  private flarePulse = false;
  private country: Phaser.GameObjects.Image[] = [];
  private claw?: Phaser.GameObjects.Image;
  private useClaw = false;
  private mapWorldH = 1;
  private mapScreenH = 1;
  private props!: Phaser.GameObjects.Graphics;
  private shots!: Phaser.GameObjects.Graphics;
  private jet!: Phaser.GameObjects.Image;
  private exhaust!: Phaser.GameObjects.Image;
  private damage!: Phaser.GameObjects.Image;
  private jetR?: Phaser.GameObjects.Image;
  private damageR?: Phaser.GameObjects.Image;
  private hud!: PixelBlock;
  private warn!: PixelBlock;
  private pauseLabel?: PixelBlock;
  private overlay?: HudOverlay;
  private missileSprites = new Map<number, Phaser.GameObjects.Image>();
  private bandits = new Map<string, Phaser.GameObjects.Image>();
  private booms: Phaser.GameObjects.Image[] = [];
  private seenDead = new Set<string>();
  private playerBoom = false;
  private useF15 = false;
  private jetScale = JET_SCALE;
  private exhaustScale = 0.7;
  private enemyRoster: string[] = [];
  private fighterRoster: string[] = [];
  private pointMark!: Phaser.GameObjects.Graphics;
  private pointLocked: boolean | null = null;
  private turretSprites = new Map<string, Phaser.GameObjects.Image>();
  private flames: Phaser.GameObjects.Image[] = [];
  private smokePool!: ImagePool;
  private streakPool!: ImagePool;
  private plume!: Phaser.GameObjects.Graphics;
  private burstPool!: ImagePool;
  private rollReady = new Set<string>();
  private tracerSprites = new Map<number, Phaser.GameObjects.Image>();
  /** Capture takes: stay alive and clear bandits for trailer footage. */
  private trailerCapture = false;
  /** Rising-edge SFX so hold-to-fire does not spam the bed every frame. */
  private gunSfxLatched = false;
  private missileSfxLatched = false;
  private flareSfxLatched = false;

  constructor() {
    super("flight");
  }

  preload(): void {
    const root = `${import.meta.env.BASE_URL}flight2d/`;
    const files: Record<string, string> = {
      "f2-jet": "jet.png",
      "f2-bandit": "bandit.png",
      "f2-exhaust-1": "exhaust-1.png",
      "f2-exhaust-2": "exhaust-2.png",
      "f2-round": "round.png",
      "f2-missile": "missile.png",
      "f2-flare": "flare-1.png",
      "f2-damage-1": "damage-1.png",
      "f2-damage-2": "damage-2.png",
      "f2-damage-3": "damage-3.png",
      [COUNTRY_KEY]: "countryside.jpg",
    };
    for (const [key, file] of Object.entries(files)) this.load.image(key, `${root}${file}`);
    for (let frame = 1; frame <= 8; frame += 1) this.load.image(`f2-boom-${frame}`, `${root}boom-${frame}.png`);

    const airId = getAirframeId(this.game.registry)
      ?? getAircraftState(this.game.registry)?.airframeId
      ?? getRunResult(this.game.registry)?.airframeId
      ?? "";
    if (airId === "f15ex") {
      const pack = `${import.meta.env.BASE_URL}airpower/f15ex/flight`;
      const mapRoot = `${import.meta.env.BASE_URL}airpower/f15ex/map`;
      const mission = `${import.meta.env.BASE_URL}airpower/f15ex/mission`;
      const ordnance = `${import.meta.env.BASE_URL}airpower/f15ex/ordnance`;
      this.load.image("f15-level", `${pack}/aircraft/attitudes/f15ex_level.png`);
      this.load.image("f15-bank-l30", `${pack}/aircraft/attitudes/f15ex_bank_left_30.png`);
      this.load.image("f15-bank-l45", `${pack}/aircraft/attitudes/f15ex_bank_left_45.png`);
      this.load.image("f15-bank-r30", `${pack}/aircraft/attitudes/f15ex_bank_right_30.png`);
      this.load.image("f15-bank-r45", `${pack}/aircraft/attitudes/f15ex_bank_right_45.png`);
      this.load.image("f15-dmg-light", `${pack}/aircraft/damage/f15ex_light.png`);
      this.load.image("f15-dmg-mod", `${pack}/aircraft/damage/f15ex_moderate.png`);
      this.load.image("f15-dmg-crit", `${pack}/aircraft/damage/f15ex_critical.png`);
      // Attitude strips and the fused engine/smoke sheets are not drawn. They used to
      // upload on every flight and never reach the screen.
      this.load.image("f15-boom-sm", `${pack}/effects/explosions/explosion_small.png`);
      this.load.image("f15-boom-lg", `${pack}/effects/explosions/explosion_large.png`);
      this.load.image("f15-msl", `${pack}/effects/projectiles/missile.png`);
      this.load.image("f15-tracer-1", `${pack}/effects/projectiles/tracer_01.png`);
      this.load.image("f15-tracer-2", `${pack}/effects/projectiles/tracer_02.png`);
      this.load.image(CLAW_KEY, `${mapRoot}/claw_islands_1920x3456.webp`);
      for (const [key, file] of Object.entries(F15_ENEMY_FILES)) {
        this.load.image(key, `${mission}/${file}`);
      }
      this.load.image("f15-aim9x", `${ordnance}/flight/aim9x_north.png`);
      this.load.image("f15-aim120", `${ordnance}/flight/aim120_north.png`);
      this.load.image("f15-hud-9x", `${ordnance}/hud/aim9x.png`);
      this.load.image("f15-hud-120", `${ordnance}/hud/aim120.png`);
      this.load.image("f15-hud-gun", `${ordnance}/hud/gun_ammo.png`);
    }
  }

  create(): void {
    focusGame(this);
    if (!getRunResult(this.game.registry)) {
      this.scene.start("attract");
      return;
    }
    music.play("fight");
    this.game.canvas.style.position = "";
    this.game.canvas.style.zIndex = "";
    const aircraft = getAircraftState(this.game.registry);
    const airId = getAirframeId(this.game.registry) ?? aircraft?.airframeId ?? "";
    this.useF15 = airId === "f15ex" && this.textures.exists("f15-level");
    this.useClaw = this.useF15 && this.textures.exists(CLAW_KEY);
    this.cameras.main.setBackgroundColor(this.useF15 ? "#0a3a6e" : "#16341f");
    this.enemyRoster = F15_ENEMY_KEYS.filter((key) => this.textures.exists(key));
    this.fighterRoster = F15_FIGHTER_KEYS.filter((key) => this.textures.exists(key));
    const teaser = aircraft?.teaserFlight === true || aircraft?.tutorialBeat === "teaser";
    // Trailer takes only. Production play leaves this false, so applyTrailerCapture never runs.
    const capture = new URLSearchParams(window.location.search).get("capture");
    this.trailerCapture = capture === "flight" || capture === "flight-teaser";
    const flightSeconds = teaser ? undefined : flightSecondsForFuel(aircraft?.fuel);
    if (aircraft && aircraft.fuel !== null && !teaser) patchAircraftState(this.game.registry, { fuel: null });
    this.state = createArcadeFlight({
      teaser,
      flightSeconds,
      aim9x: this.trailerCapture ? 8 : aircraft?.aim9x ?? 2,
      aim120: this.trailerCapture ? 12 : aircraft?.aim120 ?? 4,
    });
    if (this.trailerCapture) {
      this.state.gunRounds = 999;
      this.state.flares = 20;
      this.state.damage = 0;
      this.state.fail = null;
    }
    this.lever = 0;
    this.pitchCommand = 0;
    this.bankCommand = 0;
    this.ending = 0;
    this.finished = false;
    this.paused = false;
    this.held.clear();
    this.flarePulse = false;
    this.bandits.clear();
    this.missileSprites.clear();
    this.booms = [];
    this.seenDead.clear();
    this.playerBoom = false;
    this.country = [];
    this.claw = undefined;
    soften(this, [
      "f2-jet",
      "f2-bandit",
      "f2-exhaust-1",
      "f2-exhaust-2",
      "f2-round",
      "f2-missile",
      "f2-flare",
      "f2-damage-1",
      "f2-damage-2",
      "f2-damage-3",
      COUNTRY_KEY,
      CLAW_KEY,
      // Keep F-15 aircraft on NEAREST so the single attitude still stays crisp (not fused/blurred).
      "f15-aim9x",
      "f15-aim120",
      "f15-tracer-1",
      "f15-tracer-2",
      "f15-boom-sm",
      "f15-boom-lg",
      ...F15_ENEMY_KEYS,
    ]);
    for (const key of ["f15-level", "f15-bank-l30", "f15-bank-l45", "f15-bank-r30", "f15-bank-r45", "f15-dmg-light", "f15-dmg-mod", "f15-dmg-crit"] as const) {
      if (this.textures.exists(key)) this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    if (this.useClaw) this.layoutClaw();
    else this.layoutCountry();
    this.props = this.add.graphics().setDepth(3);
    this.shots = this.add.graphics().setDepth(4);
    this.plume = this.add.graphics().setDepth(5);
    this.prepareBillboards();
    const jetKey = this.useF15 ? "f15-level" : "f2-jet";
    this.jet = this.add.image(0, 0, jetKey).setDepth(6);
    this.jetScale = this.useF15
      ? fitArtwork(this.jet.width, this.jet.height, F15_JET_PX, F15_JET_PX)
      : JET_SCALE;
    this.jet.setScale(this.jetScale).setAngle(this.useF15 ? 0 : NOSE_UP);
    if (this.useF15) {
      this.jetR = this.add.image(0, 0, jetKey).setDepth(6);
    }

    // F-15 pack "engine" art is full rear fuselage/nozzles, not flame-only. Drawing it
    // on top of the jet fuses two airframes. Keep exhaust for legacy f2 only.
    this.exhaust = this.add.image(0, 0, "f2-exhaust-1").setDepth(5);
    this.exhaustScale = 0.7;
    this.exhaust.setScale(this.exhaustScale).setAngle(90);
    this.exhaust.setVisible(!this.useF15);

    const dmgKey = this.useF15 && this.textures.exists("f15-dmg-light") ? "f15-dmg-light" : "f2-damage-1";
    this.damage = this.add.image(0, 0, dmgKey).setScale(this.jetScale).setAngle(this.useF15 ? 0 : NOSE_UP).setDepth(7).setVisible(false);
    if (this.useF15) this.damageR = this.add.image(0, 0, dmgKey).setDepth(7).setVisible(false);
    this.hud = new PixelBlock(this, 8, 6).setDepth(8).setVisible(!this.useF15);
    this.warn = new PixelBlock(this, 8, 28).setDepth(8).setVisible(!this.useF15);
    if (this.useF15) {
      this.overlay?.dispose();
      const parent = this.game.canvas.parentElement;
      if (parent) {
        // Clear any leaked HUD canvases from a prior flight that skipped shutdown.
        parent.querySelectorAll("canvas.hud-overlay").forEach((node) => node.remove());
        this.overlay = new HudOverlay(parent);
        this.overlay.resize(parent.getBoundingClientRect());
        const iconOf = (key: string): CanvasImageSource | undefined => {
          if (!this.textures.exists(key)) return undefined;
          return this.textures.get(key).getSourceImage() as CanvasImageSource;
        };
        this.overlay.setIcons({
          aim9x: iconOf("f15-hud-9x"),
          aim120: iconOf("f15-hud-120"),
          gun: iconOf("f15-hud-gun"),
        });
      }
    }
    const onKeyDown = (event: KeyboardEvent) => this.onKey(event, true);
    const onKeyUp = (event: KeyboardEvent) => this.onKey(event, false);
    // Keyups never arrive after the window loses focus, so held keys would stick.
    const releaseAll = () => this.held.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseAll);
    document.addEventListener("visibilitychange", releaseAll);
    const teardown = () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", releaseAll);
      document.removeEventListener("visibilitychange", releaseAll);
      this.overlay?.dispose();
      this.overlay = undefined;
    };
    this.events.once("shutdown", teardown);
    this.events.once("destroy", teardown);
    this.addTouchControls(teaser);
  }

  /** On-screen controls (see flight-touch.ts): hold to steer or fire; tap to flare. */
  private addTouchControls(teaser: boolean): void {
    // Steer with one finger while firing with another.
    this.input.addPointer(2);
    for (const button of FLIGHT_TOUCH_BUTTONS) {
      const frame = this.add.graphics().setDepth(20);
      const paint = (held: boolean) => {
        frame.clear();
        glassPanel(frame, button.x, button.y, button.width, button.height, {
          alpha: held ? 0.9 : 0.62,
          edge: held ? GLASS.cyan : GLASS.edgeLite,
          edgeWidth: held ? 1.6 : 1,
          ticks: true,
        });
      };
      paint(false);
      const label = new PixelBlock(this, button.x, button.y + Math.floor((button.height - 7) / 2)).setDepth(21).setBold();
      label.setBlock([button.label], COLOR.text);
      label.setX(button.x + Math.round((button.width - textWidth(button.label)) / 2));
      const zone = this.add.zone(button.x, button.y, button.width, button.height)
        .setOrigin(0, 0).setDepth(22).setInteractive();
      const code = touchCode(button);
      zone.on("pointerdown", () => {
        paint(true);
        if (button.key) this.held.press(button.key, code);
        else this.flarePulse = true;
      });
      const release = () => {
        paint(false);
        if (button.key) this.held.release(button.key, code);
      };
      zone.on("pointerup", release);
      zone.on("pointerout", release);
    }
    if (!teaser) return;
    const skip = SKIP_FLIGHT_BUTTON;
    const frame = this.add.graphics().setDepth(20);
    glassPanel(frame, skip.x, skip.y, skip.width, skip.height, { alpha: 0.8, edge: GLASS.edgeLite, ticks: true });
    const label = new PixelBlock(this, skip.x + Math.round((skip.width - textWidth(skip.label)) / 2), skip.y + 7).setDepth(21).setBold();
    label.setBlock([skip.label], COLOR.text);
    this.add.zone(skip.x, skip.y, skip.width, skip.height)
      .setOrigin(0, 0).setDepth(22).setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.skipTeaser());
  }

  /** The teaser is optional: end it as if it ran out, and recover to the hangar. */
  private skipTeaser(): void {
    if (this.finished || !this.state.teaser) return;
    this.finish();
  }

  update(_time: number, delta: number): void {
    if (this.finished || !this.jet) return;
    const dt = Math.min(0.05, delta / 1000);
    if (!this.paused && dt > 0) {
      const throttleUp = this.holding("e", "E", "KeyE");
      const throttleDown = this.holding("q", "Q", "KeyQ");
      if (throttleUp !== throttleDown) {
        const rate = 0.75 * dt;
        this.lever = throttleUp ? Math.min(1, this.lever + rate) : Math.max(-1, this.lever - rate);
      } else if (!throttleUp) {
        this.lever = throttleDetent(this.lever);
      }
      this.pitchCommand = easeAxis(this.pitchCommand, this.pitchTarget(), dt);
      this.bankCommand = easeAxis(this.bankCommand, this.bankTarget(), dt);
      if (this.state.phase === "flying") {
        const stick = this.stick();
        this.noteCombatSfx(stick);
        this.state = stepFlight(this.state, stick, dt);
        this.flarePulse = false;
        if (this.trailerCapture) this.applyTrailerCapture(dt);
      } else if (this.trailerCapture) {
        // Never end a capture take on death / fail; keep the hero jet flying.
        this.state.phase = "flying";
        this.state.fail = null;
        this.state.damage = 0;
        this.ending = 0;
        this.applyTrailerCapture(dt);
      } else {
        this.ending += dt;
        if (this.ending >= 1.15) {
          this.finish();
          return;
        }
      }
    }
    this.paint();
  }

  /** Trailer staging: immortal player, enemies melt under fire / auto-clear. */
  private applyTrailerCapture(dt: number): void {
    this.state.damage = 0;
    this.state.fail = null;
    this.state.inbound = null;
    this.state.gunRounds = Math.max(this.state.gunRounds, 200);
    this.state.missiles = Math.max(this.state.missiles, 2);
    this.state.aim9x = Math.max(this.state.aim9x, 2);
    this.state.flares = Math.max(this.state.flares, 4);
    // Soft-clear hostiles so the take shows kills, not a player death.
    for (const craft of this.state.traffic) {
      if (!craft.alive) continue;
      craft.health -= 28 * dt;
      if (craft.health <= 0) craft.alive = false;
    }
    this.state.flying = this.state.flying.filter((shot) => shot.team !== "hostile");
  }

  private paint(): void {
    const camera = cameraY(this.state);
    this.paintGround(camera);
    this.paintProps(camera);
    this.paintShots(camera);
    this.paintCraft(camera);
    this.paintHud();
  }

  private layoutCountry(): void {
    const source = this.textures.get(COUNTRY_KEY).getSourceImage();
    const width = source.width || 1;
    const height = source.height || 1;
    this.mapWorldH = height * (FIELD_W / width);
    this.mapScreenH = (this.mapWorldH / VIEW_DEPTH) * (VIEW.height - 16);
    for (let copy = 0; copy < COUNTRY_COPIES; copy += 1) {
      const image = this.add.image(0, 0, COUNTRY_KEY);
      image.setOrigin(0, 0);
      image.setDisplaySize(VIEW.width, this.mapScreenH);
      image.setDepth(0);
      this.country.push(image);
    }
  }

  /** Claw Islands large scroll: northbound travel starts near the bottom of the art. */
  private layoutClaw(): void {
    const source = this.textures.get(CLAW_KEY).getSourceImage();
    const width = source.width || 1;
    const height = source.height || 1;
    this.mapWorldH = height * (FIELD_W / width);
    this.mapScreenH = (this.mapWorldH / VIEW_DEPTH) * (VIEW.height - 16);
    this.claw = this.add.image(0, 0, CLAW_KEY).setOrigin(0, 0).setDepth(0);
    this.claw.setDisplaySize(VIEW.width, this.mapScreenH);
  }

  private paintGround(camera: number): void {
    if (this.useClaw && this.claw) {
      // Map image top is high world Y; bottom of art sits at MAP_ORIGIN.
      const bottomWorld = MAP_ORIGIN;
      const topWorld = MAP_ORIGIN + this.mapWorldH;
      const screenTop = project(0, topWorld, camera).y;
      this.claw.setPosition(0, screenTop);
      this.claw.setVisible(screenTop < VIEW.height && screenTop + this.mapScreenH > 0);
      // Soft clamp: if camera runs past the top of the map, keep the edge framed.
      if (camera > topWorld - VIEW_DEPTH * 0.35) {
        const locked = project(0, topWorld, topWorld - VIEW_DEPTH * 0.35).y;
        this.claw.setY(locked);
      }
      void bottomWorld;
      return;
    }
    const span = this.mapWorldH;
    if (span <= 0 || this.country.length === 0) return;
    const first = Math.floor((camera - MAP_ORIGIN - 40) / span);
    for (let slot = 0; slot < this.country.length; slot += 1) {
      const tile = first + slot;
      const topWorld = MAP_ORIGIN + (tile + 1) * span;
      const screenY = project(0, topWorld, camera).y;
      const image = this.country[slot];
      if (!image) continue;
      image.setPosition(0, screenY);
      image.setVisible(screenY < VIEW.height && screenY + this.mapScreenH > 0);
    }
  }

  /**
   * Point, turrets, streaks, smoke and the plume used to clear() a Graphics object
   * and rebuild it every frame. The marks are drawn once and moved; shots come from pools.
   */
  private prepareBillboards(): void {
    this.pointMark = this.add.graphics().setDepth(3).setVisible(false);
    const dot = this.textures.exists("flight-dot") ? "flight-dot" : this.makeDot("flight-dot");
    const streak = this.textures.exists("flight-streak") ? "flight-streak" : this.makeStreak();
    this.smokePool = new ImagePool(this, dot, 4);
    this.streakPool = new ImagePool(this, streak, 4);
    this.burstPool = new ImagePool(this, dot, 4);
    for (let i = 0; i < 2; i += 1) {
      const flame = this.add.image(0, 0, dot).setDepth(5).setVisible(false).setTint(0xff8a1a);
      this.flames.push(flame);
    }
  }

  private makeDot(key: string): string {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture(key, 16, 16);
    g.destroy();
    return key;
  }

  private makeStreak(): string {
    const key = "flight-streak";
    if (this.textures.exists(key)) return key;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 16);
    g.generateTexture(key, 4, 16);
    g.destroy();
    return key;
  }

  private paintProps(camera: number): void {
    if (!this.useF15) {
      this.props.clear();
      if (this.state.gateHealth > 0) this.paintPoint(this.state.gate, camera, this.state.lockTargetId === "point");
      for (const craft of this.state.traffic) {
        if (!craft.alive || craft.label !== "TURRET") continue;
        const point = project(craft.position.x, craft.position.y, camera);
        if (point.y < -30 || point.y > VIEW.height + 30) continue;
        const locked = this.state.lockTargetId === craft.id;
        this.props.fillStyle(0x3d4a32, 1);
        this.props.fillRect(point.x - 11, point.y - 11, 22, 22);
        this.props.fillStyle(0x1c2218, 1);
        this.props.fillRect(point.x - 2, point.y - 16, 4, 14);
        this.props.lineStyle(1, locked ? COLOR.sodium : 0x8d97a8, 1);
        this.props.strokeRect(point.x - 12, point.y - 12, 24, 24);
      }
      return;
    }
    this.placePoint(camera);
    this.placeTurrets(camera);
  }

  /** Redraw the point mark only when the lock colour changes, then move it. */
  private placePoint(camera: number): void {
    if (this.state.gateHealth <= 0) {
      this.pointMark.setVisible(false);
      return;
    }
    const locked = this.state.lockTargetId === "point";
    if (this.pointLocked !== locked) {
      this.pointLocked = locked;
      this.pointMark.clear();
      this.pointMark.fillStyle(0x6a3030, 1);
      this.pointMark.fillRect(-14, -14, 28, 28);
      this.pointMark.fillStyle(0xe6e1d6, 1);
      this.pointMark.fillRect(-8, -1, 16, 2);
      this.pointMark.fillRect(-1, -8, 2, 16);
      this.pointMark.lineStyle(2, locked ? COLOR.sodium : COLOR.red, 1);
      this.pointMark.strokeRect(-16, -16, 32, 32);
    }
    const point = project(this.state.gate.x, this.state.gate.y, camera);
    this.pointMark.setPosition(point.x, point.y);
    this.pointMark.setVisible(point.y > -40 && point.y < VIEW.height + 40);
  }

  private placeTurrets(camera: number): void {
    const live = new Set<string>();
    for (const craft of this.state.traffic) {
      if (!craft.alive || craft.label !== "TURRET") continue;
      live.add(craft.id);
      const point = project(craft.position.x, craft.position.y, camera);
      const locked = this.state.lockTargetId === craft.id;
      let sprite = this.turretSprites.get(craft.id);
      if (!sprite) {
        sprite = this.add.image(point.x, point.y, this.turretKey(locked)).setDepth(3);
        this.turretSprites.set(craft.id, sprite);
      } else if (sprite.texture.key !== this.turretKey(locked)) {
        sprite.setTexture(this.turretKey(locked));
      }
      sprite.setPosition(point.x, point.y);
      sprite.setVisible(point.y > -30 && point.y < VIEW.height + 30);
    }
    for (const [id, sprite] of this.turretSprites) {
      if (!live.has(id)) sprite.setVisible(false);
    }
  }

  private turretKey(locked: boolean): string {
    const key = locked ? "flight-turret-lock" : "flight-turret";
    if (this.textures.exists(key)) return key;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x3d4a32, 1);
    g.fillRect(4, 4, 22, 22);
    g.fillStyle(0x1c2218, 1);
    g.fillRect(13, 0, 4, 14);
    g.lineStyle(1, locked ? COLOR.sodium : 0x8d97a8, 1);
    g.strokeRect(3, 3, 24, 24);
    g.generateTexture(key, 30, 30);
    g.destroy();
    return key;
  }

  private paintPoint(gate: FlightVec, camera: number, locked: boolean): void {
    const point = project(gate.x, gate.y, camera);
    this.props.fillStyle(0x6a3030, 1);
    this.props.fillRect(point.x - 14, point.y - 14, 28, 28);
    this.props.fillStyle(0xe6e1d6, 1);
    this.props.fillRect(point.x - 8, point.y - 1, 16, 2);
    this.props.fillRect(point.x - 1, point.y - 8, 2, 16);
    this.props.lineStyle(2, locked ? COLOR.sodium : COLOR.red, 1);
    this.props.strokeRect(point.x - 16, point.y - 16, 32, 32);
  }

  private paintShots(camera: number): void {
    // Legacy jets still rebuild one Graphics list. F-15 shots are pooled images.
    if (!this.useF15) this.shots.clear();
    else {
      this.smokePool.begin();
      this.streakPool.begin();
      this.burstPool.begin();
    }
    const liveTracers = new Set<number>();
    for (const shot of this.state.tracers) {
      if (this.useF15 && this.textures.exists("f15-tracer-1")) {
        liveTracers.add(shot.id);
        this.paintTracerSprite(shot, camera);
      } else {
        streak(this.shots, shot, camera, 3, 22, 0xffe36a);
      }
    }
    for (const [id, sprite] of this.tracerSprites) {
      if (!liveTracers.has(id)) {
        sprite.destroy();
        this.tracerSprites.delete(id);
      }
    }
    const liveMissiles = new Set<number>();
    for (const shot of this.state.flying) {
      if (shot.team === "hostile") {
        if (this.useF15) this.placeStreak(shot, camera, 3, 12, COLOR.red);
        else streak(this.shots, shot, camera, 3, 12, COLOR.red);
        continue;
      }
      if (this.useF15 && (this.textures.exists("f15-aim9x") || this.textures.exists("f15-aim120"))) {
        liveMissiles.add(shot.id);
        this.paintFriendlyMissile(shot, camera);
        const point = project(shot.position.x, shot.position.y, camera);
        const puff = this.smokePool.next();
        puff.setPosition(point.x, point.y + 14).setTint(0xdce6f5).setAlpha(0.45).setDisplaySize(14, 14);
      } else {
        streak(this.shots, shot, camera, 4, 16, 0xf4f7ff);
      }
    }
    for (const [id, sprite] of this.missileSprites) {
      if (!liveMissiles.has(id)) {
        sprite.destroy();
        this.missileSprites.delete(id);
      }
    }
    for (const shot of this.state.bursts) {
      const point = project(shot.position.x, shot.position.y, camera);
      if (this.useF15) {
        const burst = this.burstPool.next();
        burst.setPosition(point.x, point.y).setTint(0xfff4c4).setAlpha(1).setDisplaySize(8, 8);
      } else {
        this.shots.fillStyle(0xfff4c4, 1);
        this.shots.fillCircle(point.x, point.y, 4);
      }
    }
    // Lock brackets + LOCK tag are drawn on the glass HUD for F-15EX.
    if (!this.useF15) this.paintLock(camera);
  }

  private paintTracerSprite(shot: FlightRound, camera: number): void {
    const key = Math.floor(shot.age * 24) % 2 === 0 && this.textures.exists("f15-tracer-2")
      ? "f15-tracer-2"
      : "f15-tracer-1";
    const point = project(shot.position.x, shot.position.y, camera);
    let sprite = this.tracerSprites.get(shot.id);
    if (!sprite) {
      sprite = this.add.image(point.x, point.y, key).setDepth(4);
      this.tracerSprites.set(shot.id, sprite);
    } else {
      sprite.setTexture(key);
    }
    sprite.setDisplaySize(4, 16);
    sprite.setPosition(point.x, point.y);
    sprite.setVisible(point.y > -40 && point.y < VIEW.height + 40);
  }

  private paintFriendlyMissile(shot: FlightRound, camera: number): void {
    let key = "f15-msl";
    if (shot.store === "aim9x" && this.textures.exists("f15-aim9x")) key = "f15-aim9x";
    else if (shot.store === "aim120" && this.textures.exists("f15-aim120")) key = "f15-aim120";
    else if (this.textures.exists("f15-aim9x")) key = "f15-aim9x";
    const point = project(shot.position.x, shot.position.y, camera);
    let sprite = this.missileSprites.get(shot.id);
    if (!sprite) {
      sprite = this.add.image(point.x, point.y, key).setDepth(4);
      this.missileSprites.set(shot.id, sprite);
    } else {
      sprite.setTexture(key);
    }
    sprite.setDisplaySize(10, 22);
    sprite.setPosition(point.x, point.y);
    sprite.setVisible(point.y > -40 && point.y < VIEW.height + 40);
  }

  private paintLock(camera: number): void {
    if (this.state.lock === "none" || !this.state.lockTargetId) return;
    const target = this.state.lockTargetId === "point"
      ? this.state.gate
      : this.state.traffic.find((craft) => craft.id === this.state.lockTargetId)?.position;
    if (!target) return;
    const point = project(target.x, target.y, camera);
    const color = this.state.lock === "locked" ? COLOR.green : COLOR.sodium;
    const span = this.state.lock === "locked" ? 18 : 14;
    this.shots.lineStyle(1, color, 1);
    this.shots.strokeRect(point.x - span, point.y - span, span * 2, span * 2);
  }

  private paintCraft(camera: number): void {
    const crashed = this.state.fail === "damage" || this.state.fail === "collision";
    const player = project(this.state.position.x, this.state.position.y, camera);
    if (crashed) this.notePlayerBoom(player);
    const tilt = NOSE_UP + this.bankCommand * 8;
    if (this.useF15) {
      const key = this.playerJetKey();
      // Damage art is a complete jet, so it replaces the base jet instead of stacking on it.
      const showDamage = this.state.damage > 0 && !crashed;
      if (key === "f15-level") {
        this.paintRolledJet(this.jet, this.jetR!, key, player.x, player.y, !crashed && !showDamage, 6);
      } else {
        // Bank stills already show attitude; use the full frame (no half-roll foreshorten).
        this.jetR?.setVisible(false);
        this.jet.setTexture(key).setOrigin(0.5, 0.5).setDepth(6)
          .setScale(this.jetScale).setPosition(player.x + this.bankCommand * 8, player.y)
          .setAngle(0).clearTint().setVisible(!crashed && !showDamage);
      }
    } else {
      this.jet.setTexture(this.playerJetKey());
      this.jet.setScale(this.jetScale);
      this.jet.setPosition(player.x, player.y);
      this.jet.setAngle(tilt);
      this.jet.setVisible(!crashed);
    }
    if (this.useF15) {
      // Nozzle sheets fuse with the jet. Draw flame-only plumes under the engines.
      this.exhaust.setVisible(false);
      this.plume.clear();
      if (!crashed && this.state.phase === "flying") this.paintAfterburnerPlume(player.x, player.y, this.state.damage > 0);
    } else {
      this.exhaust.setTexture(this.exhaustKey());
      this.exhaust.setScale(this.exhaustScale);
      this.exhaust.setAngle(90);
      this.exhaust.setPosition(player.x, player.y + 28);
      this.exhaust.setVisible(!crashed && this.state.phase === "flying");
    }
    if (this.state.damage > 0 && !crashed) {
      if (this.useF15) {
        this.paintRolledJet(this.damage, this.damageR!, this.damageKey(), player.x, player.y, true, 7);
      } else {
        this.damage.setTexture(this.damageKey());
        this.damage.setScale(this.jetScale);
        this.damage.setPosition(player.x, player.y);
        this.damage.setAngle(tilt);
        this.damage.setVisible(true);
      }
    } else {
      this.damage.setVisible(false);
      this.damageR?.setVisible(false);
    }
    this.paintBandits(camera);
    if (this.state.phase === "cleared") this.noteDeath("point", this.state.gate, camera, 0.5);
  }

  /** Flames start at the real nozzles. Offsets are art pixels from the 256px frame center (level art vs damage art). */
  private paintAfterburnerPlume(x: number, y: number, damaged: boolean): void {
    const ab = this.state.afterburner;
    const mil = this.state.throttle > -0.2;
    if (!mil && !ab) {
      for (const flame of this.flames) flame.setVisible(false);
      return;
    }
    const flicker = 0.85 + Math.sin(this.state.elapsed * 40) * 0.15;
    const length = (ab ? 26 : 12) * flicker;
    const bank = this.bankCommand;
    const amount = Math.abs(bank);
    const leftScale = bank < 0 ? 1 - amount * 0.5 : 1 - amount * 0.12;
    const rightScale = bank > 0 ? 1 - amount * 0.5 : 1 - amount * 0.12;
    const nozzles = damaged
      ? { left: -9, right: 11, y: 82 }
      : { left: -12.5, right: 10, y: 87 };
    const cx = x + bank * 8;
    const gy = y + nozzles.y * this.jetScale - 1;
    const ends = [
      { gx: cx + nozzles.left * this.jetScale * leftScale, scale: leftScale },
      { gx: cx + nozzles.right * this.jetScale * rightScale, scale: rightScale },
    ];
    for (const { gx, scale } of ends) {
      const width = (ab ? 2.6 : 1.8) * Math.max(0.6, scale);
      this.plume.fillStyle(0xfff2a8, ab ? 0.9 : 0.55);
      this.plume.fillTriangle(gx - width * 0.5, gy, gx + width * 0.5, gy, gx, gy + length * 0.4);
      this.plume.fillStyle(0xff8a1a, ab ? 0.75 : 0.4);
      this.plume.fillTriangle(gx - width, gy, gx + width, gy, gx, gy + length);
      if (ab) {
        this.plume.fillStyle(0xff3b00, 0.28);
        this.plume.fillCircle(gx, gy + length * 0.7, width * 1.2);
      }
    }
  }

  private placeStreak(shot: FlightRound, camera: number, w: number, h: number, color: number): void {
    const point = project(shot.position.x, shot.position.y, camera);
    const span = Math.hypot(shot.velocity.x, shot.velocity.y) || 1;
    const sprite = this.streakPool.next();
    sprite.setPosition(point.x, point.y).setTint(color).setAlpha(1).setDisplaySize(w, h);
    sprite.setRotation(Math.atan2(-(shot.velocity.y / span), shot.velocity.x / span) + Math.PI / 2);
  }

  /** Roll about the nose-to-tail axis: the nose stays put, the low wing foreshortens and darkens, the high wing stays wide. */
  private paintRolledJet(
    left: Phaser.GameObjects.Image,
    right: Phaser.GameObjects.Image,
    key: string,
    x: number,
    y: number,
    visible: boolean,
    depth: number,
  ): void {
    const tex = this.textures.get(key);
    if (!this.rollReady.has(key)) {
      const source = tex.getSourceImage();
      const half = Math.floor(source.width / 2);
      const height = source.height;
      if (!tex.has("roll-L")) {
        tex.add("roll-L", 0, 0, 0, half, height);
        tex.add("roll-R", 0, half, 0, source.width - half, height);
      }
      this.rollReady.add(key);
    }
    const bank = this.bankCommand;
    const amount = Math.abs(bank);
    const lowered = 1 - amount * 0.5;
    const raised = 1 - amount * 0.12;
    const leftScale = bank < 0 ? lowered : raised;
    const rightScale = bank > 0 ? lowered : raised;
    const shade = Math.round(255 * (1 - 0.42 * amount));
    const darkTint = (shade << 16) | (shade << 8) | Math.min(255, shade + 10);
    const cx = x + bank * 8;
    left.setTexture(key, "roll-L").setOrigin(1, 0.5).setDepth(depth)
      .setScale(this.jetScale * leftScale, this.jetScale).setPosition(cx, y).setAngle(0)
      .setTint(bank < 0 ? darkTint : 0xffffff).setVisible(visible);
    right.setTexture(key, "roll-R").setOrigin(0, 0.5).setDepth(depth)
      .setScale(this.jetScale * rightScale, this.jetScale).setPosition(cx, y).setAngle(0)
      .setTint(bank > 0 ? darkTint : 0xffffff).setVisible(visible);
  }

  private playerJetKey(): string {
    if (!this.useF15) return "f2-jet";
    // Use single attitude stills only. Level/turn animation strips are fused concept frames.
    if (this.bankCommand <= -0.65 && this.textures.exists("f15-bank-l45")) return "f15-bank-l45";
    if (this.bankCommand <= -0.35 && this.textures.exists("f15-bank-l30")) return "f15-bank-l30";
    if (this.bankCommand >= 0.65 && this.textures.exists("f15-bank-r45")) return "f15-bank-r45";
    if (this.bankCommand >= 0.35 && this.textures.exists("f15-bank-r30")) return "f15-bank-r30";
    return "f15-level";
  }

  private exhaustKey(): string {
    return Math.floor(this.state.elapsed * 16) % 2 === 0 ? "f2-exhaust-1" : "f2-exhaust-2";
  }

  private damageKey(): string {
    // damage is 0-100 in staged inbound chunks; match light / mod / critical art.
    if (!this.useF15) {
      if (this.state.damage >= 75) return "f2-damage-3";
      if (this.state.damage >= 40) return "f2-damage-2";
      return "f2-damage-1";
    }
    if (this.state.damage >= 75) return "f15-dmg-crit";
    if (this.state.damage >= 40) return "f15-dmg-mod";
    return "f15-dmg-light";
  }

  private paintBandits(camera: number): void {
    const live = new Set<string>();
    for (const craft of this.state.traffic) {
      if (!craft.alive) {
        this.noteDeath(craft.id, craft.position, camera, craft.label === "TURRET" ? 0.3 : 0.34);
        continue;
      }
      if (craft.label === "TURRET") continue;
      live.add(craft.id);
      const sprite = this.banditSprite(craft.id);
      const point = project(craft.position.x, craft.position.y, camera);
      sprite.setPosition(point.x, point.y);
      sprite.setVisible(point.y > -50 && point.y < VIEW.height + 50);
    }
    for (const [id, sprite] of this.bandits) {
      if (!live.has(id)) sprite.setVisible(false);
    }
  }

  private notePlayerBoom(point: { x: number; y: number }): void {
    if (this.playerBoom) return;
    this.playerBoom = true;
    sfx.wrong();
    this.playBoom(point.x, point.y, 0.55);
  }

  private noteDeath(id: string, position: FlightVec, camera: number, scale: number): void {
    if (this.seenDead.has(id)) return;
    this.seenDead.add(id);
    const point = project(position.x, position.y, camera);
    sfx.warning();
    this.playBoom(point.x, point.y, scale);
  }

  /** Lock chirps / flare pop once per press; hangar already uses these tones. */
  private noteCombatSfx(stick: FlightStick): void {
    if (stick.fireGun && !this.gunSfxLatched) {
      this.gunSfxLatched = true;
      sfx.move();
    } else if (!stick.fireGun) {
      this.gunSfxLatched = false;
    }
    if (stick.fireMissile && !this.missileSfxLatched) {
      this.missileSfxLatched = true;
      sfx.launch();
    } else if (!stick.fireMissile) {
      this.missileSfxLatched = false;
    }
    if (stick.flare && !this.flareSfxLatched) {
      this.flareSfxLatched = true;
      sfx.confirm();
    } else if (!stick.flare) {
      this.flareSfxLatched = false;
    }
  }

  private playBoom(x: number, y: number, scale: number): void {
    if (this.useF15 && this.textures.exists("f15-boom-lg")) {
      const px = Math.round(36 * scale / 0.34);
      const boom = this.add.image(x, y, "f15-boom-sm").setDepth(7);
      boom.setDisplaySize(px, px);
      this.booms.push(boom);
      this.time.delayedCall(90, () => {
        boom.setTexture("f15-boom-lg");
        boom.setDisplaySize(px, px);
      });
      this.time.delayedCall(420, () => boom.destroy());
      return;
    }
    const boom = this.add.image(x, y, "f2-boom-2").setScale(scale).setDepth(7);
    this.booms.push(boom);
    this.time.delayedCall(70, () => boom.setTexture("f2-boom-4"));
    this.time.delayedCall(140, () => boom.setTexture("f2-boom-6"));
    this.time.delayedCall(220, () => boom.setTexture("f2-boom-8"));
    this.time.delayedCall(420, () => boom.destroy());
  }

  private banditSprite(id: string): Phaser.GameObjects.Image {
    const existing = this.bandits.get(id);
    if (existing) return existing;
    const craft = this.state.traffic.find((item) => item.id === id);
    const drone = craft?.label === "DRONE";
    const roster = drone
      ? this.enemyRoster.filter((key) => key.includes("ucav"))
      : this.fighterRoster.length > 0
        ? this.fighterRoster
        : this.enemyRoster;
    const pool = roster.length > 0 ? roster : this.enemyRoster;
    const key = this.useF15 && pool.length > 0
      ? pool[Math.abs(hashId(id)) % pool.length]!
      : "f2-bandit";
    const sprite = this.add.image(0, 0, key).setDepth(5);
    if (key === "f2-bandit") sprite.setScale(0.14).setAngle(90);
    else {
      const px = drone ? 28 : F15_ENEMY_PX;
      sprite.setScale(fitArtwork(sprite.width, sprite.height, px, px)).setAngle(0);
    }
    this.bandits.set(id, sprite);
    return sprite;
  }

  private paintHud(): void {
    if (this.overlay) {
      // Match the letterboxed Phaser canvas, not the full parent chrome.
      this.overlay.resize(this.game.canvas.getBoundingClientRect());
      const camera = cameraY(this.state);
      const snap = toArcadeHudSnapshot(
        this.state,
        (worldX, worldY) => project(worldX, worldY, camera),
        VIEW,
      );
      // Bank from stick so the path cue tracks player input in arcade mode.
      snap.bank = this.bankCommand;
      snap.heading = ((360 + this.bankCommand * 28) % 360 + 360) % 360;
      if (this.state.teaser) {
        snap.objective = this.state.gateHealth <= 0 ? "TEASER CLEAR" : "SPLASH BANDITS";
      }
      const endBanner = flightFailBanner(this.state.fail, this.state.phase);
      if (endBanner) {
        const retry = this.state.phase === "failed" ? flightRetryCue(this.state.fail) : "";
        snap.objective = retry ? `${endBanner}  ${retry}` : endBanner;
      }
      this.overlay.draw(snap, this.state.elapsed);
    } else {
      const objective = this.state.teaser
        ? (this.state.gateHealth <= 0 ? "TEASER CLEAR" : "SPLASH BANDITS / POINT")
        : this.state.gateHealth <= 0
          ? "POINT DESTROYED"
          : "DESTROY THE POINT";
      const score = Math.max(0, Math.floor((this.state.limit - this.state.elapsed) * 10)
        + (this.state.traffic.filter((c) => !c.alive).length * 100)
        + (this.state.gateHealth <= 0 ? 500 : 0));
      this.hud.setBlock(
        [
          `${objective}  120 ${this.state.missiles}  GUN ${this.state.gunRounds}  FLR ${this.state.flares}`,
          `SCORE ${score}  T ${Math.max(0, Math.ceil(this.state.limit - this.state.elapsed))}S`,
        ],
        COLOR.text,
      );
      const endBanner = flightFailBanner(this.state.fail, this.state.phase);
      const retry = endBanner && this.state.phase === "failed" ? flightRetryCue(this.state.fail) : "";
      const warning = endBanner
        || (this.state.warnings.missile
          ? "MISSILE"
          : this.state.lock === "locked"
            ? "LOCKED"
            : this.state.lock === "acquiring" || this.state.lock === "selected"
              ? "LOCK"
              : "");
      const lines = retry ? [warning, retry] : [warning];
      this.warn.setBlock(lines, warning === "LOCKED" || warning === "CLEARED" ? COLOR.green : COLOR.red);
    }
    if (this.paused) {
      if (!this.pauseLabel) {
        this.pauseLabel = new PixelBlock(this, 0, 120);
        this.pauseLabel.setDepth(9);
        this.pauseLabel.centerHorizontally();
        this.pauseLabel.setBlock([...PAUSE_LABEL_LINES], COLOR.sodium);
      }
      this.pauseLabel.setVisible(true);
    } else {
      this.pauseLabel?.setVisible(false);
    }
  }

  private finish(): void {
    if (this.finished) return;
    this.finished = true;
    this.overlay?.dispose();
    this.overlay = undefined;
    setFlightReport(this.game.registry, {
      phase: this.state.phase === "cleared" ? "cleared" : "failed",
      fail: this.state.fail,
      elapsed: this.state.elapsed,
    });
    blockInput(this);
    this.scene.start("flight-result");
  }

  private onKey(event: KeyboardEvent, down: boolean): void {
    if (event.repeat) return;
    if (event.key === "Escape" && down) {
      event.preventDefault();
      this.paused = !this.paused;
      return;
    }
    if (
      event.key.startsWith("Arrow")
      || event.key === " "
      || event.code === "Space"
      || event.key === "Shift"
      || event.code === "ShiftLeft"
      || event.code === "ShiftRight"
      || event.key === "f"
      || event.key === "F"
      || event.code === "KeyF"
      || /^[wasdqe]$/i.test(event.key)
      || /^(KeyW|KeyA|KeyS|KeyD|KeyQ|KeyE)$/.test(event.code)
    ) {
      event.preventDefault();
    }
    if (down) {
      this.held.press(event.key, event.code);
      if (event.key === "f" || event.key === "F" || event.code === "KeyF") this.flarePulse = true;
    } else {
      this.held.release(event.key, event.code);
    }
  }

  private pitchTarget(): number {
    return (this.holding("ArrowUp", "w", "W", "KeyW") ? 1 : 0)
      - (this.holding("ArrowDown", "s", "S", "KeyS") ? 1 : 0);
  }

  private bankTarget(): number {
    return (this.holding("ArrowRight", "d", "D", "KeyD") ? 1 : 0)
      - (this.holding("ArrowLeft", "a", "A", "KeyA") ? 1 : 0);
  }

  private stick(): FlightStick {
    return {
      pitch: this.pitchCommand,
      bank: this.bankCommand,
      throttle: this.lever,
      fireGun: this.holding(" ", "Space") && !this.paused,
      // Left Shift fires missiles (ShiftLeft). Space is guns only.
      fireMissile: this.holding("ShiftLeft") && !this.paused,
      flare: this.flarePulse && !this.paused,
    };
  }

  private holding(...keys: string[]): boolean {
    return this.held.has(...keys);
  }
}

function project(worldX: number, worldY: number, camera: number): { x: number; y: number } {
  return {
    x: (worldX / FIELD_W) * VIEW.width,
    y: VIEW.height - 8 - ((worldY - camera) / VIEW_DEPTH) * (VIEW.height - 16),
  };
}

function streak(
  graphics: Phaser.GameObjects.Graphics,
  shot: FlightRound,
  camera: number,
  w: number,
  h: number,
  color: number,
): void {
  const point = project(shot.position.x, shot.position.y, camera);
  const span = Math.hypot(shot.velocity.x, shot.velocity.y) || 1;
  const dx = (shot.velocity.x / span) * (h / 2);
  const dy = -(shot.velocity.y / span) * (h / 2);
  graphics.lineStyle(w, color, 1);
  graphics.lineBetween(point.x - dx, point.y - dy, point.x + dx, point.y + dy);
}

function soften(scene: Phaser.Scene, keys: string[]): void {
  for (const key of keys) {
    if (!scene.textures.exists(key)) continue;
    scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
  }
}

/** Soft stick: faster snap-back on release, slower press-in so bank stills can read. */
function easeAxis(current: number, target: number, dt: number): number {
  const rate = target === 0 ? 13 : 5.5;
  const next = current + (target - current) * Math.min(1, rate * dt);
  if (Math.abs(target - next) < 0.015) return target;
  return next;
}

/** Reuses images across frames so shots do not allocate or rebuild a Graphics buffer. */
class ImagePool {
  private spare: Phaser.GameObjects.Image[] = [];
  private live: Phaser.GameObjects.Image[] = [];
  private readonly scene: Phaser.Scene;
  private readonly key: string;
  private readonly depth: number;

  constructor(scene: Phaser.Scene, key: string, depth: number) {
    this.scene = scene;
    this.key = key;
    this.depth = depth;
  }

  begin(): void {
    for (const sprite of this.live) sprite.setVisible(false);
    this.spare.push(...this.live);
    this.live = [];
  }

  next(): Phaser.GameObjects.Image {
    const sprite = this.spare.pop() ?? this.scene.add.image(0, 0, this.key).setDepth(this.depth);
    sprite.setVisible(true);
    this.live.push(sprite);
    return sprite;
  }
}

function hashId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return hash;
}
