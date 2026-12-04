/**
 * Geometry for the F-15EX hangar debrief HUD. Phaser-free so tests can check that every
 * board fits the panel the player actually sees, and that every tile is big enough to tap.
 *
 * The layout follows the hangar art direction: a header strip, the Expediter card, and a
 * footer of MISSION DEBRIEF / DISCREPANCY / NEXT ACTIONS panels. Boards hold up to four
 * choices (src/rules/troubleshoot.ts), so NEXT ACTIONS lays out up to four tiles; a fourth
 * choice that has no tile can never be picked.
 */

export type Box = { x: number; y: number; w: number; h: number };

export const HEADER_H = 22;
export const FOOTER_Y = 202;
export const FOOTER_H = 56;
/** Panel titles sit in the top band of each footer panel. */
export const PANEL_TITLE_H = 12;

export const FOOTER_PANELS = {
  debrief: { x: 2, y: FOOTER_Y, w: 141, h: FOOTER_H },
  discrepancy: { x: 147, y: FOOTER_Y, w: 136, h: FOOTER_H },
  actions: { x: 287, y: FOOTER_Y, w: 191, h: FOOTER_H },
} as const satisfies Record<string, Box>;

/**
 * Expediter card: portrait, then the speech bubble. Upper left, over empty sky.
 * The nose-left F-15EX carries its tail and the FOUND tag on the right; a card at
 * x 262-478 covered both. The bubble stays wide enough for SPEECH_COLUMNS.
 */
export const EXPEDITER_CARD = {
  portrait: { x: 4, y: 26, w: 64, h: 70 },
  bubble: { x: 72, y: 26, w: 148, h: 70 },
} as const satisfies Record<string, Box>;

export const BAY_ROW_COUNT = 4;
const TILE_GAP = 4;
const TILE_INSET = 4;

/**
 * NEXT ACTIONS tiles for `count` choices, side by side under the panel title. They are
 * about 40 world units tall (85 CSS px on a 1024x768 iPad); the old BAY rows were 12
 * (26 CSS px), under the 44 px touch minimum.
 */
export function nextActionTiles(count: number): Box[] {
  const panel = FOOTER_PANELS.actions;
  const n = Math.max(1, Math.min(BAY_ROW_COUNT, count));
  const top = panel.y + PANEL_TITLE_H + 2;
  const h = panel.y + panel.h - TILE_INSET + 2 - top;
  const w = (panel.w - TILE_INSET * 2 - TILE_GAP * (n - 1)) / n;
  return Array.from({ length: n }, (_, index) => ({
    x: Math.round((panel.x + TILE_INSET + index * (w + TILE_GAP)) * 10) / 10,
    y: top,
    w: Math.floor(w * 10) / 10,
    h,
  }));
}

/**
 * Whether the F-15EX panel shows the INSPECT / TROUBLESHOOT / PREPARE hub instead of
 * BAY choices. Only the generator opener wires those actions, and only until the job card
 * is read. Painting and input must both use this so they never disagree (other jobs
 * once painted three hub buttons while only a JOB CARD control was wired).
 */
export function hubActionsActive(view: {
  usesHangarHud: boolean;
  sortieId: string;
  answeredQuestions: number;
  busy: boolean;
}): boolean {
  return view.usesHangarHud && view.sortieId === "f15ex-generator" && view.answeredQuestions < 2 && !view.busy;
}

/** The "TRAINING ONLY" line between the footer and the nav row starts here. */
export const BANNER_Y = 260;

/**
 * Tappable HELP / MENU / JOB CARD / TASKS buttons for the F-15EX hangar HUD. That HUD
 * removed the RADIO / H / MENU / CARD buttons the other jets have, leaving them
 * keyboard-only (H, Esc, R) on the iPad the game targets. They sit in the strip under
 * the footer and banner, which is inside the visible world on every screen.
 */
export const HANGAR_NAV_BUTTONS = [
  { id: "help", label: "HELP", x: 68, y: 270, width: 76, height: 21 },
  { id: "menu", label: "MENU", x: 152, y: 270, width: 76, height: 21 },
  { id: "card", label: "JOB CARD", x: 236, y: 270, width: 92, height: 21 },
  // The task board, one tap from the hangar (it was only in MENU, under "leaving this job").
  { id: "tasks", label: "TASKS", x: 336, y: 270, width: 76, height: 21 },
] as const;

/**
 * Break a choice into tile lines of at most `columns` characters, on whole words.
 * Returns null when a single word is longer than a line, so the caller can shrink the text.
 */
export function tileLines(label: string, columns: number, maxLines = 3): string[] | null {
  const words = label.trim().toUpperCase().replace(/\s+/g, " ").split(" ").filter(Boolean);
  if (words.some((word) => word.length > columns)) return null;
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > columns) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length <= maxLines ? lines : null;
}

/**
 * Fit a BAY choice into `columns` characters without chopping a word. The old rule cut
 * at 13 characters and added a dot, so players saw "INSPECT THE A." and
 * "TROUBLESHOOT ." although the row has room for about 21.
 */
export function fitBayLabel(label: string, columns: number): string {
  const text = label.trim().toUpperCase().replace(/\s+/g, " ");
  if (text.length <= columns) return text;
  const lean = text.replace(/ (THE|A|AN) /g, " ");
  if (lean.length <= columns) return lean;
  let line = "";
  for (const word of lean.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > columns) break;
    line = next;
  }
  return line || lean.slice(0, columns);
}
