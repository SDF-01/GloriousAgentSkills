/**
 * DEV ONLY. Runs ?test and ?jump=<id>: registers the launcher scene, turns music off,
 * adds the TEST MENU chip, then opens the launcher or performs the jump. BootScene
 * imports this file dynamically inside `if (import.meta.env.DEV)`, so production
 * builds never include it.
 */
import type Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { jobById } from "../../content/sorties/index.ts";
import { getSortieId } from "../session.ts";
import { TestLauncherScene, type LauncherData } from "./TestLauncherScene.ts";
import { prepareScene } from "../lazy-scenes.ts";
import { LAUNCHER_SCENE, readJobCard, testRoute, type Jump, type TestRoute } from "./test-jumps.ts";

const CHIP_ID = "airpower-test-menu";

/** Stop every running or paused scene so a jump starts clean. */
function stopAll(game: Phaser.Game): void {
  for (const scene of game.scene.getScenes(false)) {
    if (scene.sys.isActive() || scene.sys.isPaused() || scene.sys.isSleeping()) game.scene.stop(scene.sys.settings.key);
  }
}

/** The hangar's own fields this hook sets. A test pins them in SortieScene. */
type HangarHook = { state: unknown; cardRead: boolean; render(): void };

function runJump(game: Phaser.Game, jump: Jump): void {
  stopAll(game);
  const target = jump.seed(game.registry);
  // Hangar and flight are loaded on first use. The atBay hook needs the scene object
  // before start, so wait until that chunk is registered.
  void prepareScene(game.scene, target.scene).then(() => {
    if (target.atBay) {
      const hangar = game.scene.getScene("sortie");
      // After the hangar's own create(): job card read and both questions answered,
      // which is where a player stands when the BAY tray first appears.
      hangar.events.once("create", () => {
        const job = jobById(getSortieId(game.registry) ?? "");
        if (!job) return;
        const view = hangar as unknown as HangarHook;
        view.state = readJobCard(job);
        view.cardRead = true;
        view.render();
      });
    }
    game.scene.start(target.scene, target.data);
  });
}

function openLauncher(game: Phaser.Game, note?: string): void {
  stopAll(game);
  const data: LauncherData = { note, run: (jump) => runJump(game, jump) };
  game.scene.start(LAUNCHER_SCENE, data);
}

/** A small fixed chip outside the canvas: back to the launcher from any scene. */
function addChip(game: Phaser.Game): void {
  if (document.getElementById(CHIP_ID)) return;
  const chip = document.createElement("button");
  chip.id = CHIP_ID;
  chip.type = "button";
  chip.textContent = "TEST MENU";
  chip.setAttribute("aria-label", "Back to the test launcher");
  Object.assign(chip.style, {
    position: "fixed", top: "8px", right: "8px", zIndex: "9", minWidth: "96px", minHeight: "44px",
    padding: "0 12px", border: "2px solid #e39b3a", background: "#1c2030", color: "#e39b3a",
    font: "14px 'IBM Plex Mono', monospace", cursor: "pointer", opacity: "0.85",
  } satisfies Partial<CSSStyleDeclaration>);
  chip.addEventListener("click", () => openLauncher(game));
  document.body.appendChild(chip);
}

/** BootScene's entry: run ?test / ?jump=, or fall through to the title screen. */
export function bootTestRoute(game: Phaser.Game, search: string): void {
  const route = testRoute(search, import.meta.env.DEV);
  if (route) startTestRoute(game, route);
  else game.scene.start("attract");
}

export function startTestRoute(game: Phaser.Game, route: TestRoute): void {
  if (!game.scene.getScene(LAUNCHER_SCENE)) game.scene.add(LAUNCHER_SCENE, TestLauncherScene, false);
  // Test mode keeps music off (saved, like the hangar menu's MUSIC OFF); sound effects stay on.
  music.setMuted(true);
  addChip(game);
  if (route.kind === "jump") runJump(game, route.jump);
  else openLauncher(game, route.note);
}
