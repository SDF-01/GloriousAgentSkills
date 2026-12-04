import Phaser from "phaser";

/**
 * Diegetic military hangar chrome.
 * Aluminum / gunmetal / warm brass furniture — not neon cyber HUD cards.
 */

export const HUD = {
  navy: 0x10161c,
  navyDeep: 0x070a0e,
  /** Dull aluminum frame / rail. */
  frame: 0x7a848e,
  /** Lighter aluminum edge highlight. */
  frameLite: 0x9aa4ae,
  /** Warm brass accent (replaces neon cyan). */
  cyan: 0xb89a5a,
  panel: 0x141a22,
  panelSoft: 0x1a222c,
  danger: 0xe03131,
  dangerLite: 0xff6b6b,
  ready: 0x51cf66,
  muted: 0xa8b0b8,
  warn: 0xc9a44a,
  speechInk: 0xe6e2d6,
  speechName: 0xc9a44a,
  /** Soft CRT phosphor (local use; not neon frame ink). */
  phosphor: 0x6a9a6a,
  brass: 0xb89a5a,
  gunmetal: 0x3a4450,
} as const;

/** Small opaque stencil plate behind hangar marker / actor tray text (not a floating chip). */
export function paintHangarPlate(
  plate: Phaser.GameObjects.Graphics | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  border = HUD.brass,
): void {
  if (!plate) return;
  plate.clear();
  plate.fillStyle(0x000000, 0.45);
  plate.fillRect(x + 1, y + 2, w - 1, h - 1);
  plate.fillStyle(0x10161c, 0.94);
  plate.fillRect(x, y, w, h);
  plate.fillStyle(0xffffff, 0.05);
  plate.fillRect(x + 1, y + 1, w - 2, 1);
  plate.fillStyle(0x000000, 0.35);
  plate.fillRect(x + 1, y + h - 2, w - 2, 1);
  plate.lineStyle(1, border, 0.4);
  plate.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

/** Engraved metal header slab (no neon double-frame, no decorative rivets). */
export function paintHeaderBar(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  gfx.fillStyle(0x05070a, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(0x161c24, 1);
  gfx.fillRect(x, y + 1, w, h - 2);
  // Brushed aluminum rails (dull, not glowing)
  gfx.fillStyle(HUD.frame, 0.75);
  gfx.fillRect(x, y, w, 2);
  gfx.fillStyle(0x2a323c, 1);
  gfx.fillRect(x, y + h - 2, w, 2);
  gfx.fillStyle(0xffffff, 0.04);
  gfx.fillRect(x, y + 2, w, 1);
  // Engraved hash across the slab
  gfx.fillStyle(0x000000, 0.22);
  for (let col = x + 8; col < x + w - 8; col += 5) {
    gfx.fillRect(col, y + 5, 1, h - 10);
  }
  gfx.fillStyle(0xffffff, 0.03);
  for (let col = x + 9; col < x + w - 8; col += 5) {
    gfx.fillRect(col, y + 5, 1, h - 10);
  }
  // Soft corner notches (stamped plate, not HUD brackets)
  gfx.fillStyle(0x05070a, 1);
  gfx.fillTriangle(x, y, x + 4, y, x, y + 4);
  gfx.fillTriangle(x + w, y, x + w - 4, y, x + w, y + 4);
}

/** Status strip wells cut into the header tape (engraved channels, no neon frames). */
export function paintInstrumentTape(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  segments: readonly number[],
): void {
  gfx.fillStyle(0x080b10, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(0x121820, 1);
  gfx.fillRect(x + 1, y + 1, w - 2, h - 2);
  // Soft recessed lip only (no glowing strokeRect pair)
  gfx.fillStyle(0x000000, 0.45);
  gfx.fillRect(x + 1, y + 1, w - 2, 1);
  gfx.fillStyle(0xffffff, 0.04);
  gfx.fillRect(x + 1, y + h - 2, w - 2, 1);
  gfx.fillStyle(HUD.gunmetal, 0.55);
  gfx.fillRect(x, y, 1, h);
  gfx.fillRect(x + w - 1, y, 1, h);
  // Engraved groove dividers
  let cursor = x;
  for (let i = 0; i < segments.length - 1; i += 1) {
    cursor += segments[i]!;
    gfx.fillStyle(0x000000, 0.7);
    gfx.fillRect(cursor, y + 2, 1, h - 4);
    gfx.fillStyle(HUD.frameLite, 0.28);
    gfx.fillRect(cursor + 1, y + 2, 1, h - 4);
  }
}

export function paintGlassPanel(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  stroke: number = HUD.frame,
  fill: number = HUD.panel,
  opts: { frameOnly?: boolean } = {},
): void {
  if (!opts.frameOnly) {
    gfx.fillStyle(0x000000, 0.45);
    gfx.fillRect(x + 1, y + 2, w, h);
    gfx.fillStyle(fill, 1);
    gfx.fillRect(x, y, w, h);
    gfx.fillStyle(0xffffff, 0.03);
    for (let col = x + 6; col < x + w - 6; col += 5) {
      gfx.fillRect(col, y + 3, 1, 3);
    }
    gfx.fillStyle(0x000000, 0.25);
    gfx.fillRect(x + 4, y + 14, w - 8, 1);
  }
  gfx.lineStyle(1, stroke, 0.55);
  gfx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

/**
 * Thin CRT debrief strip: soft phosphor cavity fading into the hangar.
 * No neon glass card rectangle / titled chrome.
 */
export function paintCrtLogStrip(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  gfx.fillStyle(0x000000, 0.55);
  gfx.fillRect(x + 2, y + 2, w - 2, h - 2);
  gfx.fillStyle(0x060a08, 1);
  gfx.fillRect(x, y, w, h);
  // Soft metal bezel lip (left only)
  gfx.fillStyle(0x1a2228, 1);
  gfx.fillRect(x, y, 3, h);
  gfx.fillStyle(HUD.gunmetal, 0.7);
  gfx.fillRect(x + 1, y + 4, 1, h - 8);
  // Soft phosphor wash (no bright neon bar)
  gfx.fillStyle(HUD.phosphor, 0.06);
  gfx.fillRect(x + 4, y + 2, w - 8, h - 4);
  gfx.fillStyle(HUD.phosphor, 0.035);
  for (let row = y + 4; row < y + h - 4; row += 3) {
    gfx.fillRect(x + 4, row, w - 10, 1);
  }
  // Fade into hangar stage on the right
  gfx.fillStyle(0x050a12, 0.5);
  gfx.fillRect(x + w - 8, y, 8, h);
  gfx.fillStyle(0x050a12, 0.28);
  gfx.fillRect(x + w - 16, y, 8, h);
  gfx.fillStyle(0x000000, 0.55);
  gfx.fillRect(x + 3, y + h - 2, w - 8, 2);
}

/**
 * Groove channel cut into a continuous bay console (fault LED / action bank).
 * Soft inset; no floating neon rectangle.
 */
export function paintConsoleChannel(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { danger?: boolean; captionH?: number } = {},
): void {
  const captionH = opts.captionH ?? 12;
  const tone = opts.danger ? HUD.danger : HUD.brass;
  const fill = opts.danger ? 0x1a0e10 : 0x12181e;
  gfx.fillStyle(0x000000, 0.45);
  gfx.fillRect(x + 1, y + 2, w - 1, h - 1);
  gfx.fillStyle(fill, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(opts.danger ? 0x241018 : 0x181e26, 1);
  gfx.fillRect(x, y, w, captionH);
  gfx.fillStyle(tone, opts.danger ? 0.85 : 0.35);
  gfx.fillRect(x, y, w, 1);
  gfx.fillStyle(0x000000, 0.35);
  gfx.fillRect(x + 3, y + captionH - 1, w - 6, 1);
  gfx.fillStyle(0x080b10, 1);
  gfx.fillRect(x + 2, y + captionH + 2, 5, h - captionH - 6);
  gfx.fillStyle(tone, opts.danger ? 0.95 : 0.4);
  gfx.fillRect(x + 3, y + captionH + 3, 3, h - captionH - 8);
  if (opts.danger) {
    gfx.fillStyle(HUD.warn, 0.85);
    gfx.fillRect(x + 3, y + captionH + 3, 3, 4);
    paintWarningTriangle(gfx, x + 10, y + captionH + 2);
  }
}

/** Continuous bottom bay console under the jet (stamped metal furniture). */
export function paintBayConsole(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  dividers: readonly number[] = [],
): void {
  gfx.fillStyle(0x080b10, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(0x161c24, 1);
  gfx.fillRect(x + 2, y + 5, w - 4, h - 8);
  // Metal handrail lip
  gfx.fillStyle(0x1e262e, 1);
  gfx.fillRect(x, y, w, 8);
  gfx.fillStyle(HUD.frame, 0.55);
  gfx.fillRect(x, y, w, 2);
  gfx.fillStyle(0xffffff, 0.04);
  gfx.fillRect(x, y + 2, w, 1);
  // Recessed instrument ticks along the lip (dull brass, not neon)
  gfx.fillStyle(0x0a0e12, 1);
  gfx.fillRect(x + 6, y + 4, w - 12, 2);
  for (let lx = x + 16; lx < x + w - 12; lx += 22) {
    gfx.fillStyle(HUD.brass, 0.28);
    gfx.fillRect(lx, y + 4, 5, 2);
  }
  // Soft side bevels
  gfx.fillStyle(0xffffff, 0.03);
  gfx.fillRect(x + 2, y + 9, 1, h - 13);
  gfx.fillStyle(0x000000, 0.3);
  gfx.fillRect(x + w - 3, y + 9, 1, h - 13);
  gfx.fillStyle(0x000000, 1);
  gfx.fillRect(x, y + h - 3, w, 3);
  gfx.fillStyle(HUD.gunmetal, 0.5);
  gfx.fillRect(x, y + h - 3, w, 1);
  // Engraved channel grooves between sections
  for (const dx of dividers) {
    const gx = x + dx;
    gfx.fillStyle(0x000000, 0.75);
    gfx.fillRect(gx - 2, y + 9, 4, h - 13);
    gfx.fillStyle(0x10161c, 1);
    gfx.fillRect(gx - 1, y + 10, 2, h - 15);
    gfx.fillStyle(HUD.frameLite, 0.2);
    gfx.fillRect(gx - 2, y + 10, 1, h - 15);
  }
}

/**
 * Channel cut into the bay console rail.
 * Soft recess only; no neon card stroke.
 */
export function paintConsoleWell(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  stroke: number = HUD.frame,
  fill: number = HUD.panel,
  opts: { danger?: boolean } = {},
): void {
  void stroke;
  gfx.fillStyle(0x000000, 0.3);
  gfx.fillRect(x + 1, y + 2, w - 1, h - 2);
  gfx.fillStyle(fill, 0.92);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(0xffffff, 0.025);
  for (let col = x + 8; col < x + w - 6; col += 6) {
    gfx.fillRect(col, y + 16, 1, 2);
  }
  gfx.fillStyle(opts.danger ? 0x2a1418 : 0x181e26, 1);
  gfx.fillRect(x, y, w, 12);
  gfx.fillStyle(opts.danger ? HUD.danger : HUD.frame, opts.danger ? 0.7 : 0.35);
  gfx.fillRect(x, y, w, 1);
  gfx.fillStyle(0x000000, 0.3);
  gfx.fillRect(x + 2, y + 11, w - 4, 1);
  gfx.fillStyle(0x080b10, 1);
  gfx.fillRect(x, y + 13, 4, h - 15);
  gfx.fillStyle(opts.danger ? HUD.danger : HUD.brass, opts.danger ? 0.95 : 0.45);
  gfx.fillRect(x + 1, y + 14, 2, h - 17);
  if (opts.danger) paintWarningTriangle(gfx, x + 8, y + 15);
}

export function paintFaultPanel(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { frameOnly?: boolean } = {},
): void {
  paintGlassPanel(gfx, x, y, w, h, HUD.danger, 0x241014, opts);
  if (!opts.frameOnly) paintWarningTriangle(gfx, x + 10, y + 8);
}

export function paintSpeechCard(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  paintRadioPlate(gfx, x, y, w, h);
}

/**
 * Channel LED in a recessed socket (functional lamp, not neon bloom).
 */
export function paintNetPip(
  gfx: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  opts: { radius?: number; on?: boolean; pulse?: number } = {},
): void {
  const r = opts.radius ?? 2;
  const pulse = Math.max(0, Math.min(1, opts.pulse ?? 1));
  gfx.fillStyle(0x000000, 0.75);
  gfx.fillCircle(cx, cy, r + 1.2);
  gfx.fillStyle(0x0a0e12, 1);
  gfx.fillCircle(cx, cy, r + 0.5);
  if (opts.on === false) {
    gfx.fillStyle(0x2a3238, 1);
    gfx.fillCircle(cx, cy, Math.max(0.6, r * 0.8));
    return;
  }
  gfx.fillStyle(HUD.ready, 0.85 * pulse);
  gfx.fillCircle(cx, cy, r);
  gfx.fillStyle(0xffffff, 0.45 * pulse);
  gfx.fillCircle(cx - r * 0.25, cy - r * 0.25, Math.max(0.35, r * 0.3));
}

/**
 * Physical radio FACEPLATE: grill, channel LED, recessed display.
 * Not a gold speech bubble / RPG dialog plate.
 */
export function paintRadioPlate(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { netOn?: boolean; netPulse?: number } = {},
): void {
  // Chassis
  gfx.fillStyle(0x000000, 0.35);
  gfx.fillRect(x + 1, y + 1, w, h);
  gfx.fillStyle(0x1a222a, 1);
  gfx.fillRect(x, y, w, h);
  // Soft aluminum edge (single lip, not double gold frame)
  gfx.fillStyle(HUD.frame, 0.45);
  gfx.fillRect(x, y, w, 1);
  gfx.fillStyle(0x000000, 0.4);
  gfx.fillRect(x, y + h - 1, w, 1);
  gfx.fillStyle(HUD.gunmetal, 0.6);
  gfx.fillRect(x, y, 1, h);
  gfx.fillRect(x + w - 1, y, 1, h);

  // Left speaker grill
  const grillW = 14;
  const grillX = x + 3;
  const grillY = y + 3;
  const grillH = h - 6;
  gfx.fillStyle(0x0c1014, 1);
  gfx.fillRect(grillX, grillY, grillW, grillH);
  for (let gy = grillY + 2; gy < grillY + grillH - 1; gy += 2) {
    gfx.fillStyle(0x2a3238, 0.7);
    gfx.fillRect(grillX + 1, gy, grillW - 2, 1);
  }

  // Channel LED + short brass channel tag
  const ledX = grillX + grillW + 5;
  paintNetPip(gfx, ledX, y + 5, { radius: 1.5, on: opts.netOn ?? true, pulse: opts.netPulse });
  gfx.fillStyle(HUD.brass, 0.35);
  gfx.fillRect(ledX + 4, y + 4, 16, 2);

  // Recessed portrait / ID slot
  const portW = Math.min(26, Math.max(16, Math.floor(h * 0.65)));
  const portH = Math.max(16, h - 10);
  const portX = ledX + 22;
  const portY = y + h - portH - 2;
  gfx.fillStyle(0x06090c, 1);
  gfx.fillRect(portX, portY, portW, portH);
  gfx.fillStyle(0x000000, 0.4);
  gfx.fillRect(portX, portY, portW, 1);
  gfx.fillStyle(HUD.gunmetal, 0.45);
  gfx.fillRect(portX, portY + portH - 1, portW, 1);

  // Recessed message display (LCD trough)
  const bx = portX + portW + 3;
  const by = y + 3;
  const bw = x + w - bx - 3;
  const bh = h - 6;
  gfx.fillStyle(0x080c10, 1);
  gfx.fillRect(bx, by, bw, bh);
  gfx.fillStyle(0x000000, 0.4);
  gfx.fillRect(bx, by, bw, 1);
  gfx.fillStyle(0xffffff, 0.03);
  gfx.fillRect(bx, by + bh - 1, bw, 1);
  // Soft phosphor wash in the display well
  gfx.fillStyle(HUD.phosphor, 0.04);
  gfx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
}

export function paintStatusChip(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  gfx.fillStyle(0x10161c, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(0x000000, 0.35);
  gfx.fillRect(x + 1, y + 1, w - 2, 1);
  gfx.fillStyle(HUD.frame, 0.35);
  gfx.fillRect(x, y, 1, h);
  gfx.fillRect(x + w - 1, y, 1, h);
}

/** Hangar aperture / bay viewport (soft metal bezel, not neon card). */
export function paintBayAperture(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  gfx.fillStyle(0x0c1218, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(0x162028, 0.5);
  gfx.fillRect(x + 4, y + 4, w - 8, h - 18);
  gfx.fillStyle(0x10181e, 1);
  gfx.fillRect(x + 4, y + h - 22, w - 8, 18);
  gfx.fillStyle(HUD.frame, 0.4);
  gfx.fillRect(x, y, w, 2);
  gfx.fillRect(x, y + h - 2, w, 2);
  gfx.fillStyle(HUD.warn, 0.3);
  gfx.fillRect(x + 8, y + h - 10, w - 16, 2);
}

export function paintUsafMark(gfx: Phaser.GameObjects.Graphics, cx: number, cy: number): void {
  gfx.fillStyle(HUD.brass, 0.9);
  gfx.fillTriangle(cx - 7, cy, cx, cy - 6, cx + 7, cy);
  gfx.fillTriangle(cx - 7, cy, cx, cy + 6, cx + 7, cy);
  gfx.fillStyle(HUD.navyDeep, 1);
  gfx.fillCircle(cx, cy, 2.8);
  gfx.fillStyle(HUD.frameLite, 0.85);
  gfx.fillCircle(cx, cy, 1.4);
}

/** Recessed console key (stamped metal), not a neon web button. */
export function paintActionRow(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  selected: boolean,
): void {
  gfx.fillStyle(0x000000, 0.5);
  gfx.fillRect(x + 1, y + 2, w - 1, h - 1);
  gfx.fillStyle(selected ? 0x221c12 : 0x141a22, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(selected ? 0x2a2418 : HUD.panelSoft, selected ? 0.55 : 0.8);
  gfx.fillRect(x + 3, y + 2, w - 5, h - 4);
  gfx.fillStyle(0xffffff, selected ? 0.06 : 0.04);
  gfx.fillRect(x + 3, y + 2, w - 5, 1);
  gfx.fillStyle(0x000000, 0.35);
  gfx.fillRect(x + 3, y + h - 3, w - 5, 1);
  gfx.fillStyle(selected ? HUD.warn : HUD.gunmetal, selected ? 0.5 : 0.45);
  gfx.fillRect(x, y, 1, h);
  gfx.fillRect(x + w - 1, y, 1, h);
  const pipH = Math.max(4, h - 8);
  const pipY = y + (h - pipH) / 2;
  gfx.fillStyle(0x080b10, 1);
  gfx.fillRect(x + 3, pipY - 1, 4, pipH + 2);
  if (selected) {
    gfx.fillStyle(HUD.warn, 0.95);
    gfx.fillRect(x + 4, pipY, 2, pipH);
  } else {
    gfx.fillStyle(HUD.brass, 0.2);
    gfx.fillRect(x + 4, pipY, 2, pipH);
  }
}

/**
 * Fault channel: vertical RED LED strip + amber tick (functional danger).
 */
export function paintFaultLedStrip(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  h: number,
): void {
  const stripW = 7;
  gfx.fillStyle(0x000000, 0.55);
  gfx.fillRect(x + 1, y + 1, stripW + 1, h);
  gfx.fillStyle(0x141014, 1);
  gfx.fillRect(x, y, stripW, h);
  gfx.fillStyle(HUD.danger, 0.95);
  gfx.fillRect(x + 2, y + 4, 3, h - 8);
  gfx.fillStyle(HUD.dangerLite, 0.3);
  gfx.fillRect(x + 2, y + 4, 1, h - 8);
  gfx.fillStyle(HUD.warn, 1);
  gfx.fillRect(x + 1, y + 2, 5, 3);
  gfx.fillStyle(0xfff1a8, 0.55);
  gfx.fillRect(x + 2, y + 2, 2, 1);
  paintWarningTriangle(gfx, x + stripW + 3, y + 1);
}

/**
 * Arcade-style recessed KEY sunk into stamped console furniture.
 */
export function paintArcadeKey(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  selected: boolean,
): void {
  gfx.fillStyle(0x000000, 0.55);
  gfx.fillRect(x + 2, y + 3, w - 2, h - 1);
  gfx.fillStyle(0x0c1014, 1);
  gfx.fillRect(x, y, w, h);
  gfx.fillStyle(selected ? 0x241c10 : 0x161c24, 1);
  gfx.fillRect(x + 2, y + 2, w - 4, h - 4);
  gfx.fillStyle(selected ? 0x2e2618 : 0x1a222a, 1);
  gfx.fillRect(x + 3, y + 3, w - 6, h - 6);
  gfx.fillStyle(0xffffff, selected ? 0.07 : 0.04);
  gfx.fillRect(x + 3, y + 3, w - 6, 1);
  gfx.fillStyle(0x000000, 0.4);
  gfx.fillRect(x + 3, y + h - 4, w - 6, 1);
  gfx.fillStyle(selected ? HUD.warn : HUD.gunmetal, selected ? 0.5 : 0.4);
  gfx.fillRect(x + 1, y + 1, 1, h - 2);
  gfx.fillRect(x + w - 2, y + 1, 1, h - 2);
  gfx.fillStyle(0x06090c, 1);
  gfx.fillCircle(x + 7, y + h / 2, 2.2);
  if (selected) {
    gfx.fillStyle(HUD.warn, 1);
    gfx.fillCircle(x + 7, y + h / 2, 1.4);
  } else {
    gfx.fillStyle(HUD.brass, 0.25);
    gfx.fillCircle(x + 7, y + h / 2, 1.1);
  }
}

export function paintOkPip(gfx: Phaser.GameObjects.Graphics, cx: number, cy: number): void {
  gfx.fillStyle(HUD.ready, 1);
  gfx.fillCircle(cx, cy, 4);
  gfx.lineStyle(1.5, HUD.navyDeep, 1);
  gfx.lineBetween(cx - 2.5, cy, cx - 1, cy + 2);
  gfx.lineBetween(cx - 1, cy + 2, cx + 3, cy - 2);
}

function paintWarningTriangle(gfx: Phaser.GameObjects.Graphics, x: number, y: number): void {
  gfx.fillStyle(HUD.warn, 1);
  gfx.fillTriangle(x, y + 10, x + 6, y, x + 12, y + 10);
  gfx.fillStyle(HUD.navyDeep, 1);
  gfx.fillRect(x + 5, y + 3, 2, 4);
  gfx.fillRect(x + 5, y + 8, 2, 1);
}

export function placeHudSprite(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container,
  key: string,
  x: number,
  y: number,
  w: number,
  h: number,
  depth: number,
): boolean {
  if (!scene.textures.exists(key)) return false;
  const tex = scene.textures.get(key);
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  const img = scene.add.image(x + w / 2, y + h / 2, key).setDepth(depth);
  img.setDisplaySize(w, h);
  root.add(img);
  return true;
}
