import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { jobById, randomHangarJobForAirframe, randomJobForAirframe } from "../../content/sorties/index.ts";
import { CabinetControls, CabinetDialog, cabinetBackground, cabinetHeading } from "../cabinet-ui.ts";
import { compactLines } from "../cabinet-layout.ts";
import { bindKeys } from "../keys.ts";
import { paintMackeyResultScreen } from "../mackey-result-chrome.ts";
import { preloadHangarUiArt } from "../hangar-ui-assets.ts";
import { preloadSpecialistPacks } from "../specialist-load.ts";
import { addBanner, addScanlines, focusGame, PixelBlock } from "../pixel-text.ts";
import { flightPrepNote, getAircraftState } from "../aircraft-state.ts";
import { prefersTouch } from "../flight-touch.ts";
import { canFly, getRunResult, missionConnectLabel, setPractice, setSortieId } from "../session.ts";
import { COLOR } from "../theme.ts";
import { FLIGHT_CONTROLS_DEBRIEF } from "../hud/controls-copy.ts";
import { beginFlightTutorial } from "../training-flow.ts";
import { startIntroduction } from "./WelcomeScene.ts";
import { spellOutEr } from "../hangar-copy.ts";
import { missionConnectMode } from "../../content/hangar-env.ts";

export class DebriefScene extends Phaser.Scene {
  constructor() { super("debrief"); }

  preload(): void {
    preloadHangarUiArt(this);
    preloadSpecialistPacks(this);
    if (!this.textures.exists("f15ex-side-zz")) {
      this.load.image("f15ex-side-zz", "airpower/f15ex/side/f15ex_side_zz.webp");
    }
  }

