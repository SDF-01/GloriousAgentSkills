import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { sfx } from "../../audio/sfx.ts";
import { CODE } from "../../content/afsc.ts";
import { airframeById } from "../../content/airframes.ts";
import { isAirpowerPicker } from "../../content/bases.ts";
import { introductionForAirframe } from "../../content/sorties/introduction.ts";
import { jobById, sortieForAirframe } from "../../content/sorties/index.ts";
import { writeupText } from "../../content/sorties/placement.ts";
import { call, createSortieState } from "../../rules/reducer.ts";
import { orderedNodes, parallelNote } from "../../rules/scoring.ts";
import { answerQuestion, currentBoard, faultOwnerLabel, taskOrder } from "../../rules/troubleshoot.ts";
import type { Airframe, Sortie, SortieNode, SortieState, Zone } from "../../rules/types.ts";
import { CabinetControls, CabinetDialog } from "../cabinet-ui.ts";
import { compactLines } from "../cabinet-layout.ts";
import { hangarKindFor, type HangarKind } from "../../content/hangar-env.ts";
import { equipmentFromLabel, KADENA_EQ_FILES } from "../../content/equipment.ts";
import {
  createHangarDebriefHud,
  debriefModelFromScene,
  type HangarDebriefHud,
} from "../hangar-debrief-hud.ts";
import { preloadHangarUiArt } from "../hangar-ui-assets.ts";
import { isZone, trayButtons } from "../hangar-layout.ts";
import {
  bayAircraftLayout,
  eqTextureKey,
  bayRigPlacement,
  ignoreMissingBayFiles,
  preloadBayAssets,
  resolveEquipmentTexture,
  shareZzCatalog,
  resolveFuselageTexture,
} from "../bay-stage.ts";
import { paintBayStage } from "../bay-env.ts";
import { placeBaySpecialistCast, type BayCastHandle } from "../bay-specialist-cast.ts";
import {
  ageTooEarlyLine,
  checkHintLine,
  electricalFriendlyLine,
  erApproveCopy,
  erWalkaroundDenyCopy,
  generatorDebriefLine,
  idleRadioLine,
  radioForNode,
} from "../expediter-radio.ts";
import { gearKind } from "../choice-copy.ts";
import { crewLook, crewTag, specialistTint } from "../crew-look.ts";
import { clearOfMarker, findingMarkerColor, findingMarkerTag, markerTagRect, resolveFindingMarkerState, type FindingMarkerState } from "../finding-markers.ts";
import { bindKeys, isBack } from "../keys.ts";
import { crewLabel, explainWrongChoice, readable, readyTasks, roleInfo, wrongPickLine } from "../learning-copy.ts";
import { focusGame, PixelBlock, textWidth } from "../pixel-text.ts";
import { GLASS, glassPanel } from "../hud-kit.ts";
import { gearHeightFactor, legacyGearSheetKey } from "../equipment-display.ts";
import { paintBayToolCart, strokeAircraftAction } from "../hangar-action-fx.ts";
import { SPECIALIST_FRAME, SPECIALIST_PIVOT, specialistActionFor, specialistPackFor } from "../specialist-packs.ts";
import { resolveBayStation } from "../specialist-stations.ts";
import { prepareSpecialistAnims, preloadSpecialistPacks, resolveSpecialistKey } from "../specialist-load.ts";
import { HUD as HANGAR_HUD } from "../hangar-debrief-hud.ts";
import { HANGAR_NAV_BUTTONS, hubActionsActive } from "../bay-panel.ts";
import { spriteSpan } from "../aircraft-sprite-bounds.ts";
import { accessWorld, normWorld, standIdForZone, standWorld } from "../rig/rig.ts";
import type { AircraftRig, RigLayout } from "../rig/types.ts";
import {
  ensureAircraftState,
  erWalkaroundRequired,
  getAircraftState,
  markReleaseApproved,
  markReleaseDenied,
  offerFlightTutorial,
  patchAircraftState,
} from "../aircraft-state.ts";
import { getAirframeId, getSortieId, isPractice, setRunResult, setSortieId } from "../session.ts";
import { SORTIE_SHEETS, type SortieSheetKey } from "../sortie-frames.ts";
import { presentationFor, type TaskPresentation } from "../task-presentation.ts";
import { COLOR } from "../theme.ts";
import { SCREEN_WORLD } from "../screen-layout.ts";
import { markerPoint } from "../zones.ts";
import { reducedMotion, setReducedMotion } from "../preferences.ts";
import { jobTier, miniGameForStep, returnLine, stepHeadsUpLine, stepReturnLine, takeBoardReturn } from "../tasks/hangar-link.ts";
import { loadProgress, type TaskId } from "../tasks/task-progress.ts";
import { selectedTeamText, trainingSelection } from "../training-flow.ts";
import { readingStage } from "../reading-check.ts";
import { bayTitleFor, expediterNotCalled, faultFixedBy, fixedLine, isProSuperFinding, RADIO_FIRST_LINE, reportTitle, zoneClue } from "../hangar-copy.ts";

export class SortieScene extends Phaser.Scene {
  private airframe!: Airframe;
  private sortie!: Sortie;
  private state: SortieState = createSortieState();
  private controls!: CabinetControls;
  private nav!: CabinetControls;
  private menu?: CabinetControls;
  private menuObjects: Phaser.GameObjects.GameObject[] = [];
  private dialog?: CabinetDialog;
  private hud!: PixelBlock;
  private status!: PixelBlock;
  private flow!: PixelBlock;
  private actorLabel!: PixelBlock;
  private equipmentLabel!: PixelBlock;
  private equipmentPlate?: Phaser.GameObjects.Graphics;
  private crew!: Phaser.GameObjects.Sprite;
  private gear!: Phaser.GameObjects.Sprite;
  private jet!: Phaser.GameObjects.Image;
  private marker!: Phaser.GameObjects.Graphics;
  private effect!: Phaser.GameObjects.Graphics;
  private reward!: PixelBlock;
  private busy = false;
  private reduced = false;
  private floorY = 181;
  private homeX = 80;
  private crewHeight = 28;
  private rigged?: { rig: AircraftRig; layout: RigLayout };
  private cast?: BayCastHandle;
  private motion?: Phaser.Tweens.Tween;
  private actionTimer?: Phaser.Time.TimerEvent;
  private activePoint?: { x: number; y: number };
  private selectedCode = "";
  private hotspots: Phaser.GameObjects.GameObject[] = [];
  private reportControl!: CabinetControls;
  private hangarKind: HangarKind = "fighter";
  private findingState: FindingMarkerState = "unchecked";
  /** Whether the player has opened and closed this job's card at least once. */
  private cardRead = false;
  private markerLabel!: PixelBlock;
  private usesBayHero = false;
  private eqArt?: Phaser.GameObjects.Image;
  /** A correct pick waiting on its mini-game; committed when the player finishes it. */
  private pendingStep?: { choiceId: string; code: string; game: TaskId };
  private specialist?: Phaser.GameObjects.Sprite;
  private specialistPortrait?: Phaser.GameObjects.Image;
  private actorPlate!: Phaser.GameObjects.Graphics;
  private markerPlate!: Phaser.GameObjects.Graphics;
  private bayProp!: Phaser.GameObjects.Graphics;
  /** Kadena AGE cart parked at the specialist station (falls back to procedural cart). */
  private stationCart?: Phaser.GameObjects.Image;
  private radioTitle!: PixelBlock;
  private radioLine!: PixelBlock;
  private debriefHud?: HangarDebriefHud;
  private useMackeyHud = false;
  private bayChoiceLabels: string[] = [];
  private bayChoiceDetails: string[] = [];
  private selectedBayIndex = 0;
  /** What the choice tiles are for: "BAY: PICK ONE" covered areas, checks, people and gear. */
  private bayTitle = "BAY: PICK ONE";
  private hubAction: "inspect" | "troubleshoot" | "prepare" = "inspect";
  private radioBeat = { title: "EXPEDITER", line: "" };
  /** Distant idle shop presence; hidden while a live specialist is on the jet. */
  private ambientCast?: { setVisible: (visible: boolean) => void; destroy: () => void };

  constructor() { super("sortie"); }

  // Bay assets are queued in preload() only; init() used to queue them a second time.
  preload(): void {
    const root = `${import.meta.env.BASE_URL}sortie/`;
    for (const [key, sheet] of Object.entries(SORTIE_SHEETS)) {
      if (!this.textures.exists(key)) this.load.spritesheet(key, `${root}${sheet.file}`, {
        frameWidth: sheet.frameWidth, frameHeight: sheet.frameHeight,
      });
    }
    if (!this.textures.exists("expediter-portrait")) {
      this.load.image("expediter-portrait", "menu/welcome/sprites/maintainer_guide.png");
    }
    if (!this.textures.exists("expediter-martinez")) {
      this.load.image("expediter-martinez", "airpower/hangar/kadena/char_expediter_martinez.png");
    }
    if (!this.textures.exists("crew-portraits")) {
      this.load.spritesheet("crew-portraits", "menu/welcome/sprites/crew_portraits.png", {
        frameWidth: 202,
        frameHeight: 362,
      });
    }
    const id = getAirframeId(this.game.registry);
    if (id === "f15ex") preloadHangarUiArt(this);
    if (id) {
      ignoreMissingBayFiles(this);
      preloadBayAssets(this, id);
    }
    preloadSpecialistPacks(this);
  }

