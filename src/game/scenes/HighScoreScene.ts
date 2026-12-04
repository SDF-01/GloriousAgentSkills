import Phaser from "phaser";
import { sfx } from "../../audio/sfx.ts";
import { CabinetControls, CabinetDialog, cabinetBackground, cabinetHeading } from "../cabinet-ui.ts";
import { bindKeys, directionOf, isBack, isConfirm } from "../keys.ts";
import { addBanner, addScanlines, focusGame, PixelBlock } from "../pixel-text.ts";
import { clearScores, loadScores, qualifies, saveScore, type SavedScore } from "../scores.ts";
import { getRunResult, setRunResult } from "../session.ts";
import { COLOR } from "../theme.ts";
import { newTrainingSession } from "../training-flow.ts";

export class HighScoreScene extends Phaser.Scene {
  private letters = [0, 0, 0];
  private slot = 0;
  private entering = false;
  private controls!: CabinetControls;
  private board!: PixelBlock;
  private entry!: PixelBlock;
  private status!: PixelBlock;
  private dialog?: CabinetDialog;

  constructor() { super("high-score"); }

  create(): void {
    focusGame(this);
    const result = getRunResult(this.game.registry);
    if (result?.practice) { this.scene.start("debrief"); return; }
    this.letters = [0, 0, 0];
    this.slot = 0;
    this.dialog = undefined;
    cabinetBackground(this, result?.airframeId);
    cabinetHeading(this, "HIGH SCORES");
    this.entry = new PixelBlock(this, 12, 28);
    this.status = new PixelBlock(this, 12, 177);
    this.board = new PixelBlock(this, 72, 76);
    this.controls = new CabinetControls(this);
    this.loadBoard();
    bindKeys(this, (event) => {
      if (event.repeat) return;
      if (this.dialog) { this.dialog.handleKey(event); return; }
      if (isBack(event)) { this.scene.start("debrief"); return; }
      if (this.entering) {
        const direction = directionOf(event);
        if (direction === "up" || direction === "down") this.shift(direction === "up" ? 1 : -1);
        if (direction === "left" || direction === "right") this.slot = (this.slot + (direction === "left" ? 2 : 1)) % 3;
        if (isConfirm(event)) {
          if (this.slot < 2) this.slot += 1;
          else this.save();
        }
        this.renderEntry();
      } else this.controls.handleKey(event);
    });
    addBanner(this);
    addScanlines(this);
  }

  private loadBoard(): void {
    let scores: SavedScore[];
    try {
      scores = loadScores();
    } catch (error) {
      console.error("Could not load maintenance scores", error);
      this.entering = false;
      this.entry.setBlock(["SCORES COULD NOT BE READ."], COLOR.sodium);
      this.status.setBlock(["STORAGE MAY BE BLOCKED OR INVALID.", "EXISTING DATA WAS NOT ERASED."], COLOR.text);
      this.controls.set([
        { label: "1 RETRY", x: 12, y: 211, width: 148, height: 28, action: () => this.loadBoard() },
        { label: "2 BACK TO RECAP", x: 166, y: 211, width: 148, height: 28, action: () => this.scene.start("debrief") },
        { label: "3 RESET SCORES", x: 320, y: 211, width: 148, height: 28, action: () => this.confirmReset() },
      ]);
      return;
    }
    const result = getRunResult(this.game.registry);
    this.entering = !!result && !result.scoreSubmitted && qualifies(result.score, scores);
    this.drawBoard(scores);
    this.status.setBlock(["L: LEARNING POINTS   A: LEGACY ARCADE POINTS", "DIFFERENT FORMULAS. NOT DIRECTLY COMPARABLE."], COLOR.dim);
    if (this.entering) {
      this.renderEntry();
      this.controls.set([
        { label: "- LETTER", x: 12, y: 47, width: 102, height: 22, action: () => this.shift(-1) },
        { label: "+ LETTER", x: 122, y: 47, width: 102, height: 22, action: () => this.shift(1) },
        { label: "NEXT SLOT", x: 232, y: 47, width: 108, height: 22, action: () => { this.slot = (this.slot + 1) % 3; this.renderEntry(); } },
        { label: "SAVE", x: 348, y: 47, width: 120, height: 22, action: () => this.save() },
        { label: "BACK TO RECAP", x: 12, y: 211, width: 456, height: 28, action: () => this.scene.start("debrief") },
      ]);
    } else {
      this.entry.setBlock([result?.scoreSubmitted ? "THREE LETTERS ARE ON THE BOARD." : "THE JOB IS IN. THREE LETTERS IF YOU WANT THE BOARD."], COLOR.green);
      this.controls.set([
        { label: "1 BACK TO RECAP", x: 12, y: 211, width: 148, height: 28, action: () => this.scene.start("debrief") },
        { label: "2 NEW SESSION", x: 166, y: 211, width: 148, height: 28, action: () => {
          newTrainingSession(this.game.registry);
          this.scene.start("base");
        } },
        ...(scores.length ? [{ label: "3 RESET SCORES", x: 320, y: 211, width: 148, height: 28, action: () => this.confirmReset() }] : []),
      ]);
    }
  }

