import Phaser from "phaser";
import { scanlinesEnabled } from "./scores.ts";
import { COLOR, VIEW } from "./theme.ts";
import { CAMERA_ZOOM, SCREEN_WORLD } from "./screen-layout.ts";

const GLYPH_WIDTH = 6;

export function textWidth(line: string): number {
  return line.toUpperCase().length * GLYPH_WIDTH;
}

/** Crisp game text face. Bundled in public/fonts and declared in style.css. */
export const GAME_FONT = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';

/**
 * Text renders at this many texture pixels per world unit: the camera zoom times the
 * screen's pixel ratio, doubled so blocks scaled up to 2x stay sharp.
 */
function textResolution(): number {
  const dpr = typeof window === "undefined" ? 1 : Math.min(2, window.devicePixelRatio || 1);
  return Math.ceil(CAMERA_ZOOM * dpr * 2);
}

/** Capitals from y 0 to 7, lines every 9 units, like the old bitmap font. */
const FIXED_METRICS = { ascent: 7, descent: 2, fontSize: 9 };

const liveBlocks = new Set<PixelBlock>();
let fontRequested = false;

function hex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

/**
 * Game text. It used to be drawn as single-pixel rectangles from a 5x7 bitmap font,
 * which reads as crude blocky pixels at the iPad's 2.5x camera zoom (the product locks
 * ask for "rich illustrated arcade look, not crude blocky pixels"). It now draws IBM
 * Plex Mono on the same grid: a 6-unit advance (0.6 em at 10 units), 7-unit capitals
 * and a 9-unit line pitch, so every layout, fit test and centring rule still holds.
 */
export class PixelBlock extends Phaser.GameObjects.Text {
  private lines: string[] = [];
  private color = 0xffffff;
  private centered = false;
  private alignment: "left" | "center" = "left";
  private bold = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "", {
      fontFamily: GAME_FONT,
      fontSize: "10px",
      color: "#ffffff",
      resolution: textResolution(),
      // Fixed metrics: capitals from y 0 to 7, lines every 9 units, like the bitmap font.
      metrics: { ...FIXED_METRICS },
    });
    scene.add.existing(this);
    this.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    liveBlocks.add(this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => liveBlocks.delete(this));
    if (!fontRequested && typeof document !== "undefined" && document.fonts) {
      fontRequested = true;
      // Redraw every block once the face has loaded; until then a system monospace stands in.
      void document.fonts.load(`10px ${GAME_FONT}`).then(() => {
        for (const block of liveBlocks) block.updateText();
      }).catch(() => undefined);
    }
  }

  centerHorizontally(): this {
    this.centered = true;
    this.applyCenter();
    return this;
  }

  /** Heavier strokes for titles and buttons. */
  setBold(bold = true): this {
    if (this.bold === bold) return this;
    this.bold = bold;
    this.setFontStyle(bold ? "bold" : "");
    // A style change re-measures the font, which drops the fixed grid metrics and moved
    // bold text about 3 units down. Put them back.
    (this.style as unknown as { metrics: typeof FIXED_METRICS }).metrics = { ...FIXED_METRICS };
    this.updateText();
    return this;
  }

  setBlock(lines: readonly string[], color: number, alignment: "left" | "center" = "left"): void {
    const next = lines.map((line) => line.toUpperCase());
    if (color === this.color && alignment === this.alignment && next.join("\n") === this.lines.join("\n")) return;
    this.lines = next;
    this.color = color;
    this.alignment = alignment;
    this.applyCenter();
    this.setAlign(alignment);
    this.setColor(hex(color));
    this.setText(next.join("\n"));
  }

  private applyCenter(): void {
    if (!this.centered || this.lines.length === 0) return;
    const width = this.lines.reduce((max, line) => Math.max(max, line.length), 0) * GLYPH_WIDTH;
    this.setX(Math.round((VIEW.width - width) / 2));
  }
}

/** Kept for call-site compatibility. No on-screen maintenance disclaimer. */
export function addBanner(scene: Phaser.Scene): PixelBlock {
  const banner = new PixelBlock(scene, 0, VIEW.height - 20);
  banner.centerHorizontally();
  banner.setDepth(40);
  banner.setVisible(false);
  return banner;
}

export const BACK_LABEL = "ESC BACK";

/**
 * Top-right "ESC BACK" that also works by tap or click. It used to be plain text, so
 * touch players had no way back from the base or aircraft screen; at JBER, where every
 * jet is locked, that left a reload as the only exit.
 */
export function addBackButton(scene: Phaser.Scene, y: number, action: () => void): PixelBlock {
  const width = textWidth(BACK_LABEL);
  const x = VIEW.width - 8 - width;
  const label = new PixelBlock(scene, x, y);
  label.setDepth(9);
  label.setBlock([BACK_LABEL], COLOR.dim);
  scene.add.zone(x - 6, Math.max(0, y - 4), width + 12, 16)
    .setOrigin(0, 0)
    .setDepth(10)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", action);
  return label;
}

export function addScanlines(scene: Phaser.Scene): void {
  if (!scanlinesEnabled()) return;
  const graphics = scene.add.graphics();
  graphics.fillStyle(0x000000, 0.18);
  for (let y = Math.floor(SCREEN_WORLD.top); y < SCREEN_WORLD.top + SCREEN_WORLD.height; y += 3) graphics.fillRect(0, y, VIEW.width, 1);
  graphics.setDepth(48);
}

export function focusGame(scene: Phaser.Scene): void {
  scene.cameras.main.setZoom(CAMERA_ZOOM).centerOn(VIEW.width / 2, VIEW.height / 2);
  scene.cameras.main.setBackgroundColor(COLOR.bg);
  scene.game.canvas.setAttribute("tabindex", "0");
  scene.game.canvas.focus();
}

export function panel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: number,
): Phaser.GameObjects.Graphics {
  const graphics = scene.add.graphics();
  graphics.fillStyle(fill, 1);
  graphics.fillRect(x, y, width, height);
  graphics.lineStyle(1, 0x3d4554, 1);
  graphics.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  return graphics;
}
