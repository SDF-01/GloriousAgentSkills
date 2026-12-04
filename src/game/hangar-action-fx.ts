/**
 * Aircraft-site action highlight for SortieScene (inspect vs other).
 */

import type Phaser from "phaser";
import { HANGAR_UI } from "./hangar-ui-assets.ts";

export function strokeAircraftAction(
  gfx: Phaser.GameObjects.Graphics,
  point: { x: number; y: number } | null | undefined,
  site: string,
  action: string,
  colors: { inspect: number; other: number },
  scene?: Phaser.Scene,
): void {
  gfx.clear();
  if (!point || site !== "aircraft") return;
  const color = action === "inspect" ? colors.inspect : colors.other;
  const x = Math.round(point.x) - 12;
  const y = Math.round(point.y) - 10;
  gfx.fillStyle(color, 0.22);
  gfx.fillRect(x, y, 24, 20);
  gfx.lineStyle(2, color, 1);
  gfx.strokeRect(x, y, 24, 20);
  gfx.lineStyle(1, color, 0.55);
  gfx.strokeRect(x - 3, y - 3, 30, 26);
  // Optional hub icon pip at the highlight center when hangar-ui sprites are loaded.
  if (!scene) return;
  const key = action === "inspect" ? HANGAR_UI.iconInspect : HANGAR_UI.iconTroubleshoot;
  if (!scene.textures.exists(key)) return;
  const existing = scene.children.getByName("hangar-action-pip") as Phaser.GameObjects.Image | null;
  const pip = existing ?? scene.add.image(0, 0, key).setName("hangar-action-pip").setDepth(6);
  pip.setTexture(key).setVisible(true).setDisplaySize(12, 12).setPosition(Math.round(point.x), Math.round(point.y));
  pip.setTint(color);
}

/**
 * Small AGE tool cart parked on the bay floor at a specialist station.
 * Graphics stand-in only (no art key); call clear() on the same Graphics when the beat ends.
 */
export function paintBayToolCart(
  gfx: Phaser.GameObjects.Graphics,
  opts: {
    x: number;
    floorY: number;
    facing: "left" | "right";
    body: number;
    frame: number;
    accent: number;
  },
): void {
  gfx.clear();
  const y = Math.round(opts.floorY);
  const dir = opts.facing === "right" ? 1 : -1;
  // Cart parks just behind the specialist so the figure stays readable against the jet.
  const cx = Math.round(opts.x) - dir * 18;

  // Contact shadow and painted AGE deck marker on the bay floor.
  gfx.fillStyle(0x000000, 0.28);
  gfx.fillEllipse(cx, y - 1, 24, 5);
  gfx.lineStyle(1, opts.accent, 0.9);
  gfx.strokeRect(cx - 13, y - 4, 26, 4);

  // Toolbox body with a hazard lid stripe.
  gfx.fillStyle(opts.body, 1);
  gfx.fillRect(cx - 11, y - 15, 22, 11);
  gfx.fillStyle(opts.accent, 1);
  gfx.fillRect(cx - 11, y - 17, 22, 2);

  // Rack handle.
  gfx.lineStyle(1, opts.frame);
  gfx.lineBetween(cx - 7, y - 17, cx - 7, y - 20);
  gfx.lineBetween(cx + 7, y - 17, cx + 7, y - 20);
  gfx.lineBetween(cx - 7, y - 20, cx + 7, y - 20);

  // Drawer lines and casters.
  gfx.lineStyle(1, opts.frame, 0.85);
  gfx.lineBetween(cx - 9, y - 12, cx + 9, y - 12);
  gfx.lineBetween(cx - 9, y - 9, cx + 9, y - 9);
  gfx.fillStyle(opts.frame, 1);
  gfx.fillCircle(cx - 6, y - 3, 2);
  gfx.fillCircle(cx + 6, y - 3, 2);
}
