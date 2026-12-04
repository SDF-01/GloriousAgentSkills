import Phaser from "phaser";
import { installLazyScenes } from "../lazy-scenes.ts";
import { addBanner, focusGame, PixelBlock } from "../pixel-text.ts";
import { COLOR, VIEW } from "../theme.ts";

/** Painted F-15EX side views; smoothed when scaled down (see create). */
export const F15EX_PAINTED_SIDES = ["f15ex", "f15ex-hangar-side", "f15ex-side-zz", "f15ex-launch-side"] as const;

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload(): void {
    focusGame(this);
    this.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, COLOR.bg);
    addBanner(this);
    const loading = new PixelBlock(this, 0, 120);
    loading.centerHorizontally();
    loading.setBlock(["LOADING FLIGHTLINE"], COLOR.sodium);
    // Title only. Bases, cards, and the F-15 plates load in the scene that shows them.
    this.load.image("airpower-logo", "menu/airpower-logo.png");
    this.load.image("pacific", "sprites/pacific.jpg");
    this.load.json("zones", "sprites/zones.json");
    this.load.spritesheet("maintainer", "sprites/maintainer.png", {
      frameWidth: 16,
      frameHeight: 24,
    });
  }

  create(): void {
    installLazyScenes();
    // The painted F-15EX sides are drawn far below their 2172px width in the hangar,
    // picker and results; nearest-neighbour sampling aliased them. They load per scene,
    // so this only runs when a plate is already in the texture manager.
    for (const key of F15EX_PAINTED_SIDES) {
      if (this.textures.exists(key)) this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    if (!this.anims.exists("walk")) {
      this.anims.create({
        key: "walk",
        frames: this.anims.generateFrameNumbers("maintainer", { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
      });
    }
    // Dev builds only: ?test opens the test launcher and ?jump=<id> goes straight to a
    // scene. Vite drops this branch, and the launcher module, from production builds.
    if (import.meta.env.DEV && /[?&](test|jump)\b/i.test(window.location.search)) {
      this.scene.stop();
      void import("../dev/test-launcher.ts").then((dev) => dev.bootTestRoute(this.game, window.location.search));
      return;
    }
    // ?capture= is trailer/screenshot only. The module stays out of the production graph.
    if (new URLSearchParams(window.location.search).has("capture")) {
      void import("../capture-bootstrap.ts").then(({ captureSceneFromSearch, prepareCaptureShot }) => {
        const capture = captureSceneFromSearch();
        if (!capture) {
          this.scene.start("attract");
          return;
        }
        const sceneKey = prepareCaptureShot(this.game.registry, capture);
        (window as unknown as { __AIRPOWER_CAPTURE__: { shot: string; ready: boolean } }).__AIRPOWER_CAPTURE__ = {
          shot: capture,
          ready: true,
        };
        this.scene.start(sceneKey);
      });
      return;
    }
    const preview = new URLSearchParams(window.location.search).get("hud") === "preview";
    this.scene.start(preview ? "hud-preview" : "attract");
  }
}
