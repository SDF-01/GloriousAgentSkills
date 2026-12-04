import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { flightOutcomeLine, flightStatLines } from "../flight-outcome.ts";
import { hangarJobPool, jobById, randomHangarJobForAirframe } from "../../content/sorties/index.ts";
import { pickWriteup } from "../tasks/hangar-link.ts";
import { CabinetControls, cabinetBackground, cabinetHeading } from "../cabinet-ui.ts";
import { compactLines } from "../cabinet-layout.ts";
import { bindKeys } from "../keys.ts";
import { paintMackeyResultScreen } from "../mackey-result-chrome.ts";
import { preloadHangarUiArt } from "../hangar-ui-assets.ts";
import { preloadSpecialistPacks } from "../specialist-load.ts";
import { addBanner, addScanlines, focusGame, PixelBlock } from "../pixel-text.ts";
import {
  flightPrepNote,
  getAircraftState,
  hangarJobIdFor,
  patchAircraftState,
  recordFlightComplete,
} from "../aircraft-state.ts";
import { getFlightReport, getRunResult, setPractice, setSortieId } from "../session.ts";
import { newTrainingSession } from "../training-flow.ts";
import { COLOR } from "../theme.ts";

export class FlightResultScene extends Phaser.Scene {
  constructor() { super("flight-result"); }

  preload(): void {
    preloadHangarUiArt(this);
    preloadSpecialistPacks(this);
    if (!this.textures.exists("f15ex-side-zz")) {
      this.load.image("f15ex-side-zz", "airpower/f15ex/side/f15ex_side_zz.webp");
    }
    void import("./SortieScene.ts");
  }

