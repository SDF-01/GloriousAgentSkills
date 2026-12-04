/**
 * ?debug=anchors. Loaded with a dynamic import so it stays out of the main bundle
 * until the query is set. Works in dev and, with the flag, in a production build.
 * Training fiction placement aid. Not a maintenance diagram.
 */

import type Phaser from "phaser";
import { PixelBlock } from "../pixel-text.ts";
import {
  accessWorld,
  anchorPoint,
  needsAccess,
  normWorld,
  standWorld,
  worldToNorm,
} from "../rig/rig.ts";
import type { AircraftRig, RigAnchor, RigLayout } from "../rig/types.ts";

const COLORS: Record<string, number> = {
  zone: 0x5ee0ff,
  wheel: 0xffe14a,
  chock: 0xff9a3c,
  socket: 0xff4ad2,
  part: 0xb388ff,
  stand: 0x9dff6a,
  ground: 0x7dffb3,
};

function colorFor(name: string): number {
  const prefix = name.split(".")[0] ?? "zone";
  return COLORS[prefix] ?? 0xffffff;
}

/** Draw the rig and let a desktop browser capture normalized coordinates. */
export function mountRigDebug(scene: Phaser.Scene, layout: RigLayout, rig: AircraftRig): void {
  const draft: Record<string, RigAnchor> = {};
  for (const [name, value] of Object.entries(rig.anchors ?? {})) draft[name] = [...value] as RigAnchor;
  for (const [name, value] of Object.entries(rig.parts ?? {})) draft[`part.${name}`] = [value[0], value[1]];
  const names = Object.keys(draft);
  let selected = names.indexOf("zone.nose");
  if (selected < 0) selected = 0;
  let dragging = false;

  const g = scene.add.graphics().setDepth(70);
  const readout = new PixelBlock(scene, 8, 8).setDepth(71);
  readout.setBlock(["ANCHORS"], 0xffe14a);

  const working = (): AircraftRig => ({ ...rig, anchors: { ...rig.anchors, ...draft } });

  const redraw = (): void => {
    const view = working();
    g.clear();
    g.lineStyle(1, COLORS.ground, 1);
    g.lineBetween(0, layout.floorY, 480, layout.floorY);
    const [left, top, right, bottom] = view.bounds ?? [0, 0, 0, 0];
    const [texW, texH] = view.texture.size;
    const b0 = normWorld(layout, view, left / texW, top / texH);
    const b1 = normWorld(layout, view, (right + 1) / texW, (bottom + 1) / texH);
    g.lineStyle(1, 0xffffff, 0.7);
    g.strokeRect(b0.x, b0.y, b1.x - b0.x, b1.y - b0.y);
    // Crew-height ruler at the left of the jet.
    g.lineStyle(2, 0xffffff, 1);
    g.lineBetween(layout.x - 8, layout.floorY, layout.x - 8, layout.floorY - layout.crewHeight);
    names.forEach((name, index) => {
      const anchor = draft[name];
      if (!anchor) return;
      const [nx, ny] = anchorPoint(anchor);
      const at = normWorld(layout, view, nx, ny);
      const color = colorFor(name);
      g.fillStyle(color, index === selected ? 1 : 0.85);
      g.fillCircle(at.x, at.y, index === selected ? 3.5 : 2);
      if (anchor.length === 4) {
        const a = normWorld(layout, view, anchor[0], anchor[1]);
        const b = normWorld(layout, view, anchor[2], anchor[3]);
        g.lineStyle(1, color, 1);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
      if (name.startsWith("zone.") && needsAccess(layout, view, name, layout.crewHeight)) {
        g.lineStyle(1, 0xff4ad2, 0.9);
        g.strokeCircle(at.x, at.y, 6);
      }
    });
    for (const id of Object.keys(view.stands ?? {})) {
      const stand = standWorld(layout, view, id);
      g.fillStyle(COLORS.stand, 1);
      g.fillRect(stand.x - 1.5, stand.y - 1.5, 3, 3);
      const dir = stand.facing === "left" ? -1 : 1;
      g.lineStyle(1, COLORS.stand, 1);
      g.lineBetween(stand.x, stand.y - 6, stand.x + dir * 12, stand.y - 6);
    }
    for (const kind of Object.keys(view.access ?? {})) {
      const gear = accessWorld(layout, view, kind);
      g.lineStyle(1, 0xff4ad2, 1);
      g.strokeRect(gear.x - 4, layout.floorY - gear.h, 8, gear.h);
    }
    const name = names[selected] ?? "";
    const anchor = draft[name];
    const shown = anchor ? anchorPoint(anchor).map((value) => value.toFixed(4)).join(",") : "";
    readout.setBlock([`ANCHOR ${name} ${shown}`, "[ ] CYCLE  DRAG  E EXPORT"], 0xffe14a);
  };

  const selectAt = (worldX: number, worldY: number): void => {
    const view = working();
    let best = selected;
    let bestD = 12;
    names.forEach((name, index) => {
      const anchor = draft[name];
      if (!anchor) return;
      const [nx, ny] = anchorPoint(anchor);
      const at = normWorld(layout, view, nx, ny);
      const d = Math.hypot(at.x - worldX, at.y - worldY);
      if (d < bestD) {
        best = index;
        bestD = d;
      }
    });
    selected = best;
  };

  redraw();

  scene.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
    selectAt(pointer.worldX, pointer.worldY);
    dragging = true;
    const norm = worldToNorm(layout, rig, pointer.worldX, pointer.worldY);
    const name = names[selected] ?? "click";
    console.info("[rig]", { name, x: Number(norm.x.toFixed(4)), y: Number(norm.y.toFixed(4)) });
    redraw();
  });
  scene.input.on("pointerup", () => {
    dragging = false;
  });
  scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
    if (!dragging || !pointer.isDown) return;
    const name = names[selected];
    if (!name) return;
    const norm = worldToNorm(layout, rig, pointer.worldX, pointer.worldY);
    const current = draft[name];
    if (!current) return;
    if (current.length === 4) {
      const [nx, ny] = anchorPoint(current);
      const dx = norm.x - nx;
      const dy = norm.y - ny;
      draft[name] = [current[0] + dx, current[1] + dy, current[2] + dx, current[3] + dy];
    } else {
      draft[name] = [norm.x, norm.y];
    }
    redraw();
  });

  scene.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
    if (event.key === "[") selected = (selected - 1 + names.length) % names.length;
    else if (event.key === "]") selected = (selected + 1) % names.length;
    else if (event.key === "e" || event.key === "E") {
      const exported = exportRig(rig, draft);
      const text = JSON.stringify(exported, null, 2);
      void navigator.clipboard?.writeText(text).catch(() => undefined);
      console.info("[rig] export\n" + text);
      readout.setBlock(["COPIED RIG JSON"], 0x9dff6a);
      return;
    } else return;
    redraw();
  });
}

function exportRig(rig: AircraftRig, draft: Record<string, RigAnchor>): AircraftRig {
  const anchors = { ...(rig.anchors ?? {}) };
  const parts = { ...(rig.parts ?? {}) };
  for (const [name, value] of Object.entries(draft)) {
    if (name.startsWith("part.")) {
      const [x, y] = anchorPoint(value);
      parts[name.slice(5)] = [round4(x), round4(y)];
    } else if (value.length === 4) {
      anchors[name] = value.map(round4) as unknown as RigAnchor;
    } else {
      anchors[name] = [round4(value[0]), round4(value[1])];
    }
  }
  return { ...rig, anchors, parts };
}

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}
