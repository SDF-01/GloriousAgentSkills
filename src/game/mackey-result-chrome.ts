import Phaser from "phaser";
import { CabinetControls } from "./cabinet-ui.ts";
import {
  HUD,
  paintArcadeKey,
  paintBayConsole,
  paintConsoleWell,
  paintCrtLogStrip,
  paintHeaderBar,
  paintInstrumentTape,
} from "./hangar-chrome.ts";
import { icon, redSlash } from "./hud-kit.ts";
import { PixelBlock } from "./pixel-text.ts";
import { COLOR, VIEW } from "./theme.ts";

/** Diegetic recover / after-action chrome for F-15EX (metal tape, CRT log, bay console). */

export type MackeyResultModel = {
  title: string;
  mds: string;
  baseLabel?: string;
  tail?: string;
  cycle?: number;
  sorties?: number;
  readiness?: number;
  statusChip?: string;
  debriefLines: string[];
  faultTitle?: string;
  faultLines: string[];
  faultDetail?: string;
  speechName?: string;
  speechLine?: string;
  jetKey?: string;
};

export type MackeyResultAction = {
  label: string;
  action: () => void;
};

export type MackeyResultScreen = {
  handleKey: (event: KeyboardEvent) => void;
  destroy: () => void;
};

const HEADER_H = 26;
const FOOTER_Y = 168;
const FOOTER_H = 78;
const STAGE_Y = 32;
const STAGE_H = 128;