  create(): void {
    focusGame(this);
    shareZzCatalog(this);
    // The scene instance outlives a restart (NEXT JOB), but its game objects do not.
    // A kept reference to last job's equipment image crashed the next equipment call.
    this.eqArt = undefined;
    this.pendingStep = undefined;
    music.play("hangar");
    const practice = isPractice(this.game.registry);
    const id = getAirframeId(this.game.registry);
    const airframe = id ? airframeById(id) : undefined;
    const sortieId = getSortieId(this.game.registry);
    const picked = practice && id ? introductionForAirframe(id) : sortieId ? jobById(sortieId) : undefined;
    const sortie = picked ?? (id ? sortieForAirframe(id) : undefined);
    if (!airframe || !sortie || sortie.airframeId !== airframe.id) {
      setSortieId(this.game.registry, "");
      this.scene.start("airframe");
      return;
    }
    this.airframe = airframe;
    this.sortie = sortie;
    this.hangarKind = hangarKindFor(airframe.category);
    ensureAircraftState(this.game.registry, airframe.id, airframe.tail);
    this.state = createSortieState();
    this.busy = false;
    this.dialog = undefined;
    this.menu = undefined;
    this.menuObjects = [];
    this.activePoint = undefined;
    this.findingState = "unchecked";
    this.cardRead = false;
    this.reduced = reducedMotion();
    this.prepareSheets();
    this.drawHangar();
    this.mountAnchorDebug();
    this.useMackeyHud = this.airframe.id === "f15ex";
    this.hud = new PixelBlock(this, 8, 3).setDepth(21);
    this.flow = new PixelBlock(this, 150, 3).setDepth(21);
    this.status = new PixelBlock(this, 8, 200).setDepth(21);
    this.radioTitle = new PixelBlock(this, 12, 180).setDepth(21);
    this.radioLine = new PixelBlock(this, 12, 190).setDepth(21);
    if (!this.useMackeyHud) {
      this.add.rectangle(240, 10, 480, 20, COLOR.bg, 0.88).setDepth(20);
      this.add.rectangle(240, 236, 480, 48, COLOR.bg, 0.92).setDepth(20);
      this.add.rectangle(240, 188, 464, 22, COLOR.panel, 0.94).setStrokeStyle(1, COLOR.line).setDepth(20);
    } else {
      this.debriefHud = createHangarDebriefHud(this);
      this.hud.setVisible(false);
      this.flow.setVisible(false);
      this.status.setVisible(false);
      this.radioTitle.setVisible(false);
      this.radioLine.setVisible(false);
    }
    if (this.sortie.id === "f15ex-generator") this.setRadio(generatorDebriefLine());
    else this.setRadio(stepHeadsUpLine(this.sortie.id) ?? idleRadioLine(this.airframe.mds));
    // Back from the task board. After a mini-game played as a job step, a finished run
    // completes the pick that opened it; otherwise say what was earned and carry on.
    const onResume = () => {
      const back = takeBoardReturn(this.game.registry);
      const pending = this.pendingStep;
      this.pendingStep = undefined;
      if (pending && back?.step?.id === pending.game) {
        // Say the mini-game is done first; if that step fixed the fault, choose() then
        // replaces it with Martinez's FAULT FIXED line (it used to be the other way round).
        this.setRadio(stepReturnLine(back.step));
        if (back.step.done) this.choose(pending.choiceId, pending.code, true);
        return;
      }
      this.setRadio(returnLine(back));
    };
    this.events.on("resume", onResume);
    this.events.once("shutdown", () => this.events.off("resume", onResume));
    this.markerLabel = new PixelBlock(this, 0, 0).setDepth(6);
    this.controls = new CabinetControls(this, 22, (index) => {
      if (this.useMackeyHud && this.isHubMode()) {
        this.hubAction = index === 0 ? "inspect" : index === 1 ? "troubleshoot" : "prepare";
        this.refreshDebriefHud();
        return;
      }
      const board = currentBoard(this.sortie, this.state, this.airframe.roster);
      const choice = board?.choices[index];
      if (!this.busy && board?.mode === "action" && choice) {
        this.selectedCode = choice.code;
      }
      // Ghost bay tiles paint nothing on their own; the HUD repaints the selection.
      if (this.useMackeyHud) {
        this.selectedBayIndex = index;
        this.refreshDebriefHud();
      }
    });
    this.nav = new CabinetControls(this, 22);
    if (!this.useMackeyHud) {
      this.nav.set([
        { label: "RADIO", x: 256, y: 1, width: 52, height: 16, action: () => this.openRadio() },
        { label: "HELP", x: 312, y: 1, width: 40, height: 16, action: () => this.openHelp() },
        { label: "MENU", x: 356, y: 1, width: 56, height: 16, action: () => this.openMenu() },
      ]);
      this.nav.blur();
    } else {
      // The F-15EX HUD has no room in its header, so its buttons go under the footer.
      const actions = { help: () => this.openHelp(), menu: () => this.openMenu(), card: () => this.openReport(), tasks: () => this.openTaskBoard() };
      this.nav.set(HANGAR_NAV_BUTTONS.map((button) => ({ ...button, action: actions[button.id] })));
      this.nav.blur();
    }
    this.reportControl = new CabinetControls(this, 22);
    if (!this.useMackeyHud) {
      this.reportControl.set([{ label: "CARD", x: 416, y: 1, width: 56, height: 16, action: () => this.openReport() }]);
      this.reportControl.blur();
    } else {
      this.reportControl.set([]);
    }
    this.render();
    bindKeys(this, (event) => {
      if (event.repeat) return;
      if (this.dialog) { this.dialog.handleKey(event); return; }
      if (this.menu) {
        if (isBack(event)) this.closeMenu();
        else this.menu.handleKey(event);
        return;
      }
      if (this.useMackeyHud && this.isHubMode() && !this.busy) {
        if (event.key === "1") { this.hubAction = "inspect"; this.applyHubAction(); return; }
        if (event.key === "2") { this.hubAction = "troubleshoot"; this.applyHubAction(); return; }
        if (event.key === "3") { this.hubAction = "prepare"; this.applyHubAction(); return; }
        if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          this.hubAction = this.hubAction === "prepare" ? "troubleshoot" : this.hubAction === "troubleshoot" ? "inspect" : "inspect";
          this.refreshDebriefHud();
          return;
        }
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          this.hubAction = this.hubAction === "inspect" ? "troubleshoot" : this.hubAction === "troubleshoot" ? "prepare" : "prepare";
          this.refreshDebriefHud();
          return;
        }
        if (event.key === "Enter" || event.key === " ") { this.applyHubAction(); return; }
      }
      if (event.key.toLowerCase() === "h") this.openHelp();
      else if (event.key.toLowerCase() === "m") this.toggleMotion();
      else if (event.key.toLowerCase() === "r") this.openReport();
      else if (isBack(event)) this.openMenu();
      else this.controls.handleKey(event);
    });
    this.events.once("shutdown", () => {
      this.motion?.stop();
      this.actionTimer?.remove();
      this.motion = undefined;
      this.actionTimer = undefined;
      this.closeMenu();
      this.clearHotspots();
      this.ambientCast?.destroy();
      this.ambientCast = undefined;
      this.debriefHud?.destroy();
      this.debriefHud = undefined;
    });
  }

  private isHubMode(): boolean {
    return hubActionsActive({
      usesHangarHud: this.useMackeyHud,
      sortieId: this.sortie.id,
      answeredQuestions: this.state.answeredQuestionIds.length,
      busy: this.busy,
    });
  }

  private refreshDebriefHud(bayChoices?: readonly string[], bayDetails?: readonly string[]): void {
    if (!this.debriefHud) return;
    if (bayChoices) this.bayChoiceLabels = [...bayChoices];
    if (bayDetails) this.bayChoiceDetails = [...bayDetails];
    const discrepancy = this.sortie.debrief.find((line) => /code\s*3/i.test(line))
      ?? this.sortie.debrief[1]
      ?? this.sortie.title;
    // Same rule as the input wiring in render(); otherwise other F-15EX jobs paint
    // hub buttons that only a single JOB CARD control backs.
    const hubMode = this.isHubMode();
    this.debriefHud.setModel(debriefModelFromScene(this.game.registry, {
      mds: this.airframe.mds,
      tail: this.airframe.id === "f15ex" ? "AF 22-0022" : this.airframe.tail,
      speechTitle: this.radioBeat.title,
      speechLine: this.radioBeat.line,
      discrepancy,
      hubMode,
      selectedAction: this.hubAction,
      cleared: this.state.clearedNodeIds.length,
      total: this.sortie.nodes.length,
      bayChoices: hubMode ? [] : this.bayChoiceLabels,
      bayChoiceDetails: hubMode ? [] : this.bayChoiceDetails,
      selectedBayIndex: this.selectedBayIndex,
      source: isProSuperFinding(this.sortie.id) ? "prosuper" : "pilot",
      discoverySource: this.sortie.discoverySource,
      bayTitle: this.bayTitle,
      jobTitle: this.sortie.title,
      finding: this.sortie.finding,
    }));
  }

  private applyHubAction(): void {
    if (!this.isHubMode()) return;
    if (this.hubAction === "inspect") {
      this.openReport();
      return;
    }
    if (this.hubAction === "troubleshoot") {
      // Teach Mackey fork: PRD helps context, but inspect still gates AGE.
      patchAircraftState(this.game.registry, { prdWorked: true });
      this.state.lastReply = "PRD confirms the writeup and pilot reset. You still need to inspect the aircraft.";
      this.setRadio({
        title: "TSGT. MARTINEZ",
        line: "The PRD only confirms the writeup. Open the job card, then inspect the jet yourself.",
      });
      this.refreshDebriefHud();
      return;
    }
    this.setRadio({
      title: "TSGT. MARTINEZ",
      line: "Finish the writeup and inspection first. Then we talk prepare for the next sortie.",
    });
    this.refreshDebriefHud();
  }

  private render(): void {
    const board = currentBoard(this.sortie, this.state, this.airframe.roster);
    const practice = isPractice(this.game.registry);
    if (!this.useMackeyHud) {
      this.hud.setBlock([`${this.airframe.mds} ${practice ? "/ PRACTICE" : `/ ${this.state.score} PTS`}`], COLOR.text);
      this.flow.setBlock([`TEAM ${this.state.clearedNodeIds.length}/${this.sortie.nodes.length}`], COLOR.green);
    }
    this.clearHotspots();
    this.status.setBlock([], COLOR.text);
    if (this.useMackeyHud && this.isHubMode()) {
      this.refreshDebriefHud();
      const boxes = this.debriefHud?.actionHitboxes() ?? [];
      this.controls.set(boxes.map((box) => ({
        label: box.id === "inspect" ? "1 INSPECT" : box.id === "troubleshoot" ? "2 TROUBLESHOOT" : "3 PREPARE",
        x: box.x,
        y: box.y,
        width: box.w,
        height: box.h,
        ghost: true,
        action: () => {
          this.hubAction = box.id;
          this.applyHubAction();
        },
      })), this.hubAction === "inspect" ? 0 : this.hubAction === "troubleshoot" ? 1 : 2);
      return;
    }
    let bayChoices: string[] = [];
    let bayDetails: string[] = [];
    this.bayTitle = bayTitleFor(this.busy, board, this.sortie, this.state, this.cardRead);
    if (this.busy) {
      bayChoices = ["FINISH"];
      this.controls.set(
        this.useMackeyHud
          ? this.mackeyBayControls(bayChoices, [() => this.finishMotion()])
          : [{ label: "SHOP IS ON THE JET. ENTER ENDS THE BEAT", x: 8, y: 215, width: 464, height: 36, action: () => this.finishMotion() }],
        this.bayFocus(bayChoices.length),
      );
    } else if (!board) {
      bayChoices = ["RESULTS"];
      this.status.setBlock(["CARD CLOSED. POINTS WAIT ON THE RECAP."], COLOR.green);
      this.controls.set(
        this.useMackeyHud
          ? this.mackeyBayControls(bayChoices, [() => this.finish()])
          : [{ label: "OPEN THE RECAP", x: 8, y: 215, width: 464, height: 36, action: () => this.finish() }],
        this.bayFocus(bayChoices.length),
      );
    } else if (readingStage(this.sortie, this.state, this.cardRead) !== "board") {
      bayChoices = ["JOB CARD"];
      this.status.setBlock([this.cardRead
        ? "OPEN THE CARD AGAIN TO FINISH THE READING CHECK."
        : "NEW JOB! OPEN THE CARD TO SEE WHAT NEEDS ATTENTION."], COLOR.text);
      this.controls.set(
        this.useMackeyHud
          ? this.mackeyBayControls(bayChoices, [() => this.openReport()])
          : [{ label: "OPEN JOB CARD / R", x: 100, y: 215, width: 280, height: 36, action: () => this.openReport() }],
        this.bayFocus(bayChoices.length),
      );
    } else {
      const question = this.sortie.questions.find((item) => item.id === board.questionId);
      if (question?.ask === "zone") {
        this.status.setBlock(["NAME THE SPOT. TAP ITS NUMBER ON THE JET."], COLOR.sodium);
        if (this.useMackeyHud) {
          // Location line when the card supports it; otherwise the short tap prompt.
          const clue = zoneClue(this.sortie.zone, this.sortie.debrief.slice(1));
          this.setRadio({
            title: this.radioBeat.title || "TSGT. MARTINEZ",
            line: clue ?? "Name the spot. Tap its number on the jet.",
          });
        }
        this.drawHotspots();
      } else {
        const ready = readyTasks(this.sortie, this.state);
        const task = ready[0];
        this.status.setBlock(compactLines(board.mode === "question"
          ? "WHAT SHOULD THE TEAM CHECK?"
          : ready.length > 1 ? "TWO TASKS ARE READY. PICK EITHER TEAMMATE. TAP HELP FOR A CLUE."
          : task ? `NEXT: ${task.kind === "log" ? "RADIO THE EXPEDITER"
            : task.kind === "dispatch" ? "ASK THE EXPEDITER FOR SUPPORT"
            : task.kind === "release" ? "REQUEST PRO SUPER EXCEPTIONAL RELEASE"
            : task.kind === "ops" ? "MAKE SURE THE SYSTEM WORKS"
            : task.kind === "clear" ? "ASK AN EXPERIENCED REVIEWER TO SIGN OFF"
            : task.label === "SERVICE THE ACCESS" ? "MAKE THE WORK AREA AVAILABLE" : task.label}. CHOOSE A TEAMMATE.`
            : board.prompt, 76, 2), COLOR.text);
        if (this.useMackeyHud && board.mode === "question" && board.questionId === "check") {
          this.setRadio({
            title: this.radioBeat.title || "TSGT. MARTINEZ",
            // Was the generator job's line on every job ("INSPECT THE AIRCRAFT", "PRD").
            line: checkHintLine(this.sortie),
          });
        }
      }
      this.selectedCode = board.mode === "action" ? board.choices[0]?.code ?? "" : "";
      const equipment = readyTasks(this.sortie, this.state)[0]?.kind === "equipment";
      const tray = trayButtons(board, equipment);
      bayChoices = tray.map((button) => button.label.replace(/^\d+\s+/, ""));
      // One shop line under each tray label: spot, check, gear or the team badge.
      const zoneMode = question?.ask === "zone";
      bayDetails = board.choices.map((choice) => {
        if (zoneMode) return "SPOT";
        if (board.mode === "question") return "CHECK";
        if (equipment || choice.code.startsWith("AGE-")) return "GEAR";
        return crewLook(choice.code).badge;
      });
      if (this.useMackeyHud) {
        this.controls.set(this.mackeyBayControls(
          bayChoices,
          board.choices.map((choice) => () => this.choose(choice.id, choice.code)),
        ), this.bayFocus(bayChoices.length));
      } else {
        this.controls.set(tray.map((button, index) => ({
          ...button,
          action: () => this.choose(board.choices[index]!.id, board.choices[index]!.code),
        })));
      }
    }
    this.drawMarker();
    if (this.useMackeyHud) this.refreshDebriefHud(bayChoices, bayDetails);
  }

  /** Tray focus index, reset when the choice set changes size so it never overruns. */
  private bayFocus(count: number): number {
    if (count !== this.bayChoiceLabels.length || this.selectedBayIndex >= count) {
      this.selectedBayIndex = 0;
    }
    return this.selectedBayIndex;
  }

  /** Mackey BAY column is the live control surface; mirror tray choices onto its hitboxes. */
  private mackeyBayControls(
    labels: readonly string[],
    actions: Array<() => void>,
  ): Array<{ label: string; x: number; y: number; width: number; height: number; ghost: boolean; action: () => void }> {
    if (!this.useMackeyHud) return [];
    const boxes = this.debriefHud?.bayHitboxes(labels.length) ?? [];
    return labels.slice(0, boxes.length).map((label, index) => {
      const box = boxes[index]!;
      return {
        label: `${index + 1} ${label}`,
        x: box.x,
        y: box.y,
        width: box.w,
        height: box.h,
        ghost: true,
        action: actions[index] ?? (() => undefined),
      };
    });
  }

  private openReport(): void {
    if (this.dialog || this.menu || this.busy) return;
    // The F-15EX hangar shows the card as PILOT DEBRIEF DETAILS with the fault as a red
    // banner, like the hangar art direction; other jets keep the plain job card.
    const fault = (this.sortie.debrief.find((line) => /code\s*3/i.test(line)) ?? this.sortie.debrief[1] ?? this.sortie.title)
      .replace(/\.\s*$/, "").replace(/^code\s*3\s*[-:]?\s*/i, "CODE 3 - ");
    const cardLines = this.sortie.debrief.slice(1);
    const clue = this.useMackeyHud ? zoneClue(this.sortie.zone, cardLines) : null;
    this.dialog = new CabinetDialog(this, this.useMackeyHud ? reportTitle(this.sortie.id) : "YOUR JOB CARD", [
      this.sortie.symbol,
      ...cardLines,
      ...(clue ? [clue] : []),
      "CLOSE THE CARD FOR TWO QUICK QUESTIONS, THEN FIND THE AREA ON THE AIRCRAFT.",
      // The disclaimer had a page 2 to itself on the F-15EX card; it is a footer there now.
      ...(this.useMackeyHud ? [] : ["FICTIONAL TRAINING. NOT A TECHNICAL ORDER."]),
    ].join("\n"), () => {
      this.dialog = undefined;
      // Closing the card used to answer the symbol and finding questions for the player.
      if (readingStage(this.sortie, this.state, true) === "reading") {
        this.cardRead = true;
        this.render();
        this.openReadingCheck();
      }
    }, this.useMackeyHud ? { banner: fault.toUpperCase(), rows: 8, footer: "FICTIONAL TRAINING. NOT A TECHNICAL ORDER." } : {});
  }

  /** Asks the pending reading-check question (symbol, then finding) in an overlay. */
  private openReadingCheck(): void {
    if (this.dialog || this.menu || this.busy) return;
    if (readingStage(this.sortie, this.state, true) !== "reading") return;
    const board = currentBoard(this.sortie, this.state, this.airframe.roster);
    const question = this.sortie.questions.find((item) => item.id === board?.questionId);
    if (!board || !question) return;
    // A glass card like the job card. It was orange text on black, and the "Try again"
    // line ran into the first answer button.
    const top = 94;
    const cardBottom = top + board.choices.length * 30 + 6 + 26 + 10;
    const shade = this.add.rectangle(240, 135, SCREEN_WORLD.width, SCREEN_WORLD.height, 0x000000, .6).setDepth(60).setInteractive();
    const card = this.add.graphics().setDepth(60);
    glassPanel(card, 24, 18, 432, cardBottom - 18, { edge: GLASS.edgeLite, edgeWidth: 1.4, alpha: 0.98, ticks: true });
    card.fillStyle(0x0d2244, 1);
    card.fillRect(25, 19, 430, 17);
    card.lineStyle(1.2, GLASS.edgeLite, 1);
    card.lineBetween(25, 36, 455, 36);
    const heading = new PixelBlock(this, 36, 23).setDepth(61).setBold();
    heading.setBlock(["READING CHECK"], GLASS.white);
    const title = new PixelBlock(this, 36, 44).setDepth(61);
    title.setBlock(compactLines(question.prompt, 68, 2), GLASS.white);
    const feedback = new PixelBlock(this, 36, 68).setDepth(61);
    feedback.setBlock(question.coach ? compactLines(question.coach, 68, 2) : [], GLASS.muted);
    this.menuObjects = [shade, card, heading, title, feedback];
    this.menu = new CabinetControls(this, 62);
    this.menu.set([
      ...board.choices.map((choice, index) => ({
        label: `${index + 1} ${choice.title}`,
        x: 32,
        y: top + index * 30,
        width: 416,
        height: 26,
        action: () => {
          this.state = answerQuestion(this.sortie, this.state, question.id, choice.id, 0);
          if (this.state.lastKind === "wrong") {
            feedback.setBlock(compactLines(`NOT QUITE. ${question.missReply} TRY AGAIN.`, 68, 2), GLASS.gold);
            return;
          }
          sfx.confirm();
          this.closeMenu();
          if (readingStage(this.sortie, this.state, true) === "reading") this.openReadingCheck();
          else this.render();
        },
      })),
      {
        label: "SEE THE JOB CARD AGAIN",
        x: 32,
        y: top + board.choices.length * 30 + 6,
        width: 416,
        height: 26,
        action: () => { this.closeMenu(); this.openReport(); },
      },
    ]);
  }

  private clearHotspots(): void {
    for (const object of this.hotspots) object.destroy();
    this.hotspots = [];
  }

  private drawHotspots(): void {
    const board = currentBoard(this.sortie, this.state, this.airframe.roster);
    if (!board) return;
    board.choices.forEach((choice, index) => {
      if (!isZone(choice.id)) throw new Error(`Invalid aircraft hotspot ${choice.id}`);
      const point = markerPoint(this, this.airframe.id, choice.id, choice.id === this.sortie.zone ? writeupText(this.sortie) : "");
      const x = this.jet.x + point.x * this.jet.scaleX;
      const y = this.jet.y + point.y * this.jet.scaleY;
      // Larger lamp + dark plate so zone numbers survive the jet art.
      const lamp = this.add.circle(x, y, 13, 0x081018, 0.92).setStrokeStyle(2, COLOR.sodium).setDepth(8);
      const label = new PixelBlock(this, x - 3, y - 4).setDepth(9).setBold();
      label.setBlock([String(index + 1)], COLOR.sodium);
      const zone = this.add.zone(x, y, 32, 32).setDepth(10).setInteractive({ useHandCursor: true });
      zone.on("pointerdown", () => {
        if (!this.dialog && !this.menu) this.choose(choice.id, choice.code);
      });
      if (!this.reduced) {
        lamp.setScale(0.7);
        this.tweens.add({ targets: lamp, scale: 1, duration: 160, ease: "Back.Out" });
      }
      this.hotspots.push(lamp, label, zone);
    });
  }

  private choose(choiceId: string, code: string, stepPlayed = false): void {
    if (this.busy || this.state.status !== "playing") return;
    const board = currentBoard(this.sortie, this.state, this.airframe.roster);
    if (!board) return;
    if (board.mode === "action" && code === "PROSUPER") {
      if (erWalkaroundRequired({
        airframeId: this.airframe.id,
        sortieId: this.sortie.id,
        releaseReady: readyTasks(this.sortie, this.state).some((node) => node.kind === "release"),
        aircraft: getAircraftState(this.game.registry),
      })) {
        this.openErWalkaround();
        return;
      }
    }
    const previousScore = this.state.score;
    const inspectDone = this.state.clearedNodeIds.includes("inspect");
    const next = board.mode === "question" && board.questionId
      ? answerQuestion(this.sortie, this.state, board.questionId, choiceId, 0)
      : call(this.sortie, this.state, code, 0, (value) => roleInfo(value).name, (value) => roleInfo(value).job);
    // The right pick on a hands-on step plays its mini-game first. The pick only
    // counts once the player finishes it (see onResume in create()).
    const cleared = next.completedNodeId ? this.sortie.nodes.find((item) => item.id === next.completedNodeId) : undefined;
    const game = board.mode === "action" && !stepPlayed && cleared ? miniGameForStep(this.airframe.id, cleared) : null;
    if (game) {
      this.openStepGame(choiceId, code, game);
      return;
    }
    this.state = next;
    if (board.mode === "action" && this.state.lastKind === "wrong") this.state.lastReply = explainWrongChoice(code);
    if (
      this.sortie.id === "f15ex-generator"
      && board.mode === "question"
      && board.questionId === "check"
      && choiceId === "prd"
      && this.state.lastKind === "wrong"
    ) {
      this.state.lastReply = "PRD confirms the writeup and pilot reset. You still need to inspect the aircraft.";
      patchAircraftState(this.game.registry, { prdWorked: true });
      this.setRadio({
        title: "TSGT MARTINEZ",
        line: "The PRD only confirms the writeup. You still need to inspect the jet.",
      });
    }
    const node = this.sortie.nodes.find((item) => item.id === this.state.completedNodeId);
    if (node) {
      this.busy = true;
      sfx.clear();
      if (stepPlayed) {
        // Keep the "<mini-game> done" line the board return set; FAULT FIXED may replace it below.
      } else if (this.sortie.id === "f15ex-generator" && node.id === "electrical") {
        this.setRadio(electricalFriendlyLine());
      } else {
        this.setRadio(radioForNode(node));
      }
      if (this.sortie.id === "f15ex-generator" && node.id === "inspect") {
        patchAircraftState(this.game.registry, { inspected: true });
      }
      if (this.sortie.id === "f15ex-generator" && node.id === "ground") {
        patchAircraftState(this.game.registry, { groundFindCleared: true });
      }
      this.present(node);
      // The fix itself used to pass without a moment: the cart left, readiness reset, and
      // the next job's card opened. The last repair step now lands with FAULT FIXED.
      if (this.useMackeyHud && faultFixedBy(this.sortie, this.state, node)) {
        this.showFixedStamp();
        this.setRadio({ title: "TSGT. MARTINEZ", line: fixedLine(this.sortie) });
      }
      this.reward.setBlock([`+${this.state.score - previousScore}`], COLOR.green);
      this.reward.setPosition(Phaser.Math.Clamp(this.crew.x - 18, 12, 390), 48).setAlpha(1);
      this.tweens.killTweensOf(this.reward);
      if (!this.reduced) this.tweens.add({ targets: this.reward, y: 30, alpha: 0, delay: 300, duration: 900 });
    } else {
      if (this.state.lastKind === "cleared") sfx.confirm();
      this.render();
      if (this.state.lastKind === "wrong" || this.state.lastKind === "early") {
        const ageEarly = this.sortie.id === "f15ex-generator"
          && !inspectDone
          && (code === CODE.age || code.startsWith("AGE-"));
        if (ageEarly) {
          this.setRadio(ageTooEarlyLine());
          this.status.setBlock(
            compactLines("INSPECT FIRST. THEN ASK THE EXPEDITER FOR AGE.", 76, 2),
            COLOR.sodium,
          );
        } else {
          // A new player could not see the rule that every request starts with the Expediter.
          const radioFirst = board.mode === "action" && code !== "EXPEDITER" && expediterNotCalled(this.sortie, this.state);
          const feedback = radioFirst ? RADIO_FIRST_LINE : wrongPickLine(this.sortie, this.state, board.mode, code);
          this.status.setBlock(compactLines(feedback, 76, 2), COLOR.sodium);
          // The F-15EX HUD hides the status line; its radio line is the visible channel.
          if (this.useMackeyHud) this.setRadio({ title: "EXPEDITER", line: feedback });
        }
      }
    }
  }

  private openRadio(): void {
    if (this.dialog || this.menu || this.busy) return;
    const ready = readyTasks(this.sortie, this.state);
    const next = ready[0];
    if (this.sortie.id === "f15ex-generator" && !this.state.clearedNodeIds.includes("inspect")) {
      this.setRadio(ageTooEarlyLine());
      this.openDialog(
        "EXPEDITER RADIO",
        "Code 3 left generator fail.\n\nInspect the jet before you call AGE.\nPRD can confirm the writeup, but you still walk the aircraft.\nAsk me when you need E and E or gear.",
      );
      return;
    }
    const tip = next
      ? `Expediter standing by.\n\nNext support: ${readable(next.label)}.\nAsk for the matching teammate or gear from the tray. No shop phone book.`
      : "Expediter standing by. Open the job card if you still need the writeup.";
    this.openDialog("EXPEDITER RADIO", tip);
  }

  private openErWalkaround(): void {
    const deny = erWalkaroundDenyCopy();
    this.setRadio(deny);
    markReleaseDenied(this.game.registry, deny.line);
    // Canopy restart abandons the current job card. Preserve hangar progress so
    // generator/radar fiction does not stay "open" after the player already cleared it.
    if (this.sortie.id === "f15ex-generator") {
      patchAircraftState(this.game.registry, {
        erWalkaroundPending: true,
        generatorReady: true,
        inspected: true,
        groundFindCleared: true,
        openDiscrepancies: [],
        tutorialBeat: "hangar",
      });
    } else if (this.sortie.id === "f22a" || this.sortie.id.startsWith("f22a-radar")) {
      patchAircraftState(this.game.registry, {
        erWalkaroundPending: true,
        radarReady: true,
        openDiscrepancies: [],
        tutorialBeat: "hangar",
      });
    } else {
      patchAircraftState(this.game.registry, { erWalkaroundPending: true });
    }
    this.dialog = new CabinetDialog(this, "PRO SUPER WALKAROUND", [
      "Pro Super walks the jet and reviews forms.",
      "Finding: film on the canopy transparency.",
      "Exceptional release is denied until it is cleaned.",
      "Training fiction only. Not a technical order.",
    ].join("\n"), () => {
      this.dialog = undefined;
      setSortieId(this.game.registry, this.airframe.id === "f15ex" ? "f15ex-canopy" : "f22a-canopy");
      this.scene.restart();
    });
  }

  private setRadio(beat: { title: string; line: string }): void {
    this.radioBeat = beat;
    if (this.useMackeyHud) {
      this.refreshDebriefHud();
      return;
    }
    this.radioTitle.setBlock([beat.title], COLOR.sodium);
    this.radioLine.setBlock(compactLines(beat.line, 74, 1), COLOR.text);
  }

  private openDialog(title: string, text: string): void {
    if (this.dialog || this.menu) return;
    this.dialog = new CabinetDialog(this, title, text, () => { this.dialog = undefined; });
  }

  private openTeamCard(): void {
    this.closeMenu();
    const text = trainingSelection(this.game.registry)
      ? selectedTeamText(this.game.registry, { firstJob: false })
      : "Choose a base and aircraft to meet their team.";
    this.openDialog("MEET YOUR TEAM", text);
  }

  private openHelp(): void {
    const question = this.sortie.questions.find((item) => !this.state.answeredQuestionIds.includes(item.id));
    const answer = question?.choices.find((choice) => choice.id === question.correctId);
    const now = this.useMackeyHud && this.isHubMode()
      ? `PICK: NEXT STEP - ${this.hubAction.toUpperCase()}`
      : `NOW: ${this.bayTitle}`;
    let tip: string;
    if (this.state.status === "cleared") tip = "You did it! Every task is done. Open your team's results to see the work you completed.";
    else if (readingStage(this.sortie, this.state, this.cardRead) === "card") tip = "Maintainers care for aircraft. Start by opening your job card. It tells you what needs attention. No experience needed!";
    else if (question?.ask === "symbol") {
      tip = "RED X grounds the jet until a 7-level clears it. RED DASH limits the jet. RED DIAGONAL is a lesser writeup.\n\n"
        + `This card shows: ${answer?.label ?? this.sortie.symbol}.`;
    } else if (question?.ask === "finding") {
      tip = "Pick the line that restates the writeup in plain words.\n\n"
        + "PRD means the pilot's writeup record. It confirms what was written. It does not replace walking the jet.";
    } else if (question?.ask === "zone") tip = `Look for the ${answer?.label}. Tap its numbered spot on the aircraft, or use the matching number key.`;
    else if (question) tip = `Match the check to the job card.\n\nTry: ${answer?.label}.`;
    else {
      const ready = readyTasks(this.sortie, this.state);
      const selected = this.selectedCode ? roleInfo(this.selectedCode) : undefined;
      tip = ready.length ? ready.map((node) => `${readable(node.label)}: choose the ${crewLabel(node.afscCode)}.`).join("\n")
        : "The last shop is still on the jet.";
      if (selected) tip += `\n\n${selected.name}: ${selected.job}`;
      tip += "\n\nPRD = pilot writeup record. AGE = ground equipment. Radio the Expediter first.";
    }
    this.openDialog("BAY TIP", `${now}\n\n${tip}`);
  }

  private openTaskBoard(): void {
    this.closeMenu();
    this.scene.launch("task-board", { returnTo: this.scene.key });
    this.scene.pause();
  }

  /** A green FAULT FIXED stamp over the jet, with the save chime; it fades on its own. */
  private showFixedStamp(): void {
    sfx.saved();
    const text = "FAULT FIXED";
    const scale = 2;
    const w = textWidth(text) * scale + 28;
    const h = 30;
    const x = Math.round(240 - w / 2);
    const y = 88;
    const plate = this.add.graphics().setDepth(40);
    glassPanel(plate, x, y, w, h, { fill: 0x10391f, fillBottom: 0x06200f, edge: GLASS.green, edgeWidth: 1.6, glow: GLASS.green, ticks: true });
    const label = new PixelBlock(this, x + 14, y + 8).setDepth(41).setBold().setScale(scale);
    label.setBlock([text], GLASS.green);
    const parts = [plate, label];
    if (this.reduced) {
      this.time.delayedCall(1800, () => parts.forEach((part) => part.destroy()));
      return;
    }
    parts.forEach((part) => part.setAlpha(0));
    this.tweens.add({ targets: parts, alpha: 1, duration: 180 });
    this.tweens.add({ targets: parts, alpha: 0, delay: 1700, duration: 400, onComplete: () => parts.forEach((part) => part.destroy()) });
  }

  /** Play a job step's mini-game on top of the paused hangar, at the tier already earned. */
  private openStepGame(choiceId: string, code: string, game: TaskId): void {
    this.closeMenu();
    sfx.confirm();
    this.pendingStep = { choiceId, code, game };
    const tier = jobTier(loadProgress()[game]);
    this.scene.launch("task-board", { returnTo: this.scene.key, start: { id: game, tier }, step: true });
    this.scene.pause();
  }

  private toggleMusic(): void {
    music.setMuted(!music.muted());
    const message = music.muted() ? "MUSIC OFF." : "MUSIC ON.";
    this.status.setBlock([message], COLOR.text);
    if (this.useMackeyHud) this.setRadio({ title: "EXPEDITER", line: message });
  }

  private toggleMotion(): void {
    this.reduced = !this.reduced;
    setReducedMotion(this.reduced);
    if (this.reduced && this.busy) this.finishMotion();
    this.playCrew(this.state.status === "cleared" ? "crew-celebrate" : "crew-idle", this.homeFacing());
    if (this.reduced) this.gear.anims.stop();
    this.status.setBlock([this.reduced ? "MOTION CUT. PRESS M TO BRING THE BAY BACK." : "BAY IS MOVING. PRESS M TO CUT MOTION."], COLOR.text);
  }

  private openMenu(): void {
    if (this.dialog || this.menu) return;
    const shade = this.add.rectangle(240, 135, SCREEN_WORLD.width, SCREEN_WORLD.height, 0x000000, .9).setDepth(60).setInteractive();
    const title = new PixelBlock(this, 38, 33).setDepth(61);
    title.setBlock(["HANGAR MENU", "LEAVE NOW AND THESE POINTS STAY OFF THE BOARD."], COLOR.sodium);
    this.menuObjects = [shade, title];
    this.menu = new CabinetControls(this, 62);
    this.menu.set([
      { label: "1 RETURN TO THE JOB", x: 32, y: 58, width: 416, height: 30, action: () => this.closeMenu() },
      // Show the roster in place. This used to start WelcomeScene, which immediately
      // relaunches the teaser opener and resets the aircraft's hangar progress.
      { label: "2 MEET THIS AIRCRAFT'S TEAM", x: 32, y: 92, width: 416, height: 30, action: () => this.openTeamCard() },
      { label: "3 CHANGE AIRCRAFT", x: 32, y: 126, width: 416, height: 30, action: () => this.scene.start("airframe") },
      { label: `4 REDUCED MOTION: ${this.reduced ? "ON" : "OFF"}`, x: 32, y: 160, width: 416, height: 30, action: () => { this.toggleMotion(); this.closeMenu(); } },
      // Slot 5 used to save a fixed local feedback stub that sent nothing; removed.
      { label: `5 MUSIC: ${music.muted() ? "OFF" : "ON"}`, x: 32, y: 194, width: 416, height: 30, action: () => { this.toggleMusic(); this.closeMenu(); } },
      // F-15EX practice tasks. The hangar pauses underneath, so this job is kept.
      ...(this.airframe.id === "f15ex"
        ? [{ label: "6 TASK BOARD: QUICK PRACTICE TASKS", x: 32, y: 228, width: 416, height: 30, action: () => this.openTaskBoard() }]
        : []),
    ]);
  }

  private closeMenu(): void {
    this.menu?.destroy();
    this.menu = undefined;
    for (const object of this.menuObjects) object.destroy();
    this.menuObjects = [];
  }

  private present(node: SortieNode): void {
    // The idle shop presence stands down for the live beat.
    this.ambientCast?.setVisible(false);
    const presentation = presentationFor(this.sortie, node, this.airframe);
    const point = markerPoint(this, this.airframe.id, presentation.zone, `${writeupText(this.sortie)} ${node.label}`);
    this.activePoint = this.markerWorld(point);
    const look = crewLook(node.afscCode);
    const label = crewTag(look.badge, crewLabel(node.afscCode));
    this.actorLabel.setBlock(compactLines(label, 22, 2), HANGAR_HUD.warn);
    // Shown in work() once it is placed: during the walk it hung, without its plate, at
    // the last worker's spot (over the canopy or across the WORKING tag).
    this.actorLabel.setVisible(false);
    // The last delivery's tag sat at the same height and piled up under this one.
    this.hideEquipmentLabel();
    const stand = presentation.site === "aircraft" ? this.standForZone(presentation.zone) : undefined;
    const target = stand ? stand.x : presentation.site === "aircraft" ? Phaser.Math.Clamp(this.activePoint.x - 12, 28, 420) : this.homeX;
    this.render();
    this.status.setBlock(compactLines(presentation.caption), HANGAR_HUD.warn);
    const work = () => {
      this.playCrew(presentation.sheet, stand?.facing);
      const labelX = Phaser.Math.Clamp(this.crew.x - 25, 8, 338);
      const plateW = Math.min(150, label.length * 6 + 8);
      let labelY = this.floorY - this.crewHeight - 22;
      if (this.activePoint) {
        const marker = markerTagRect(this.activePoint.x, this.activePoint.y, "WORKING");
        labelY = clearOfMarker({ x: labelX - 2, y: labelY - 2, w: plateW, h: 20 }, marker) + 2;
      }
      this.actorLabel.setPosition(labelX, labelY).setVisible(true);
      this.paintPlate(this.actorPlate, labelX - 2, labelY - 2, plateW, 20);
      this.paintAction(presentation);
      if (node.kind === "equipment") this.arriveEquipment(node);
      else if (node.kind === "task") this.arriveSpecialist(presentation, target);
      if (node.kind === "release") this.setRadio(erApproveCopy());
      if (this.reduced) {
        // Reduced motion still holds the station plate a beat before the tally clears.
        this.actionTimer = this.time.delayedCall(600, () => this.finishMotion());
        return;
      }
      this.actionTimer = this.time.delayedCall(1600, () => this.finishMotion());
    };
    const walkFacing = stand?.facing ?? (target >= this.crew.x ? "right" : "left");
    if (this.reduced || presentation.site !== "aircraft") {
      this.crew.setX(target);
      if (stand) this.playCrew("crew-idle", stand.facing);
      work();
    } else {
      this.playCrew("crew-walk", walkFacing);
      this.motion = this.tweens.add({
        targets: this.crew,
        x: target,
        duration: 550,
        ease: "Sine.easeInOut",
        onComplete: () => {
          if (stand) this.playCrew("crew-idle", stand.facing);
          work();
        },
      });
    }
  }

  private arriveSpecialist(presentation: TaskPresentation, _target: number): void {
    if (!this.specialist) {
      this.specialist = this.add.sprite(500, this.floorY, presentation.sheet).setOrigin(0.5, 1).setDepth(4);
    }
    const look = crewLook(presentation.actorCode);
    const pack = specialistPackFor(presentation.actorCode);
    // Electrical Code 3 stands at gen bay X even when no pack texture ships yet.
    const station = resolveBayStation({
      pack,
      electrical: presentation.actorCode === CODE.electrical,
      zone: presentation.zone,
    });
    const standX = Phaser.Math.Clamp(station.x, 60, 450);
    const startX = station.facing === "right" ? Math.min(standX + 80, 460) : Math.max(standX - 80, 20);

    let sheetKey: string = presentation.sheet;
    let frameH: number = SORTIE_SHEETS[presentation.sheet].frameHeight;
    let usingPack = false;
    if (pack) {
      const action = specialistActionFor(presentation.action, pack);
      const resolved = resolveSpecialistKey(this, pack, action, station.facing);
      if (resolved) {
        sheetKey = resolved;
        frameH = SPECIALIST_FRAME.height;
        usingPack = true;
      }
    }

    this.specialist.setTexture(sheetKey, 0).setVisible(true);
    this.specialist.setOrigin(usingPack ? SPECIALIST_PIVOT.x : 0.5, usingPack ? SPECIALIST_PIVOT.y : 1);
    // Pack art is authored in color; legacy sheets keep shop tint for identity.
    if (usingPack) this.specialist.clearTint();
    else this.specialist.setTint(specialistTint(presentation.actorCode));
    this.specialist.setScale(this.crewHeight / Math.max(1, frameH));
    this.specialist.setPosition(startX, this.floorY);
    this.specialist.setFlipX(false);
    // Crew chief stays untinted so two people on the floor never match.
    this.crew.clearTint();
    // Real packs already carry identity; hide the floating portrait chip.
    if (usingPack) {
      this.specialistPortrait?.setVisible(false);
    } else if (this.specialistPortrait && this.textures.exists("crew-portraits")) {
      this.specialistPortrait.setFrame(look.portrait);
      this.specialistPortrait.setVisible(true);
      this.specialistPortrait.setPosition(startX, this.floorY - this.crewHeight - 4);
    }
    // Pack specialists get a short bay station plate + AGE tool cart; both cleared in finishMotion.
    if (pack) {
      this.paintStationLabel(station.label, startX, presentation.actorCode);
      this.paintStationCart(station.x, station.facing);
    }
    if (!this.reduced) {
      if (this.anims.exists(sheetKey)) this.specialist.play(sheetKey, true);
      this.tweens.add({
        targets: this.specialist,
        x: standX,
        duration: 650,
        ease: "Sine.easeOut",
        onUpdate: () => {
          if (pack) this.paintStationLabel(station.label, this.specialist!.x, presentation.actorCode);
          if (!usingPack) {
            this.specialistPortrait?.setPosition(this.specialist!.x, this.floorY - this.crewHeight - 4);
          }
        },
        onComplete: () => {
          if (pack) this.paintStationLabel(station.label, standX, presentation.actorCode);
          if (!usingPack) this.specialistPortrait?.setPosition(standX, this.floorY - this.crewHeight - 4);
        },
      });
    } else {
      this.specialist.setX(standX);
      if (pack) this.paintStationLabel(station.label, standX, presentation.actorCode);
      if (!usingPack) this.specialistPortrait?.setPosition(standX, this.floorY - this.crewHeight - 4);
    }
  }

  /** Floor tool cart parked at the shop station for the arriving pack specialist. */
  private paintStationCart(stationX: number, facing: "left" | "right"): void {
    const key = eqTextureKey("eq_tool_cart_small");
    const dir = facing === "right" ? 1 : -1;
    const cx = Math.round(stationX) - dir * 18;
    if (this.textures.exists(key)) {
      this.bayProp.clear();
      this.bayProp.fillStyle(0x000000, 0.28);
      this.bayProp.fillEllipse(cx, this.floorY - 1, 24, 5);
      if (!this.stationCart) {
        this.stationCart = this.add.image(cx, this.floorY - 1, key).setOrigin(0.5, 1).setDepth(3);
        const scale = 22 / Math.max(1, this.stationCart.height);
        this.stationCart.setScale(scale);
      } else {
        this.stationCart.setTexture(key).setPosition(cx, this.floorY - 1).setVisible(true);
      }
      return;
    }
    this.stationCart?.setVisible(false);
    paintBayToolCart(this.bayProp, {
      x: stationX,
      floorY: this.floorY,
      facing,
      body: HANGAR_HUD.panelSoft,
      frame: HANGAR_HUD.muted,
      accent: HANGAR_HUD.warn,
    });
  }

  /**
   * Hangar plate at the specialist feet: shop badge plus role when it fits, else the
   * station name, kept clear of the finding marker tag.
   */
  private paintStationLabel(text: string, specialistX: number, roleCode?: string): void {
    let label = text;
    if (roleCode) {
      const look = crewLook(roleCode);
      const tagged = crewTag(look.badge, crewLabel(roleCode));
      label = tagged.length <= 22 ? tagged : `${look.badge} · ${text}`;
    }
    const labelX = Phaser.Math.Clamp(Math.round(specialistX) - 28, 8, 338);
    const plateW = Math.min(150, label.length * 6 + 8);
    let labelY = this.floorY - this.crewHeight - 22;
    if (this.activePoint) {
      const marker = markerTagRect(this.activePoint.x, this.activePoint.y, "WORKING");
      labelY = clearOfMarker({ x: labelX - 2, y: labelY - 2, w: plateW, h: 16 }, marker) + 2;
    }
    this.actorLabel.setBlock([label], HANGAR_HUD.warn);
    this.actorLabel.setPosition(labelX, labelY);
    this.actorLabel.setVisible(true);
    this.paintPlate(this.actorPlate, labelX - 2, labelY - 2, plateW, 16);
  }

  private arriveEquipment(node: SortieNode): void {
    const target = this.equipmentParkX(node);
    this.showEquipment(node, 520, false);
    // The team's own tag names it while it rolls in; finishMotion shows the gear's tag.
    this.hideEquipmentLabel();
    const mover = this.eqArt?.visible ? this.eqArt : this.gear;
    if (this.reduced) {
      mover.setX(target);
      return;
    }
    this.tweens.add({ targets: mover, x: target, duration: 700, ease: "Sine.easeOut" });
  }

  private finishMotion(): void {
    if (!this.busy) return;
    this.motion?.stop();
    this.actionTimer?.remove();
    this.motion = undefined;
    this.actionTimer = undefined;
    const completed = this.sortie.nodes.find((node) => node.id === this.state.completedNodeId);
    if (completed?.kind === "equipment") this.showEquipment(completed, this.equipmentParkX(completed), true);
    this.effect.clear();
    this.bayProp?.clear();
    this.stationCart?.setVisible(false);
    // The action icon pip is a separate image; clear it with the highlight.
    this.children.getByName("hangar-action-pip")?.destroy();
    this.ambientCast?.setVisible(true);
    this.crew.setX(this.homeX);
    this.crew.clearTint();
    this.actorLabel.setVisible(false);
    this.actorPlate?.clear();
    this.specialist?.setVisible(false);
    this.specialistPortrait?.setVisible(false);
    this.busy = false;
    this.playCrew(this.state.status === "cleared" ? "crew-celebrate" : "crew-idle", this.homeFacing());
    this.render();
  }

  private drawMarker(): void {
    this.marker.clear();
    this.findingState = resolveFindingMarkerState({
      status: this.state.status,
      busy: this.busy,
      zoneKnown: this.state.zoneKnown,
    });
    if (this.findingState === "unchecked" && !this.state.zoneKnown) {
      this.markerLabel.setVisible(false);
      this.markerPlate?.clear();
      return;
    }
    const point = markerPoint(this, this.airframe.id, this.sortie.zone, writeupText(this.sortie));
    const parked = this.markerWorld(point);
    const x = this.busy && this.activePoint ? this.activePoint.x : parked.x;
    const y = this.busy && this.activePoint ? this.activePoint.y : parked.y;
    const color = findingMarkerColor(this.findingState, HANGAR_HUD);
    // 18px frame so the marker survives the jet art at cabinet size.
    const size = 18;
    const left = Math.round(x) - size / 2;
    const top = Math.round(y) - size / 2;
    this.marker.lineStyle(2, color);
    this.marker.strokeRect(left, top, size, size);
    if (this.findingState === "working") {
      this.marker.fillStyle(color, 0.2);
      this.marker.fillCircle(Math.round(x), Math.round(y), 13);
      this.marker.lineStyle(2, color, 0.95);
      this.marker.strokeCircle(Math.round(x), Math.round(y), 13);
    } else if (this.findingState === "found") {
      this.marker.fillStyle(color, 0.18);
      this.marker.fillRect(left, top, size, size);
    }
    // While the numbered hotspots are up the tag would sit on them: thin frame only.
    if (this.hotspots.length > 0) {
      this.markerLabel.setVisible(false);
      this.markerPlate?.clear();
      return;
    }
    const tag = findingMarkerTag(this.findingState);
    const rect = markerTagRect(x, y, tag);
    this.paintPlate(this.markerPlate, rect.x, rect.y, rect.w, rect.h, color);
    this.markerLabel.setBlock([tag], color);
    this.markerLabel.setPosition(rect.x + 2, rect.y + 2);
    this.markerLabel.setVisible(true);
  }

  private paintAction(presentation: TaskPresentation): void {
    strokeAircraftAction(this.effect, this.activePoint, presentation.site, presentation.action, {
      inspect: COLOR.green,
      other: COLOR.sodium,
    }, this);
  }

  /** Where delivered gear parks: access anchors for the ladder and stand, otherwise the zone's stand. */
  private equipmentParkX(node: SortieNode): number {
    if (!this.rigged) return Phaser.Math.Clamp((this.activePoint?.x ?? 240) - 22, 30, 420);
    const equip = equipmentFromLabel(node.label);
    if (equip.id === "ladder") return accessWorld(this.rigged.layout, this.rigged.rig, "ladder").x;
    if (equip.id === "stand" || equip.id === "b4-stand") return accessWorld(this.rigged.layout, this.rigged.rig, "stand").x;
    return standWorld(this.rigged.layout, this.rigged.rig, standIdForZone(this.rigged.rig, presentationFor(this.sortie, node, this.airframe).zone)).x;
  }

  private showEquipment(node: SortieNode, x: number, parked = false): void {
    const equip = equipmentFromLabel(node.label);
    const art = resolveEquipmentTexture(this, equip.artKey);
    const kind = gearKind(node.label);
    const placeX = parked || this.rigged ? x : Phaser.Math.Clamp(x - 22, 30, 420);
    if (art) {
      this.gear.setVisible(false);
      if (!this.eqArt) this.eqArt = this.add.image(0, 0, art).setOrigin(.5, 1).setDepth(3);
      else this.eqArt.setTexture(art).setVisible(true);
      const height = this.crewHeight * gearHeightFactor(kind, this.airframe.id, true);
      const scale = height / Math.max(1, this.eqArt.height);
      this.eqArt.setScale(scale).setPosition(placeX, this.floorY);
      this.placeEquipmentLabel(equip.label, this.eqArt.x);
      return;
    }
    // F-15EX / Kadena: never fall back to legacy gear sheets for mapped AGE props.
    if (this.airframe.id === "f15ex" && KADENA_EQ_FILES.has(equip.artKey)) {
      this.gear.setVisible(false);
      this.eqArt?.setVisible(false);
      this.placeEquipmentLabel(equip.label, x);
      return;
    }
    this.eqArt?.setVisible(false);
    const key = legacyGearSheetKey(kind);
    this.gear.setTexture(key, 0).setPosition(placeX, this.floorY);
    const height = this.crewHeight * gearHeightFactor(kind, this.airframe.id, false);
    this.gear.setScale(height / SORTIE_SHEETS[key].frameHeight).setVisible(true);
    if (!this.reduced) this.gear.play(key);
    this.placeEquipmentLabel(equip.label, this.gear.x);
  }

  /** Gear name on a dark plate: bare sodium text over the tail art was unreadable. */
  private paintPlate(
    plate: Phaser.GameObjects.Graphics | undefined,
    x: number,
    y: number,
    w: number,
    h: number,
    edge: number = HANGAR_HUD.warn,
  ): void {
    if (!plate) return;
    plate.clear();
    plate.fillStyle(0x000000, 0.82);
    plate.fillRect(x, y, w, h);
    plate.lineStyle(1, edge, 1);
    plate.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  private placeEquipmentLabel(text: string, centreX: number): void {
    // On the F-15EX the label sat over the tail, on top of the FOUND marker. It goes on
    // the floor under the cart there, above the footer (which starts at y 202).
    const below = this.useMackeyHud && this.floorY + 14 <= 202;
    const width = text.length * 6;
    const x = below ? Phaser.Math.Clamp(Math.round(centreX - width / 2), 8, 472 - width) : Phaser.Math.Clamp(centreX - 35, 8, 320);
    const y = below ? this.floorY + 3 : this.floorY - 66;
    this.equipmentLabel.setBlock([text], COLOR.sodium);
    this.equipmentLabel.setPosition(x, y).setVisible(true);
    this.paintPlate(this.equipmentPlate, x - 2, y - 2, text.length * 6 + 6, 11);
  }

  private hideEquipmentLabel(): void {
    this.equipmentLabel.setVisible(false);
    this.equipmentPlate?.clear();
  }

  private drawHangar(): void {
    this.add.rectangle(240, 135, SCREEN_WORLD.width, SCREEN_WORLD.height, COLOR.bg);
    const fuselage = resolveFuselageTexture(this, this.airframe.id);
    this.usesBayHero = fuselage.usesBayHero || isAirpowerPicker(this.airframe.id);
    // Painted hero art (2172px for the F-15EX) is drawn at about a seventh of its size.
    // The game's pixelArt default samples nearest-neighbour, which aliased it badly.
    if (this.usesBayHero) this.textures.get(fuselage.key).setFilter(Phaser.Textures.FilterMode.LINEAR);
    // Temporary image to measure bounds before final placement. Rigged jets skip the scan.
    this.jet = this.add.image(0, 0, fuselage.key).setOrigin(0).setDepth(2).setVisible(false);
    const rigged = bayRigPlacement(this.airframe.id);
    this.rigged = rigged ?? undefined;
    const layout = rigged ? rigged.layout : bayAircraftLayout(this.airframe.id, spriteSpan(this.jet.texture), this.usesBayHero);
    this.floorY = layout.floorY;
    paintBayStage(this, this.hangarKind, this.floorY, rigged ?? undefined);
    this.jet.setVisible(true).setScale(layout.scale).setPosition(layout.x, layout.y);
    // ZZ hangar side faces left. Never flipX: that mirrors ZZ / AF markings.
    this.jet.setFlipX(false);
    this.add.ellipse(240, this.floorY - 2, layout.visibleWidth * .9, 8, 0x000000, 0.32).setDepth(2);
    this.crewHeight = Math.max(this.airframe.id === "f15ex" ? 34 : 28, layout.crewHeight);
    // Nose stand from the rig. Unrigged jets keep the old home.
    this.homeX = rigged ? standWorld(rigged.layout, rigged.rig, "nose").x : this.airframe.id === "f15ex" ? 108 : 80;
    if (rigged) {
      this.cast?.destroy();
      this.cast = placeBaySpecialistCast(this, this, {
        floorY: this.floorY,
        scale: this.crewHeight / SPECIALIST_FRAME.height,
        depth: 4,
        omit: ["crew_chief"],
        rig: rigged.rig,
        layout: rigged.layout,
      });
    }
    this.crew = this.add.sprite(this.homeX, this.floorY, "crew-idle").setOrigin(.5, 1).setDepth(4);
    // Crew chief stays the default navy look; specialists get shop tint + portrait.
    this.crew.clearTint();
    // Distant shop presence on the F-15EX bay: one idle fuels hand at low alpha,
    // parked out of the way and hidden the moment a live specialist walks on.
    if (this.airframe.id === "f15ex") {
      const cast = placeBaySpecialistCast(this, this, {
        floorY: this.floorY,
        packs: ["fuels"],
        scale: 0.12,
        depth: 1,
      });
      for (const member of cast.members) member.sprite.setAlpha(0.5);
      this.ambientCast = cast;
    }
    this.specialist = this.add.sprite(500, this.floorY, "crew-walk").setOrigin(.5, 1).setDepth(4).setVisible(false);
    this.specialistPortrait = this.add.image(500, this.floorY - this.crewHeight - 8, "crew-portraits", 0)
      .setOrigin(0.5, 1)
      .setDepth(5)
      .setVisible(false);
    this.specialistPortrait.setDisplaySize(28, 36);
    this.gear = this.add.sprite(520, this.floorY, "gear-b4").setOrigin(.5, 1).setDepth(3).setVisible(false);
    this.marker = this.add.graphics().setDepth(5);
    this.effect = this.add.graphics().setDepth(5);
    this.bayProp = this.add.graphics().setDepth(3);
    this.actorPlate = this.add.graphics().setDepth(5);
    this.markerPlate = this.add.graphics().setDepth(5);
    this.reward = new PixelBlock(this, 0, 48).setDepth(7);
    this.equipmentPlate = this.add.graphics().setDepth(5);
    this.equipmentLabel = new PixelBlock(this, 0, 0).setDepth(6).setVisible(false);
    this.actorLabel = new PixelBlock(this, 0, 0).setDepth(6).setVisible(false);
    this.playCrew("crew-tablet", this.homeFacing());
  }

  private homeFacing(): "left" | "right" {
    if (!this.rigged) return this.homeX > 240 ? "left" : "right";
    return standWorld(this.rigged.layout, this.rigged.rig, "nose").facing;
  }

  private standForZone(zone: Zone): ReturnType<typeof standWorld> | undefined {
    if (!this.rigged) return undefined;
    return standWorld(this.rigged.layout, this.rigged.rig, standIdForZone(this.rigged.rig, zone));
  }

  /** Texture pixel to world, with the rig's explicit flip. Unrigged jets use the image transform. */
  private markerWorld(point: { x: number; y: number }): { x: number; y: number } {
    if (!this.rigged) {
      return { x: this.jet.x + point.x * this.jet.scaleX, y: this.jet.y + point.y * this.jet.scaleY };
    }
    const [w, h] = this.rigged.rig.texture.size;
    return normWorld(this.rigged.layout, this.rigged.rig, point.x / w, point.y / h);
  }

  /** ?debug=anchors stays out of the main bundle until the query is set. */
  private mountAnchorDebug(): void {
    if (!this.rigged) return;
    if (new URLSearchParams(window.location.search).get("debug") !== "anchors") return;
    const rigged = this.rigged;
    void import("../dev/rig-debug.ts").then(({ mountRigDebug }) => {
      mountRigDebug(this, rigged.layout, rigged.rig);
    });
  }

  private prepareSheets(): void {
    for (const [key, sheet] of Object.entries(SORTIE_SHEETS)) {
      if (this.anims.exists(key)) continue;
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { start: 0, end: sheet.frames - 1 }), frameRate: sheet.fps, repeat: key.startsWith("gear-") ? 0 : -1 });
    }
    prepareSpecialistAnims(this);
  }

  private playCrew(key: SortieSheetKey, facing?: "left" | "right"): void {
    const pack = specialistPackFor(this.airframe.id === "f15ex" ? CODE.crewF15 : "");
    const face = facing ?? (this.crew.x > 240 ? "left" : "right");
    const actionMap: Partial<Record<SortieSheetKey, "idle" | "walk" | "inspect" | "tablet" | "celebrate">> = {
      "crew-idle": "idle",
      "crew-walk": "walk",
      "crew-inspect": "inspect",
      "crew-tablet": "tablet",
      "crew-celebrate": "celebrate",
    };
    const action = actionMap[key];
    const resolved = pack && action ? resolveSpecialistKey(this, pack, action, face) : null;
    if (resolved) {
      this.crew.clearTint();
      this.crew.setOrigin(SPECIALIST_PIVOT.x, SPECIALIST_PIVOT.y);
      this.crew.setTexture(resolved, 0).setScale(this.crewHeight / SPECIALIST_FRAME.height);
      if (this.reduced) this.crew.anims.stop();
      else if (this.anims.exists(resolved)) this.crew.play(resolved, true);
      this.crew.setFlipX(false);
      return;
    }
    this.crew.setOrigin(0.5, 1);
    this.crew.setTexture(key, 0).setScale(this.crewHeight / SORTIE_SHEETS[key].frameHeight);
    if (this.reduced) this.crew.anims.stop();
    else this.crew.play(key, true);
    this.crew.setFlipX(face === "left");
  }

  private finish(): void {
    if (this.busy || this.state.status !== "cleared") return;
    const practice = isPractice(this.game.registry);
    ensureAircraftState(this.game.registry, this.airframe.id, this.airframe.tail);
    if (!practice) {
      const released = this.sortie.nodes.some((node) => node.kind === "release");
      if (released) markReleaseApproved(this.game.registry);
      if (this.sortie.id === "f22a" || this.sortie.id.startsWith("f22a-radar")) {
        patchAircraftState(this.game.registry, {
          radarReady: true,
          openDiscrepancies: [],
          tutorialBeat: "hangar",
        });
      }
      if (this.sortie.id === "f22a-tire") {
        patchAircraftState(this.game.registry, {
          tireReady: true,
          weaponsPostLoadDone: true,
          openDiscrepancies: [],
          tutorialBeat: "tire",
        });
      }
      if (this.sortie.id === "f15ex-generator") {
        patchAircraftState(this.game.registry, {
          generatorReady: true,
          inspected: true,
          prdWorked: true,
          groundFindCleared: true,
          openDiscrepancies: [],
          // Generator tutor complete; later hangar recoveries randomize scenarios.
          tutorialBeat: "open",
        });
      }
      if (this.sortie.id === "f22a-canopy" || this.sortie.id === "f15ex-canopy") {
        patchAircraftState(this.game.registry, {
          openDiscrepancies: [],
          canopyCleared: true,
          erWalkaroundPending: false,
        });
        this.setRadio(erApproveCopy());
      }
      if (released && this.sortie.nodes.some((node) => node.kind === "release")) {
        offerFlightTutorial(this.game.registry);
        this.setRadio(erApproveCopy());
      }
    }
    setRunResult(this.game.registry, {
      airframeId: this.airframe.id, mds: this.airframe.mds, sortieId: this.sortie.id,
      score: this.state.score, ledger: this.state.ledger, status: "cleared",
      practice,
      chain: orderedNodes(this.sortie).map((node) => `${readable(node.label)} - ${roleInfo(node.afscCode).name}`),
      parallelNote: parallelNote(this.sortie, (code) => roleInfo(code).name),
      learningObjective: this.sortie.learningObjective, missedPrompt: this.state.missedPrompt,
      owningSpecialty: faultOwnerLabel(this.sortie), taskOrder: taskOrder(this.sortie),
    });
    sfx.saved();
    this.scene.start("debrief");
  }
}

