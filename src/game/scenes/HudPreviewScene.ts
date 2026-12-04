import Phaser from "phaser";
import { HUD_PREVIEWS, previewSnapshot } from "../hud/preview.ts";
import { HudOverlay } from "../hud/overlay.ts";

export class HudPreviewScene extends Phaser.Scene {
  private hud!: HudOverlay;
  private index = 0;
  private elapsed = 0;

  constructor() {
    super("hud-preview");
  }

  preload(): void {
    const ordnance = `${import.meta.env.BASE_URL}airpower/f15ex/ordnance/hud`;
    this.load.image("preview-hud-9x", `${ordnance}/aim9x.png`);
    this.load.image("preview-hud-120", `${ordnance}/aim120.png`);
    this.load.image("preview-hud-gun", `${ordnance}/gun_ammo.png`);
  }

  create(): void {
    this.cameras.main.setBackgroundColor("rgba(0,0,0,0)");
    const parent = this.game.canvas.parentElement;
    if (!parent) return;
    parent.style.background = "linear-gradient(#0a3a6e, #1a6a9a 40%, #2f7a4a 70%, #1a3a28)";
    this.hud = new HudOverlay(parent);
    const iconOf = (key: string): CanvasImageSource | undefined => {
      if (!this.textures.exists(key)) return undefined;
      return this.textures.get(key).getSourceImage() as CanvasImageSource;
    };
    this.hud.setIcons({
      aim9x: iconOf("preview-hud-9x"),
      aim120: iconOf("preview-hud-120"),
      gun: iconOf("preview-hud-gun"),
    });
    this.index = 0;
    this.elapsed = 0;
    this.events.once("shutdown", () => this.hud?.dispose());
  }

  update(time: number, delta: number): void {
    if (!this.hud) return;
    this.elapsed += delta;
    if (this.elapsed > 2400) {
      this.elapsed = 0;
      this.index = (this.index + 1) % HUD_PREVIEWS.length;
    }
    const parent = this.game.canvas.parentElement;
    if (!parent) return;
    const id = HUD_PREVIEWS[this.index] ?? "cruise";
    this.hud.resize(parent.getBoundingClientRect());
    this.hud.draw(previewSnapshot(id), time / 1000);
  }
}