export function paintMackeyResultScreen(
  scene: Phaser.Scene,
  model: MackeyResultModel,
  actions: MackeyResultAction[],
): MackeyResultScreen {
  const root = scene.add.container(0, 0).setDepth(0);
  const gfx = scene.add.graphics().setDepth(0);
  root.add(gfx);

  const baseLabel = model.baseLabel ?? "KADENA AB, OKINAWA";
  const tail = model.tail ?? "AF 22-0022";
  const cycle = model.cycle ?? 2;
  const sorties = model.sorties ?? 2;
  const readiness = Math.max(0, Math.min(100, model.readiness ?? 92));
  const statusChip = model.statusChip ?? "RECOVER";

  paintBackdrop(gfx);
  paintHeaderBar(gfx, 0, 0, VIEW.width, HEADER_H);
  paintInstrumentTape(gfx, 236, 3, 238, 20, [62, 56, 120]);
  icon(gfx, "wing", 4, 4, 18, HUD.speechInk);
  redSlash(gfx, 27, 4, 18);

  gfx.fillStyle(0x07101c, 1);
  gfx.fillRect(360, 14, 68, 5);
  gfx.fillStyle(readiness >= 80 ? HUD.ready : readiness >= 50 ? HUD.warn : HUD.dangerLite, 1);
  gfx.fillRect(360, 14, Math.round(68 * readiness / 100), 5);

  const title = new PixelBlock(scene, 36, 5).setDepth(20).setBold();
  const base = new PixelBlock(scene, 36, 15).setDepth(20).setScale(0.66);
  const cycleLbl = new PixelBlock(scene, 244, 5).setDepth(20).setScale(0.66);
  const cycleVal = new PixelBlock(scene, 252, 13).setDepth(20);
  const sortieLbl = new PixelBlock(scene, 302, 5).setDepth(20).setScale(0.66);
  const sortieVal = new PixelBlock(scene, 314, 13).setDepth(20);
  const readyLbl = new PixelBlock(scene, 358, 5).setDepth(20).setScale(0.66);
  const readyVal = new PixelBlock(scene, 438, 13).setDepth(20).setScale(0.66);
  title.setBlock([`${model.mds} EAGLE II`], COLOR.text);
  base.setBlock([model.title.trim() ? `${baseLabel}  /  ${model.title}` : baseLabel], HUD.brass);
  cycleLbl.setBlock(["CYCLE"], HUD.muted);
  cycleVal.setBlock([String(cycle).padStart(2, "0")], COLOR.text);
  sortieLbl.setBlock(["SORTIES"], HUD.muted);
  sortieVal.setBlock([String(sorties)], COLOR.text);
  readyLbl.setBlock([statusChip], HUD.muted);
  readyVal.setBlock([`${readiness}%`], COLOR.text);

  // Left: CRT debrief strip (not a glass card). Right: open bay stage for the jet.
  paintCrtLogStrip(gfx, 8, STAGE_Y, 248, STAGE_H);
  const debriefTitle = new PixelBlock(scene, 16, 38).setDepth(20).setBold();
  debriefTitle.setBlock(["DEBRIEF"], HUD.phosphor);
  const debriefBody = new PixelBlock(scene, 16, 52).setDepth(20);
  const speechLines = model.speechLine
    ? [
      `${(model.speechName ?? "EXPEDITER").toUpperCase().slice(0, 12)}:`,
      ...wrapLines(model.speechLine, 36, 2),
    ]
    : [];
  const contentBudget = Math.max(0, 8 - speechLines.length);
  const bodyLines = [
    ...model.debriefLines
      .map((line) => line.trim())
      .filter(Boolean)
      .flatMap((line) => wrapLines(line, 36, 3))
      .slice(0, contentBudget),
    ...speechLines,
  ];
  debriefBody.setBlock(bodyLines.slice(0, 8), COLOR.text);
  const tailLbl = new PixelBlock(scene, 16, 146).setDepth(20).setScale(0.66);
  tailLbl.setBlock([`${tail}  ${model.mds}`], HUD.muted);

  // Full-bleed bay: soft floor wash only, no glass frame around the jet.
  gfx.fillStyle(0x0a1016, 0.55);
  gfx.fillRect(264, STAGE_Y, 208, STAGE_H);
  gfx.fillStyle(0x000000, 0.35);
  gfx.fillRect(264, STAGE_Y + STAGE_H - 28, 208, 28);
  gfx.fillStyle(HUD.brass, 0.12);
  gfx.fillRect(264, STAGE_Y, 208, 1);
  const bayTitle = new PixelBlock(scene, 272, 38).setDepth(20).setBold();
  bayTitle.setBlock(["BAY"], HUD.brass);
  const bayMeta = new PixelBlock(scene, 300, 40).setDepth(20).setScale(0.66);
  bayMeta.setBlock(["NOSE LEFT  ZZ"], HUD.muted);
  paintJet(scene, model.jetKey ?? "f15ex-side-zz", 368, 104, 188, 88);

  // Single bay console rail.
  paintBayConsole(gfx, 0, FOOTER_Y, VIEW.width, FOOTER_H, [166]);

  const isFault = (model.faultTitle ?? "FAULT") === "FAULT";
  paintConsoleWell(
    gfx,
    8,
    FOOTER_Y + 4,
    154,
    FOOTER_H - 10,
    isFault ? HUD.danger : HUD.ready,
    isFault ? 0x1a0e10 : 0x0e1812,
    { danger: isFault },
  );
  if (!isFault) {
    gfx.fillStyle(HUD.ready, 0.85);
    gfx.fillRect(11, FOOTER_Y + 18, 2, FOOTER_H - 28);
  }
  icon(gfx, isFault ? "warning" : "check", 14, FOOTER_Y + 6, 12, isFault ? HUD.warn : HUD.ready);
  const faultTitle = new PixelBlock(scene, 32, FOOTER_Y + 9).setDepth(20).setBold();
  faultTitle.setBlock([model.faultTitle ?? "FAULT"], HUD.speechInk);
  const faultBody = new PixelBlock(scene, 16, FOOTER_Y + 24).setDepth(20);
  faultBody.setBlock(model.faultLines.slice(0, 3), COLOR.text);
  if (model.faultDetail) {
    const faultDetail = new PixelBlock(scene, 16, FOOTER_Y + 58).setDepth(20).setScale(0.66);
    faultDetail.setBlock([model.faultDetail.toUpperCase().slice(0, 22)], HUD.muted);
  }

  paintConsoleWell(gfx, 170, FOOTER_Y + 4, 302, FOOTER_H - 10, HUD.frame, HUD.panel);
  const actionsTitle = new PixelBlock(scene, 178, FOOTER_Y + (actions.length > 3 ? 7 : 10)).setDepth(20).setBold();
  actionsTitle.setBlock(["ACTIONS"], HUD.brass);

  const actionRows = actions.slice(0, 6);
  const twoCol = actionRows.length > 3;
  const rowH = twoCol ? 15 : 14;
  const colW = twoCol ? 140 : 286;
  const rowStart = FOOTER_Y + (twoCol ? 21 : 26);
  const chrome = scene.add.graphics().setDepth(21);
  const labels = actionRows.map((item, index) => {
    const col = twoCol ? index % 2 : 0;
    const row = twoCol ? Math.floor(index / 2) : index;
    const x = 178 + col * (colW + 6);
    const y = rowStart + row * (rowH + 2);
    const text = `${index + 1} ${item.label}`.toUpperCase().slice(0, twoCol ? 20 : 34);
    const block = new PixelBlock(scene, x + 10, y + 3).setDepth(23).setBold();
    block.setBlock([text], COLOR.text);
    return { ...item, x, y, width: colW, height: rowH, ghost: true as const, label: text };
  });

  const paintFocus = (focus: number) => {
    chrome.clear();
    labels.forEach((button, index) => {
      paintArcadeKey(chrome, button.x, button.y, button.width, button.height, index === focus);
    });
  };

  const controls = new CabinetControls(scene, 22, paintFocus);
  controls.set(labels, 0);
  paintFocus(0);

  const footer = new PixelBlock(scene, 0, 258).setDepth(40);
  footer.centerHorizontally();
  footer.setBlock(["TRAINING ONLY. NOT FOR LIVE MAINTENANCE."], HUD.muted);

  return {
    handleKey: (event) => controls.handleKey(event),
    destroy: () => {
      controls.destroy();
      root.destroy(true);
      chrome.destroy();
    },
  };
}

function paintBackdrop(gfx: Phaser.GameObjects.Graphics): void {
  gfx.fillStyle(HUD.navyDeep, 1);
  gfx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function paintJet(
  scene: Phaser.Scene,
  preferredKey: string,
  x: number,
  y: number,
  maxW: number,
  maxH: number,
): void {
  const key = scene.textures.exists(preferredKey)
    ? preferredKey
    : scene.textures.exists("f15ex-side-zz")
      ? "f15ex-side-zz"
      : scene.textures.exists("f15ex-hangar-side")
        ? "f15ex-hangar-side"
        : scene.textures.exists("f15ex")
          ? "f15ex"
          : null;
  if (!key) return;
  scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
  const jet = scene.add.image(x, y, key).setOrigin(0.5, 0.5).setDepth(5);
  jet.setFlipX(false);
  jet.setScale(Math.min(maxW / jet.width, maxH / jet.height));
}

function wrapLines(text: string, columns: number, maxLines: number): string[] {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > columns) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}
