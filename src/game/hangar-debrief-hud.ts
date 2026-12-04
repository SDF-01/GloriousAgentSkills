import type Phaser from "phaser";
import { baseById } from "../content/bases.ts";
import type { DiscoverySource } from "../rules/types.ts";
import { getAircraftState } from "./aircraft-state.ts";
import { hubSystemDetail, jobReadiness, speakerFor } from "./hangar-copy.ts";
import {
  BANNER_Y,
  EXPEDITER_CARD,
  FOOTER_PANELS,
  HEADER_H,
  nextActionTiles,
  tileLines,
  type Box,
} from "./bay-panel.ts";
import {
  HUD,
  paintArcadeKey,
  paintBayConsole,
  paintConsoleWell,
  paintHeaderBar,
  paintInstrumentTape,
  paintRadioPlate,
} from "./hangar-chrome.ts";
import { HANGAR_UI } from "./hangar-ui-assets.ts";
import { icon, redSlash, type IconKind } from "./hud-kit.ts";
import { PixelBlock, textWidth } from "./pixel-text.ts";
import { getFlightReport } from "./session.ts";
import { speechLines, wrapSpeech } from "./speech-wrap.ts";
import { VIEW } from "./theme.ts";

export { HUD };

const HUB_ICON_KEY: Record<IconKind, string | null> = {
  inspect: HANGAR_UI.iconInspect,
  wrench: HANGAR_UI.iconTroubleshoot,
  jet: HANGAR_UI.iconPrepare,
  calendar: null,
  warning: null,
  doc: null,
  check: null,
  chevron: null,
  slashes: null,
  wing: null,
  radio: null,
  board: null,
};

function blitPanel(
  scene: Phaser.Scene,
  key: string,
  box: Box,
  depth: number,
): Phaser.GameObjects.Image | undefined {
  if (!scene.textures.exists(key)) return undefined;
  const image = scene.add.image(box.x, box.y, key).setOrigin(0, 0).setDepth(depth);
  image.setDisplaySize(box.w, box.h);
  return image;
}

/**
 * Hangar debrief chrome for the F-15EX: diegetic metal tape, radio faceplate, and a
 * single bay console. Painters live in hangar-chrome.ts (aluminum / brass, not neon glass).
 */

export type DebriefHudModel = {
  mds: string;
  baseLabel: string;
  tail: string;
  mission: string;
  result: string;
  discrepancy: string;
  discrepancyDetail: string;
  speechTitle: string;
  speechLine: string;
  /** Who is talking, under the name. Defaults to the Expediter. */
  speechRole?: string;
  /** Martinez's portrait shows only when the Expediter is the one talking. */
  showPortrait?: boolean;
  /** Title over the choice tiles, named for what is being picked. */
  bayTitle?: string;
  cycle: number;
  sorties: number;
  readiness: number;
  hubMode: boolean;
  selectedAction: "inspect" | "troubleshoot" | "prepare";
  /** When hub is closed, NEXT ACTIONS shows these live tray choices (max 4). */
  bayChoices?: readonly string[];
  /** Focus index for bay tray tiles (ghost CabinetControls paint nothing alone). */
  selectedBayIndex?: number;
  /** One-line detail under each bay tray label (badge / GEAR / SHOP). */
  bayChoiceDetails?: readonly string[];
  /** Troubleshoot tile detail for the current writeup (not a hard-coded generator). */
  troubleshootDetail?: string;
};

export type HangarDebriefHud = {
  root: Phaser.GameObjects.Container;
  setModel: (model: DebriefHudModel) => void;
  actionHitboxes: () => Array<{ id: "inspect" | "troubleshoot" | "prepare"; x: number; y: number; w: number; h: number }>;
  /** One tile per choice; tray choices map onto these by index. */
  bayHitboxes: (count: number) => Box[];
  destroy: () => void;
};

const HUB_BASE: ReadonlyArray<{ id: DebriefHudModel["selectedAction"]; label: string; detail: string; icon: IconKind }> = [
  { id: "inspect", label: "INSPECT", detail: "OPEN JOB CARD", icon: "inspect" },
  { id: "troubleshoot", label: "TROUBLESHOOT", detail: "HEAR PRD RULE", icon: "wrench" },
  { id: "prepare", label: "PREPARE", detail: "LOCKED FOR NOW", icon: "jet" },
];

