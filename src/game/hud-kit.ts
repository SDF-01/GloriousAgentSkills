import type Phaser from "phaser";

/**
 * Shared look for the cockpit-glass UI in the F-15EX hangar, result screens and menus:
 * navy panels with a blue edge, a brighter cyan edge on whatever is selected, and simple
 * vector icons. Drawn with Graphics so it stays sharp at any camera zoom.
 */
export const GLASS = {
  navy: 0x0b1a33,
  navyDeep: 0x050d1c,
  navyLift: 0x12284a,
  edge: 0x2f7fc4,
  edgeLite: 0x5cc8ff,
  cyan: 0x7ef0ff,
  white: 0xf2f7ff,
  muted: 0x9fb6d3,
  red: 0xe03131,
  redDeep: 0x3a0f16,
  redBand: 0x7a1820,
  green: 0x51cf66,
  gold: 0xffc44d,
} as const;

export type GlassOptions = {
  fill?: number;
  fillBottom?: number;
  alpha?: number;
  edge?: number;
  edgeWidth?: number;
  /** A soft outer ring, for the selected tile. */
  glow?: number;
  /** Small bright corner ticks, like the HUD frames in the art. */
  ticks?: boolean;
  /**
   * Solid fill instead of a vertical gradient. The hangar HUD is baked to a texture
   * each time the board changes; canvas baking cannot replay fillGradientStyle.
   */
  flat?: boolean;
};

export function glassPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, options: GlassOptions = {}): void {
  const top = options.fill ?? GLASS.navyLift;
  const bottom = options.fillBottom ?? GLASS.navy;
  const alpha = options.alpha ?? 0.94;
  if (options.glow !== undefined) {
    g.lineStyle(3, options.glow, 0.28);
    g.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3);
  }
  if (options.flat) g.fillStyle(top, alpha);
  else g.fillGradientStyle(top, top, bottom, bottom, alpha, alpha, alpha, alpha);
  g.fillRect(x, y, w, h);
  g.lineStyle(options.edgeWidth ?? 1, options.edge ?? GLASS.edge, 1);
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (options.ticks) {
    const tick = Math.min(6, w / 6, h / 4);
    g.lineStyle(1.5, GLASS.edgeLite, 1);
    g.lineBetween(x, y + tick, x, y);
    g.lineBetween(x, y, x + tick, y);
    g.lineBetween(x + w, y + h - tick, x + w, y + h);
    g.lineBetween(x + w, y + h, x + w - tick, y + h);
  }
}

export type IconKind = "inspect" | "wrench" | "jet" | "calendar" | "warning" | "doc" | "check" | "chevron" | "slashes" | "wing" | "radio" | "board";

/** Vector icons centred in a size x size box at (x, y). */
export function icon(g: Phaser.GameObjects.Graphics, kind: IconKind, x: number, y: number, size: number, color: number): void {
  const s = size / 10;
  const px = (v: number) => x + v * s;
  const py = (v: number) => y + v * s;
  g.lineStyle(Math.max(1, 1.2 * s), color, 1);
  g.fillStyle(color, 1);
  switch (kind) {
    case "inspect":
      g.strokeCircle(px(4.2), py(4.2), 3 * s);
      g.lineStyle(Math.max(1.4, 1.8 * s), color, 1);
      g.lineBetween(px(6.4), py(6.4), px(9.2), py(9.2));
      break;
    case "wrench":
      g.lineStyle(Math.max(1.4, 1.8 * s), color, 1);
      g.lineBetween(px(2), py(8), px(6.5), py(3.5));
      g.strokeCircle(px(7.2), py(2.8), 1.9 * s);
      break;
    case "jet":
      g.fillTriangle(px(5), py(0.5), px(3.8), py(6), px(6.2), py(6));
      g.fillTriangle(px(5), py(3.4), px(0.6), py(6.8), px(9.4), py(6.8));
      g.fillTriangle(px(5), py(6.4), px(3.2), py(9.4), px(6.8), py(9.4));
      break;
    case "calendar":
      g.strokeRect(px(1), py(2), 8 * s, 7 * s);
      g.fillRect(px(1), py(2), 8 * s, 2 * s);
      g.fillRect(px(2.6), py(5.6), 1.4 * s, 1.4 * s);
      g.fillRect(px(5), py(5.6), 1.4 * s, 1.4 * s);
      break;
    case "warning":
      g.fillTriangle(px(5), py(0.6), px(0.4), py(9.2), px(9.6), py(9.2));
      g.fillStyle(0x000000, 0.85);
      g.fillRect(px(4.4), py(3.4), 1.2 * s, 3.2 * s);
      g.fillRect(px(4.4), py(7.2), 1.2 * s, 1.1 * s);
      break;
    case "doc":
      g.strokeRect(px(1.8), py(0.8), 6.4 * s, 8.4 * s);
      g.lineBetween(px(3.2), py(3.4), px(6.8), py(3.4));
      g.lineBetween(px(3.2), py(5.2), px(6.8), py(5.2));
      g.lineBetween(px(3.2), py(7), px(5.6), py(7));
      break;
    case "check":
      g.fillCircle(px(5), py(5), 4.6 * s);
      g.lineStyle(Math.max(1.2, 1.6 * s), GLASS.navyDeep, 1);
      g.lineBetween(px(2.8), py(5.2), px(4.4), py(6.8));
      g.lineBetween(px(4.4), py(6.8), px(7.4), py(3.6));
      break;
    case "chevron":
      g.fillTriangle(px(3), py(2), px(7.4), py(5), px(3), py(8));
      break;
    case "slashes":
      for (let i = 0; i < 3; i += 1) g.lineBetween(px(1 + i * 3), py(9), px(3.4 + i * 3), py(1));
      break;
    case "wing":
      g.fillTriangle(px(0), py(3.6), px(5), py(6.2), px(4.4), py(8.4));
      g.fillTriangle(px(10), py(3.6), px(5), py(6.2), px(5.6), py(8.4));
      g.fillTriangle(px(5), py(1.2), px(3.6), py(5.4), px(6.4), py(5.4));
      break;
    case "radio":
      g.strokeRect(px(2.4), py(3), 5.2 * s, 6.4 * s);
      g.lineBetween(px(6.4), py(3), px(7.8), py(0.4));
      g.fillRect(px(3.6), py(4.4), 2.8 * s, 1.6 * s);
      break;
    case "board":
      g.strokeRect(px(1), py(1), 8 * s, 8 * s);
      g.lineBetween(px(1), py(4), px(9), py(4));
      g.lineBetween(px(1), py(6.6), px(9), py(6.6));
      break;
  }
}

/** A thin red parallelogram, the accent the art puts beside names and titles. */
export function redSlash(g: Phaser.GameObjects.Graphics, x: number, y: number, h: number): void {
  g.fillStyle(GLASS.red, 1);
  g.fillPoints([
    { x: x + h * 0.35, y },
    { x: x + h * 0.35 + 2.4, y },
    { x: x + 2.4, y: y + h },
    { x, y: y + h },
  ], true);
}
