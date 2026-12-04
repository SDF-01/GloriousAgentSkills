import Phaser from "phaser";
import {
  beginIntroduction,
  beginTeaserFlight,
  trainingSelection,
} from "../training-flow.ts";
import { getBase } from "../session.ts";
import { focusGame } from "../pixel-text.ts";

export function startIntroduction(scene: Phaser.Scene): void {
  beginIntroduction(scene.game.registry);
  scene.scene.start("sortie");
}

/** Mackey opener: teaser flight first, hangar after recover. */
export function startTeaserOpener(scene: Phaser.Scene): void {
  beginTeaserFlight(scene.game.registry);
  scene.scene.start("launch");
}

/** @deprecated Prefer startTeaserOpener. */
export function startDegradedRadarOpener(scene: Phaser.Scene): void {
  startTeaserOpener(scene);
}

/**
 * Legacy entry kept for scene registration / deep links.
 * Mackey procedure: no meet-the-team tour. Jump straight to the teaser sortie.
 * Specialties are taught through hangar work after recover.
 */
export class WelcomeScene extends Phaser.Scene {
  constructor() { super("welcome"); }

  create(): void {
    focusGame(this);
    const selection = trainingSelection(this.game.registry);
    if (!selection) {
      this.scene.start(getBase(this.game.registry) ? "airframe" : "base");
      return;
    }
    startTeaserOpener(this);
  }
}