function hubActions(model: DebriefHudModel): typeof HUB_BASE {
  const detail = (model.troubleshootDetail ?? "HEAR PRD RULE").toUpperCase().slice(0, 28);
  return HUB_BASE.map((action) => {
    if (action.id === "troubleshoot") return { ...action, detail };
    return action;
  });
}

/** Game text at a given scale; glyphs are 6 x 7 units at scale 1 with a 9-unit pitch. */
function text(scene: Phaser.Scene, x: number, y: number, scale: number, depth: number, bold = false): PixelBlock {
  const block = new PixelBlock(scene, x, y).setScale(scale).setDepth(depth);
  if (bold) block.setBold();
  return block;
}

/** Largest scale (up to `max`) at which a label fits a tile on whole words. */
function fitTileText(label: string, width: number, maxScale: number, maxLines: number): { scale: number; lines: string[] } {
  for (let scale = maxScale; scale >= 0.45; scale -= 0.05) {
    const lines = tileLines(label, Math.floor((width - 4) / (6 * scale)), maxLines);
    if (lines) return { scale, lines };
  }
  return { scale: 0.45, lines: wrapSpeech(label, Math.floor((width - 4) / 2.7), maxLines) };
}

export function createHangarDebriefHud(scene: Phaser.Scene): HangarDebriefHud {
  const root = scene.add.container(0, 0).setDepth(30);
  const gfx = scene.add.graphics().setDepth(30);
  root.add(gfx);

  // Optional modular header sheet under diegetic paint (Phase B replaces glass sheet).
  const headerBar = blitPanel(scene, HANGAR_UI.headerBar, { x: 0, y: 0, w: VIEW.width, h: HEADER_H }, 29);
  if (headerBar) {
    headerBar.setAlpha(0.35);
    root.addAt(headerBar, 0);
  }
  const readyChip = scene.textures.exists(HANGAR_UI.statusChip)
    ? scene.add.image(448, 11, HANGAR_UI.statusChip).setOrigin(0.5, 0.5).setDepth(30).setDisplaySize(36, 14)
    : undefined;
  if (readyChip) root.add(readyChip);
  const title = text(scene, 40, 3, 1.25, 31, true);
  const base = text(scene, 41, 14.2, 0.66, 31);
  const cycleLbl = text(scene, 267, 4, 0.66, 31);
  const cycleVal = text(scene, 267, 11, 0.95, 31, true);
  const sortieLbl = text(scene, 334, 4, 0.66, 31);
  const sortieVal = text(scene, 334, 11, 0.95, 31, true);
  const readyLbl = text(scene, 379, 4, 0.66, 31);
  const readyVal = text(scene, 456, 10.5, 0.75, 31, true);
  root.add([title, base, cycleLbl, cycleVal, sortieLbl, sortieVal, readyLbl, readyVal]);

  // Expediter radio dock (portrait + LCD trough geometry from bay-panel).
  const { portrait: pBox, bubble } = EXPEDITER_CARD;
  let portrait: Phaser.GameObjects.Image | undefined;
  const portraitKey = scene.textures.exists("expediter-martinez") ? "expediter-martinez" : "expediter-portrait";
  if (scene.textures.exists(portraitKey)) {
    portrait = scene.add.image(pBox.x + pBox.w / 2, pBox.y + pBox.h - 1.5, portraitKey).setOrigin(0.5, 1).setDepth(32);
    portrait.setScale(Math.min((pBox.w - 3) / portrait.width, (pBox.h - 3) / portrait.height));
    root.add(portrait);
  }
  // Diegetic painters own panel fill; modular glass plates retired for hub chrome.
  const { debrief, discrepancy, actions } = FOOTER_PANELS;
  const speechName = text(scene, bubble.x + 13, bubble.y + 4, 0.95, 32, true);
  const speechRole = text(scene, bubble.x + 13, bubble.y + 13.5, 0.66, 32);
  const speechBody = text(scene, bubble.x + 7, bubble.y + 23, 0.78, 32);
  root.add([speechName, speechRole, speechBody]);
  const debriefTitle = text(scene, debrief.x + 17, debrief.y + 3, 0.82, 31, true);
  const rowLabels = [0, 1, 2].map((row) => text(scene, debrief.x + 12, debrief.y + 17 + row * 12.5, 0.66, 31));
  const rowValues = [0, 1, 2].map((row) => text(scene, debrief.x + 54, debrief.y + 17 + row * 12.5, 0.66, 31, true));
  const discTitle = text(scene, discrepancy.x + 16, discrepancy.y + 3, 0.7, 31, true);
  const discBody = text(scene, discrepancy.x + 6, discrepancy.y + 18, 0.72, 31, true);
  const discDetail = text(scene, discrepancy.x + 6, discrepancy.y + 43, 0.64, 31);
  const actionsTitle = text(scene, actions.x + 16, actions.y + 3, 0.72, 31, true);
  root.add([debriefTitle, ...rowLabels, ...rowValues, discTitle, discBody, discDetail, actionsTitle]);

  const tileTitles = [0, 1, 2, 3].map(() => text(scene, 0, 0, 0.72, 32, true));
  const tileDetails = [0, 1, 2, 3].map(() => text(scene, 0, 0, 0.6, 32));
  const tileNumbers = [0, 1, 2, 3].map(() => text(scene, 0, 0, 0.55, 32, true));
  const tileIcons = [0, 1, 2, 3].map(() => {
    const image = scene.add.image(0, 0, HANGAR_UI.iconInspect).setOrigin(0.5, 0.5).setDepth(32).setVisible(false);
    image.setDisplaySize(14, 14);
    return image;
  });
  root.add([...tileTitles, ...tileDetails, ...tileNumbers, ...tileIcons]);

  const bannerPlate = scene.add.rectangle(0, BANNER_Y - 2, VIEW.width, 9, HUD.navyDeep, 0.92).setOrigin(0, 0).setDepth(30);
  const banner = new PixelBlock(scene, 0, BANNER_Y).setDepth(31).setScale(0.7);
  const bannerLine = "TRAINING ONLY. NOT FOR LIVE MAINTENANCE.";
  banner.setBlock([bannerLine], HUD.muted);
  banner.setX(Math.round((VIEW.width - textWidth(bannerLine) * 0.7) / 2));
  root.add([bannerPlate, banner]);

  const hitboxes = () => nextActionTiles(HUB_BASE.length).map((box, index) => ({ id: HUB_BASE[index]!.id, ...box }));
  const bayHitboxes = (count: number) => nextActionTiles(count);

  const paintTile = (box: Box, index: number, label: string, detail: string, kind: IconKind | null, selected: boolean, number: boolean): void => {
    paintArcadeKey(gfx, box.x, box.y, box.w, box.h, selected);
    const titleBlock = tileTitles[index]!;
    const detailBlock = tileDetails[index]!;
    const numberBlock = tileNumbers[index]!;
    const tileIcon = tileIcons[index]!;
    const spriteKey = kind ? HUB_ICON_KEY[kind] : null;
    const useSprite = Boolean(spriteKey && scene.textures.exists(spriteKey!));
    if (useSprite) {
      tileIcon.setTexture(spriteKey!).setPosition(box.x + box.w / 2, box.y + 9).setVisible(true);
      tileIcon.setDisplaySize(14, 14);
      tileIcon.setTint(selected ? 0xe6e2d6 : 0xa8b0b8);
    } else {
      tileIcon.setVisible(false);
      const iconSize = kind ? 12 : 0;
      if (kind) icon(gfx, kind, box.x + box.w / 2 - iconSize / 2, box.y + 3, iconSize, selected ? HUD.brass : HUD.frameLite);
    }
    const maxLines = kind ? 1 : 3;
    const fit = fitTileText(label, box.w, kind ? 0.72 : 0.7, maxLines);
    const lineH = 9 * fit.scale;
    const widest = Math.max(...fit.lines.map((line) => line.length)) * 6 * fit.scale;
    const blockH = fit.lines.length * lineH;
    const titleY = kind ? box.y + 16 : box.y + (box.h - blockH) / 2 + 2;
    titleBlock.setScale(fit.scale);
    titleBlock.setBlock(fit.lines, selected ? HUD.speechInk : 0xd0d6dc, "center");
    titleBlock.setPosition(Math.round((box.x + (box.w - widest) / 2) * 10) / 10, titleY);
    titleBlock.setVisible(true);
    if (detail) {
      const lines = wrapSpeech(detail, Math.floor((box.w - 4) / 3.6), 2);
      const dw = Math.max(...lines.map((line) => line.length)) * 3.6;
      detailBlock.setBlock(lines, HUD.muted, "center");
      detailBlock.setPosition(box.x + (box.w - dw) / 2, box.y + 26);
      detailBlock.setVisible(true);
    } else {
      detailBlock.setVisible(false);
    }
    if (number) {
      numberBlock.setBlock([String(index + 1)], HUD.brass);
      numberBlock.setPosition(box.x + 10, box.y + 2.5);
      numberBlock.setVisible(true);
    } else {
      numberBlock.setVisible(false);
    }
  };

  const PLATE_KEY = "hangar-debrief-plate";
  let baked: Phaser.GameObjects.Image | undefined;
  const bake = (): void => {
    if (scene.textures.exists(PLATE_KEY)) scene.textures.remove(PLATE_KEY);
    gfx.setVisible(true);
    gfx.generateTexture(PLATE_KEY, VIEW.width, VIEW.height);
    gfx.clear();
    gfx.setVisible(false);
    if (!baked) {
      baked = scene.add.image(0, 0, PLATE_KEY).setOrigin(0, 0);
      root.add(baked);
      root.sendToBack(baked);
    } else {
      baked.setTexture(PLATE_KEY).setVisible(true);
    }
  };

  const setModel = (model: DebriefHudModel): void => {
    gfx.clear();

    // Instrument tape header.
    paintHeaderBar(gfx, 0, 0, VIEW.width, HEADER_H);
    icon(gfx, "wing", 7, 4, 15, HUD.speechInk);
    redSlash(gfx, 28, 4, 14);
    paintInstrumentTape(gfx, 259, 2, 219, 18, [67, 45, 107]);
    icon(gfx, "calendar", 260.5, 6.5, 6, HUD.frameLite);
    icon(gfx, "wrench", 327.5, 6.5, 6, HUD.frameLite);
    const ready = Math.max(0, Math.min(100, model.readiness));
    const segments = 10;
    const lit = Math.round((ready / 100) * segments);
    for (let index = 0; index < segments; index += 1) {
      gfx.fillStyle(index < lit ? (ready >= 80 ? HUD.ready : ready >= 50 ? HUD.warn : HUD.dangerLite) : 0x1a222c, 1);
      gfx.fillRect(379 + index * 7.3, 12, 6, 4.5);
    }
    title.setBlock([`${model.mds} EAGLE II`], HUD.speechInk);
    base.setBlock([model.baseLabel], HUD.muted);
    cycleLbl.setBlock(["MISSION CYCLE"], HUD.muted);
    cycleVal.setBlock([String(model.cycle).padStart(2, "0")], HUD.speechInk);
    sortieLbl.setBlock(["SORTIES"], HUD.muted);
    sortieVal.setBlock([String(model.sorties)], HUD.speechInk);
    readyLbl.setBlock(["MISSION READINESS"], HUD.muted);
    readyVal.setBlock([`${ready}%`], HUD.speechInk);
    if (readyChip) {
      readyChip.setTint(ready >= 80 ? HUD.ready : ready >= 50 ? HUD.warn : HUD.dangerLite);
    }

    // Radio faceplate docked under the tape (portrait slot + LCD trough).
    const radioX = pBox.x;
    const radioY = pBox.y;
    const radioW = bubble.x + bubble.w - pBox.x;
    const radioH = pBox.h;
    paintRadioPlate(gfx, radioX, radioY, radioW, radioH, { netOn: true });
    redSlash(gfx, bubble.x + 6, bubble.y + 4.5, 7);
    speechName.setBlock([shortName(model.speechTitle)], HUD.speechName);
    speechRole.setBlock([model.speechRole ?? "FLIGHTLINE EXPEDITER"], HUD.frameLite);
    const portraitShown = model.showPortrait !== false;
    portrait?.setVisible(portraitShown);
    if (!portraitShown) icon(gfx, "radio", pBox.x + pBox.w / 2 - 14, pBox.y + pBox.h / 2 - 14, 28, HUD.frameLite);
    speechBody.setBlock(speechLines(model.speechLine), HUD.speechInk);

    const choosing = !model.hubMode && (model.bayChoices?.length ?? 0) > 0;
    const sideInk = choosing ? HUD.muted : HUD.speechInk;
    const sideMuted = choosing ? 0x6a7278 : HUD.muted;

    // One continuous bay console; wells cut for debrief / fault / actions.
    paintBayConsole(gfx, 0, debrief.y, VIEW.width, debrief.h, [
      discrepancy.x - 2,
      actions.x - 2,
    ]);
    paintConsoleWell(gfx, debrief.x, debrief.y, debrief.w, debrief.h, HUD.frame, choosing ? 0x10161c : HUD.panel);
    paintConsoleWell(
      gfx,
      discrepancy.x,
      discrepancy.y,
      discrepancy.w,
      discrepancy.h,
      HUD.danger,
      choosing ? 0x181014 : 0x1a0e10,
      { danger: true },
    );
    paintConsoleWell(
      gfx,
      actions.x,
      actions.y,
      actions.w,
      actions.h,
      choosing ? HUD.brass : HUD.frame,
      HUD.panel,
    );

    icon(gfx, "jet", debrief.x + 5, debrief.y + 2, 9, sideInk);
    icon(gfx, "warning", discrepancy.x + 4, discrepancy.y + 2.5, 8.5, choosing ? 0xb8860b : HUD.warn);
    icon(gfx, "slashes", actions.x + 4, actions.y + 3, 8, choosing ? HUD.brass : HUD.frameLite);

    debriefTitle.setBlock(["MISSION DEBRIEF"], sideInk);
    const rows: Array<[string, string, number]> = [
      ["MISSION:", model.mission, sideInk],
      ["RESULT:", model.result, model.result === "OBJECTIVES MET" ? HUD.ready : HUD.warn],
      ["AIRCRAFT:", `${model.mds} (${model.tail})`, sideInk],
    ];
    rows.forEach(([label, value, color], index) => {
      const y = debrief.y + 17 + index * 12.5;
      icon(gfx, "chevron", debrief.x + 4, y - 0.5, 6, HUD.frameLite);
      rowLabels[index]!.setBlock([label], sideMuted);
      const hasCheck = index === 1 && model.result === "OBJECTIVES MET";
      if (hasCheck) icon(gfx, "check", debrief.x + 54, y - 0.6, 6, HUD.ready);
      const valueX = debrief.x + (hasCheck ? 62 : 54);
      const room = Math.floor((debrief.x + debrief.w - 3 - valueX) / (6 * 0.66));
      rowValues[index]!.setPosition(valueX, y);
      rowValues[index]!.setBlock([value.toUpperCase().slice(0, room)], color);
    });

    discTitle.setBlock(["DISCREPANCY (DEBRIEF)"], sideInk);
    discBody.setBlock(formatDiscrepancy(model.discrepancy), HUD.speechInk);
    discDetail.setBlock([
      model.discrepancyDetail === "PILOT REPORT" || model.discrepancyDetail === "PILOT REPORTED"
        ? "PILOT REPORTED"
        : model.discrepancyDetail === "GROUND FIND"
          ? "GROUND FIND"
          : model.discrepancyDetail === "SCHEDULED MAINTENANCE"
            ? "SCHEDULED MAINTENANCE"
            : model.discrepancyDetail === "PRO SUPER"
              ? "FOUND BY PRO SUPER - WALKAROUND"
              : model.discrepancyDetail,
    ], choosing ? 0xb8860b : 0xe8b090);

    tileTitles.forEach((block) => block.setVisible(false));
    tileDetails.forEach((block) => block.setVisible(false));
    tileNumbers.forEach((block) => block.setVisible(false));
    tileIcons.forEach((image) => image.setVisible(false));
    const bayChoices = model.bayChoices ?? [];
    const bayDetails = model.bayChoiceDetails ?? [];
    if (model.hubMode) {
      actionsTitle.setBlock(["PICK: NEXT STEP"], HUD.warn);
      const hub = hubActions(model);
      hitboxes().forEach((box, index) => {
        const action = hub[index]!;
        paintTile(box, index, action.label, action.detail, action.icon, model.selectedAction === action.id, true);
      });
    } else if (bayChoices.length === 0) {
      actionsTitle.setBlock(["NEXT ACTIONS"], HUD.frameLite);
      const box = nextActionTiles(1)[0]!;
      paintTile(box, 0, "TEAM AT WORK", "WAIT FOR THE BAY", null, false, false);
    } else {
      actionsTitle.setBlock([model.bayTitle ?? "BAY: PICK ONE"], HUD.warn);
      const focus = Math.max(0, Math.min(bayChoices.length - 1, model.selectedBayIndex ?? 0));
      bayHitboxes(bayChoices.length).forEach((box, index) => {
        paintTile(
          box,
          index,
          bayChoices[index]!,
          bayDetails[index] ?? "",
          null,
          index === focus,
          true,
        );
      });
    }
    bake();
  };

  return {
    root,
    setModel,
    actionHitboxes: hitboxes,
    bayHitboxes,
    destroy: () => {
      root.destroy(true);
    },
  };
}