  create(): void {
    focusGame(this);
    music.play("hangar");
    const result = getRunResult(this.game.registry);
    if (!result) { this.scene.start("base"); return; }
    const aircraft = getAircraftState(this.game.registry);
    const mackey = result.airframeId === "f15ex";

    const releaseLine = !result.practice && aircraft?.release === "approved"
      ? "PRO SUPER: EXCEPTIONAL RELEASE APPROVED."
      : !result.practice && aircraft?.release === "denied"
        ? `PRO SUPER DENIED: ${aircraft.releaseReason}`
        : "";

    const options: { label: string; action: () => void }[] = [];
    if (!result.practice) options.push({ label: "HIGH SCORES", action: () => this.scene.start("high-score") });
    options.push({
      label: result.practice ? "START FIRST JOB" : "NEXT JOB",
      action: () => {
        const next = nextMaintenanceJob(result.airframeId, result.practice, this.game.registry);
        if (!next) throw new Error(`No jobs available for ${result.airframeId}`);
        setSortieId(this.game.registry, next.id);
        setPractice(this.game.registry, false);
        this.scene.start("sortie");
      },
    });
    options.push({
      label: "CHANGE JET",
      action: () => {
        setPractice(this.game.registry, false);
        this.scene.start("airframe");
      },
    });
    if (!result.practice) {
      options.push({
        label: "REPLAY JOB",
        action: () => {
          setSortieId(this.game.registry, result.sortieId);
          setPractice(this.game.registry, false);
          this.scene.start("sortie");
        },
      });
    }
    // The Mackey action rail holds six rows, so REFUEL JET takes the REPLAY INTRO slot there.
    if (mackey) options.push({ label: "REFUEL JET", action: () => this.scene.start("refuel") });
    else options.push({ label: "REPLAY INTRO", action: () => startIntroduction(this) });
    if (canFly(result, this.game.registry)) {
      const tutorialFly = aircraft?.flightTutorialPending === true || aircraft?.tutorialBeat === "flightTutorial";
      // Released means the next move is to fly: it leads the list and takes the focus,
      // so the loop runs fly -> fix -> release -> fly (it sat last, behind HIGH SCORES).
      options.unshift({
        label: tutorialFly ? "FLY TUTORIAL" : mackey ? "FLY THE NEXT SORTIE" : missionConnectLabel(result.airframeId),
        action: () => {
          if (tutorialFly) beginFlightTutorial(this.game.registry);
          const mode = missionConnectMode(result.airframeId);
          this.scene.start(mode === "raid" ? "launch" : "mission-connect");
        },
      });
    }

    let dialog: CabinetDialog | undefined;
    const help = () => {
      dialog = new CabinetDialog(this, mackey ? "TEAM RECAP" : "YOUR TEAM'S WORK",
        `${result.learningObjective} ${result.chain.join(". ")}. ${result.parallelNote ?? ""} `
        + (result.practice ? "Practice. No points submitted. " : "Support 1000, final 5000, complete 10000. Hints free. ")
        + (canFly(result, this.game.registry)
          ? missionConnectMode(result.airframeId) === "raid"
            ? `${flightPrepNote(aircraft)} ${prefersTouch() ? "Hold the arrows to steer and GUN or MISSILE to fire; tap FLARE." : FLIGHT_CONTROLS_DEBRIEF}`
            : `${missionConnectLabel(result.airframeId)} is training fiction only.`
          : "Exceptional release required before mission connect."),
        () => { dialog = undefined; });
    };

    if (mackey) {
      const flights = aircraft?.flightsCompleted ?? 1;
      const released = aircraft?.release === "approved";
      const screen = paintMackeyResultScreen(this, {
        title: "AFTER ACTION",
        mds: result.mds,
        tail: aircraft?.tail,
        cycle: flights + 1,
        sorties: flights,
        readiness: released ? 100 : 82,
        statusChip: result.practice ? "PRACTICE" : released ? "READY" : "POINTS",
        // Wrapped to fit, never cut off mid-sentence; "ER" spelled out for new players.
        debriefLines: [
          result.practice ? "PRACTICE RUN." : `POINTS ${result.score}`,
          // The objective gets the panel's rows; the team order is in the H recap.
          ...compactLines(spellOutEr(result.learningObjective), 36, 7).map((line) => line.toUpperCase()),
        ],
        faultTitle: "STATUS",
        faultLines: released
          ? ["ER APPROVED", "CLEARED FLY"]
          : aircraft?.openDiscrepancies?.length
            ? ["OPEN WRITEUP", "HOLD LAUNCH"]
            : ["JOB COMPLETE", "STAND BY"],
        faultDetail: releaseLine ? "PRO SUPER" : "TRAINING",
        // No speech line: it took three of the panel's eight rows and cut the objective off.
        jetKey: "f15ex-side-zz",
      }, options.slice(0, 6));

      bindKeys(this, (event) => {
        if (dialog) dialog.handleKey(event);
        else if (event.key.toLowerCase() === "h") help();
        else screen.handleKey(event);
      });
      return;
    }

    cabinetBackground(this, result.airframeId);
    cabinetHeading(this, "AFTER ACTION / JOB COMPLETE");
    const copy = new PixelBlock(this, 12, 34).setDepth(20);
    copy.setBlock([
      `${result.mds}  ${result.practice ? "PRACTICE - NO SCORE SUBMITTED" : `TEAM POINTS ${result.score}`}`,
      "",
      ...compactLines(result.learningObjective, 74, 3),
      "",
      "TASK ORDER:",
      ...compactLines(result.taskOrder, 74, 2),
      "",
      ...(releaseLine ? [...compactLines(releaseLine, 74, 2), ""] : []),
      ...(!result.practice ? [...compactLines(flightPrepNote(aircraft), 74, 2), ""] : []),
      ...(result.practice
        ? compactLines(`READY FOR A ${result.mds} JOB.`, 74, 1)
        : ["A WRONG CALL KEEPS THE POINTS YOU ALREADY HAVE."]),
      "H: FULL RECAP AND TEAM DETAILS",
    ], COLOR.text);

    const controls = new CabinetControls(this);
    controls.set(options.map((option, index) => ({
      ...option,
      label: `${index + 1} ${option.label}`,
      x: 8 + (index % 2) * 236,
      y: 154 + Math.floor(index / 2) * 32,
      width: 228,
      height: 28,
    })));
    const helpControls = new CabinetControls(this);
    helpControls.set([{ label: "H DETAILS", x: 392, y: 2, width: 84, height: 18, action: help }]);
    bindKeys(this, (event) => {
      if (dialog) dialog.handleKey(event);
      else if (event.key.toLowerCase() === "h") help();
      else controls.handleKey(event);
    });
    addBanner(this);
    addScanlines(this);
  }
}

function nextMaintenanceJob(
  airframeId: string,
  practice: boolean,
  registry: { get: (key: string) => unknown },
) {
  if (airframeId === "f22a") {
    if (practice) return jobById("f22a");
    const beat = getAircraftState(registry)?.tutorialBeat;
    if (beat === "tire") return jobById("f22a-tire") ?? randomJobForAirframe(airframeId);
  }
  if (airframeId === "f15ex") {
    if (practice) return jobById("f15ex-generator");
    const beat = getAircraftState(registry)?.tutorialBeat;
    // First hangar beat after teaser stays on the generator tutor.
    if (beat === "hangar" || beat === "teaser") {
      const aircraft = getAircraftState(registry);
      if (!aircraft?.generatorReady) {
        return jobById("f15ex-generator") ?? randomHangarJobForAirframe(airframeId);
      }
    }
    return randomHangarJobForAirframe(airframeId);
  }
  return randomHangarJobForAirframe(airframeId);
}
