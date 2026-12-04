import "./style.css";
import Phaser from "phaser";
import { gameConfig } from "./game/config.ts";
import { installErrorScreen, showErrorScreen } from "./game/error-screen.ts";

installErrorScreen(window);

let game: Phaser.Game | undefined;
try {
  game = new Phaser.Game(gameConfig);
} catch (error) {
  // For example no canvas or WebGL support: say so instead of leaving a blank page.
  showErrorScreen(document, error);
}
// Dev builds, and ?capture screenshot runs, can reach the game from the console.
const exposeGame =
  import.meta.env.DEV || new URLSearchParams(window.location.search).has("capture");
if (exposeGame && game) {
  (window as unknown as { __AIRPOWER__: Phaser.Game }).__AIRPOWER__ = game;
}