export function debriefModelFromScene(
  registry: { get: (key: string) => unknown },
  opts: {
    mds: string;
    tail: string;
    speechTitle: string;
    speechLine: string;
    discrepancy: string;
    hubMode: boolean;
    selectedAction: DebriefHudModel["selectedAction"];
    cleared: number;
    total: number;
    bayChoices?: readonly string[];
    selectedBayIndex?: number;
    bayChoiceDetails?: readonly string[];
    /** Who found it: the pilot after a sortie, or the Pro Super on the release walkaround. */
    source?: "pilot" | "prosuper";
    discoverySource?: DiscoverySource;
    bayTitle?: string;
    jobTitle?: string;
    finding?: string;
  },
): DebriefHudModel {
  const aircraft = getAircraftState(registry);
  const flights = aircraft?.flightsCompleted ?? 1;
  const progress = opts.cleared / Math.max(1, opts.total);
  const speaker = speakerFor(opts.speechTitle);
  const baseRaw = registry.get("base");
  const baseId = baseRaw === "kadena" || baseRaw === "jber" ? baseRaw : null;
  const base = baseId ? baseById(baseId) : undefined;
  const discovery: DiscoverySource = opts.discoverySource
    ?? (opts.source === "prosuper" ? "PRO SUPER" : "PILOT REPORTED");
  return {
    mds: opts.mds,
    baseLabel: base?.id === "jber" ? "JBER, ANCHORAGE, ALASKA" : "KADENA AB, OKINAWA, JAPAN",
    tail: opts.tail || aircraft?.tail || "AF 22-0022",
    mission: "AIR INTERDICTION",
    result: getFlightReport(registry)?.phase === "cleared" ? "OBJECTIVES MET" : "RECOVERED",
    discrepancy: opts.discrepancy,
    discrepancyDetail: discovery,
    speechTitle: speaker.name,
    speechLine: opts.speechLine,
    speechRole: speaker.role,
    showPortrait: speaker.portrait,
    bayTitle: opts.bayTitle,
    cycle: flights + 1,
    sorties: flights,
    readiness: jobReadiness(progress, discovery === "PRO SUPER"),
    hubMode: opts.hubMode,
    selectedAction: opts.selectedAction,
    bayChoices: opts.bayChoices,
    selectedBayIndex: opts.selectedBayIndex,
    bayChoiceDetails: opts.bayChoiceDetails,
    troubleshootDetail: hubSystemDetail(opts.finding, opts.jobTitle),
  };
}


function shortName(title: string): string {
  const clean = title.replace(/\./g, "").trim().toUpperCase();
  return (clean.startsWith("TSGT ") ? `TSGT. ${clean.slice(5)}` : clean).slice(0, 20);
}

/** The discrepancy in up to two lines of 26 characters (the panel at scale 0.72). */
function formatDiscrepancy(raw: string): string[] {
  const clean = raw.replace(/\.\s*$/, "").trim().toUpperCase();
  if (/CODE\s*3/.test(clean)) {
    const rest = clean.replace(/CODE\s*3\s*[-:]?\s*/, "").trim() || "LEFT GENERATOR FAIL";
    return wrapSpeech(`CODE 3 - ${rest}`, 26, 2);
  }
  return wrapSpeech(clean, 26, 2);
}