  create(): void {
    focusGame(this);
    music.play("hangar");
    const result = getRunResult(this.game.registry);
    const report = getFlightReport(this.game.registry);
    if (!result || !report) { newTrainingSession(this.game.registry); this.scene.start("attract"); return; }
    const prior = getAircraftState(this.game.registry);
    const teaser = prior?.teaserFlight === true || prior?.openingDegradedFlight === true || prior?.tutorialBeat === "teaser";
    const flightTut = prior?.flightTutorialPending === true || prior?.tutorialBeat === "flightTutorial";
    recordFlightComplete(this.game.registry);

    const aircraft = getAircraftState(this.game.registry);
    const recoveredToHangar = teaser || aircraft?.tutorialBeat === "hangar";
    const mackey = result.airframeId === "f15ex";
    const title = recoveredToHangar
      ? (report.fail === "damage" ? "SHOT DOWN" : report.phase === "failed" && report.fail ? "TEASER ENDED" : "RECOVER / HANGAR")
      : flightTut ? "FLIGHT TUTORIAL DONE" : "FLIGHT RESULT";
    const stats = flightStatLines(report.elapsed, aircraft?.aim9x ?? 2, aircraft?.aim120 ?? 4, result.score);

    const nextBeat = recoveredToHangar
      ? aircraft?.airframeId === "f15ex"
        ? "Code 3 left gen. Radio Expediter."
        : aircraft?.airframeId === "f22a"
          ? "Radar writeup waiting. Radio Expediter."
          : "Postflight writeup waiting in hangar."
      : aircraft?.tutorialBeat === "open"
        ? "Flight tutorial complete. Keep same jet."
        : aircraft?.tutorialBeat === "tire"
          ? "Tire writeup waiting in hangar."
          : "";

    // Every F-15EX sortie after the tutorials lands with a new pilot writeup, drawn at
    // random, so the loop keeps going: fly -> fix -> release -> fly. It used to land
    // clean with nowhere to go but the recap and high scores.
    const nextJob = mackey && !recoveredToHangar && aircraft && aircraft.tutorialBeat !== "tire"
      ? pickWriteup(hangarJobPool(aircraft.airframeId))
      : undefined;
    const writeup = nextJob?.title ?? "POSTFLIGHT WRITEUP";
    if (nextJob) patchAircraftState(this.game.registry, { openDiscrepancies: [writeup] });

    const actions: { label: string; action: () => void }[] = [];
    if (nextJob) {
      actions.push({
        label: "OPEN HANGAR WRITEUP",
        action: () => {
          setSortieId(this.game.registry, nextJob.id);
          setPractice(this.game.registry, false);
          this.scene.start("sortie");
        },
      });
      actions.push({ label: "MAINTENANCE RECAP", action: () => this.scene.start("debrief") });
      actions.push({ label: "HIGH SCORES", action: () => this.scene.start("high-score") });
    } else if (recoveredToHangar && aircraft) {
      actions.push({
        label: mackey ? "PROCEED TO HANGAR" : "OPEN HANGAR WRITEUP",
        action: () => {
          const fixed = hangarJobIdFor(aircraft);
          const job = fixed === "f15ex-generator" || fixed === "f22a" || fixed === "f22a-tire"
            ? jobById(fixed)
            : randomHangarJobForAirframe(aircraft.airframeId) ?? jobById(fixed);
          setSortieId(this.game.registry, job?.id ?? fixed);
          setPractice(this.game.registry, false);
          this.scene.start("sortie");
        },
      });
      if (!mackey) actions.push({ label: "HIGH SCORES", action: () => this.scene.start("high-score") });
    } else if (aircraft?.tutorialBeat === "tire") {
      actions.push({ label: "MAINTENANCE RECAP", action: () => this.scene.start("debrief") });
      actions.push({
        label: "OPEN TIRE WRITEUP",
        action: () => {
          const job = jobById("f22a-tire");
          if (!job) { this.scene.start("debrief"); return; }
          setSortieId(this.game.registry, job.id);
          setPractice(this.game.registry, false);
          this.scene.start("sortie");
        },
      });
      actions.push({ label: "HIGH SCORES", action: () => this.scene.start("high-score") });
    } else {
      actions.push({ label: "MAINTENANCE RECAP", action: () => this.scene.start("debrief") });
      if (aircraft && aircraft.tutorialBeat === "open" && aircraft.release !== "approved") {
        actions.push({
          label: "BACK TO HANGAR",
          action: () => {
            const job = randomHangarJobForAirframe(aircraft.airframeId)
              ?? jobById(hangarJobIdFor(aircraft));
            setSortieId(this.game.registry, job?.id ?? aircraft.airframeId);
            setPractice(this.game.registry, false);
            this.scene.start("sortie");
          },
        });
      }
      actions.push({ label: "HIGH SCORES", action: () => this.scene.start("high-score") });
    }

    if (mackey) {
      const flights = aircraft?.flightsCompleted ?? 1;
      const screen = paintMackeyResultScreen(this, {
        // Recover path: base only. Client asked to drop "/ RECOVER" from the info bar.
        title: recoveredToHangar ? "" : flightTut ? "TUTORIAL" : "RESULT",
        mds: result.mds,
        tail: aircraft?.tail,
        cycle: flights + 1,
        sorties: flights,
        readiness: recoveredToHangar || nextJob ? 74 : 92,
        statusChip: recoveredToHangar ? "CODE 3" : nextJob ? "WRITEUP" : "READY",
        debriefLines: recoveredToHangar
          ? [
            "MISSION COMPLETE.",
            "CODE 3 LEFT GENERATOR.",
            "CONTACT EXPEDITER FOR ASSISTANCE.",
          ]
          : [
            flightOutcomeLine(report.fail, report.phase).toUpperCase(),
            `FLIGHT ${Math.round(report.elapsed)}S`,
            `9X ${aircraft?.aim9x ?? 2}   120 ${aircraft?.aim120 ?? 4}`,
            `POINTS ${result.score}`,
            "FLIGHT NEVER CHANGES MAINT POINTS.",
          ].filter(Boolean),
        // "FAULT" draws the red panel; a clean jet gets the green STATUS panel.
        faultTitle: recoveredToHangar || nextJob ? "FAULT" : "STATUS",
        faultLines: recoveredToHangar
          ? ["CODE 3", "LEFT GENERATOR"]
          : nextJob
            ? compactLines(writeup, 22, 3)
            : ["NONE", "JET READY"],
        faultDetail: recoveredToHangar || nextJob ? "PILOT REPORTED" : "CLEAR",
        speechName: recoveredToHangar ? undefined : "EXPEDITER",
        speechLine: recoveredToHangar
          ? undefined
          : nextJob
            ? `Pilot wrote up ${writeup.toLowerCase()}. Bring it to the hangar.`
            : nextBeat || flightPrepNote(aircraft),
        jetKey: "f15ex-side-zz",
      }, actions);
      bindKeys(this, (event) => screen.handleKey(event));
      return;
    }

    cabinetBackground(this, result.airframeId);
    cabinetHeading(this, title);
    const copy = new PixelBlock(this, 16, 62).setDepth(20);
    copy.setBlock([
      ...compactLines(recoveredToHangar
        ? report.fail === "damage"
          ? "Shot down. The same tail is back in the bay."
          : report.phase === "failed" && report.fail
            ? "Teaser ended early. The same tail is back in the bay."
            : "Teaser hop is done. The same tail is back in the bay."
        : flightOutcomeLine(report.fail, report.phase), 74, 2),
      "",
      `${result.mds}`,
      ...stats,
      "",
      ...compactLines(flightPrepNote(aircraft), 74, 2),
      ...(nextBeat ? ["", ...compactLines(nextBeat, 74, 2)] : []),
      "",
      "FLIGHT NEVER CHANGES MAINT POINTS.",
    ], COLOR.text);

    const controls = new CabinetControls(this);
    controls.set(actions.map((item, index) => ({
      ...item,
      label: `${index + 1} ${item.label}`,
      x: 16,
      y: 183 + index * 28,
      width: 448,
      height: 26,
    })));
    bindKeys(this, (event) => controls.handleKey(event));
    addBanner(this);
    addScanlines(this);
  }
}