  /** Second step: nothing is erased until the player picks YES, ERASE. */
  private confirmReset(): void {
    this.entering = false;
    this.entry.setBlock(["ERASE EVERY SAVED SCORE ON THIS BROWSER?"], COLOR.sodium);
    this.status.setBlock(["THIS CANNOT BE UNDONE."], COLOR.text);
    this.controls.set([
      { label: "1 NO, KEEP SCORES", x: 12, y: 211, width: 220, height: 28, action: () => this.loadBoard() },
      { label: "2 YES, ERASE", x: 240, y: 211, width: 228, height: 28, action: () => this.resetScores() },
    ]);
  }

  private resetScores(): void {
    if (!clearScores()) {
      this.dialog = new CabinetDialog(this, "SCORES NOT ERASED", "Browser storage is blocked, so the saved scores could not be changed.", () => { this.dialog = undefined; });
      return;
    }
    sfx.saved();
    this.loadBoard();
    if (!this.entering) this.entry.setBlock(["SCORES ERASED."], COLOR.green);
  }

  private drawBoard(scores: SavedScore[]): void {
    this.board.setBlock(scores.length ? scores.map((score, index) =>
      `${String(index + 1).padStart(2, " ")} ${score.initials} ${score.mds.padEnd(7)} ${String(score.score).padStart(6, "0")} ${score.scoringVersion === "learning-v1" ? "L" : "A"}`) : ["NO SCORES YET"], COLOR.text);
  }

  private shift(delta: number): void {
    this.letters[this.slot] = ((this.letters[this.slot] ?? 0) + delta + 26) % 26;
    this.renderEntry();
    sfx.move();
  }

  private renderEntry(): void {
    if (!this.entering) return;
    this.entry.setBlock([
      `INITIALS ${this.letters.map((letter, index) => `${index === this.slot ? "(" : " "}${String.fromCharCode(65 + letter)}${index === this.slot ? ")" : " "}`).join(" ")}   UP/DOWN: LETTER  ENTER: NEXT/SAVE`,
    ], COLOR.green);
  }

  private save(): void {
    const result = getRunResult(this.game.registry);
    if (!this.entering || !result || result.scoreSubmitted) return;
    try {
      saveScore({
        initials: this.letters.map((letter) => String.fromCharCode(65 + letter)).join(""),
        score: result.score, mds: result.mds, scoringVersion: "learning-v1",
      });
    } catch (error) {
      console.error("Could not save maintenance score", error);
      this.dialog = new CabinetDialog(this, "SCORE NOT SAVED", "Browser storage may be blocked. Your score was not saved. Existing scores were not intentionally replaced. Close this card to try again.", () => { this.dialog = undefined; });
      return;
    }
    setRunResult(this.game.registry, { ...result, scoreSubmitted: true });
    sfx.saved();
    this.loadBoard();
  }
}
