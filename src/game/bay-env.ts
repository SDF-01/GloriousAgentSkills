import type Phaser from "phaser";
import type { HangarKind } from "../content/hangar-env.ts";
import {
  bayShellKey,
  baySkyKey,
  eqTextureKey,
  KADENA_HANGAR_KEY,
} from "./bay-stage.ts";
import { accessWorld, normWorld, type RigLayout } from "./rig/rig.ts";
import type { AircraftRig } from "./rig/types.ts";
import { PLAYFIELD } from "./screen-layout.ts";

/** Procedural bay environment so the hangar reads layered without waiting on external PNGs. */

export function ensureProceduralBayTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists(baySkyKey())) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x6fa8d8, 1);
    g.fillRect(0, 0, 1024, 160);
    g.fillStyle(0x8fb8dc, 1);
    g.fillRect(0, 160, 1024, 140);
    g.fillStyle(0xb7c4a4, 1);
    g.fillRect(0, 300, 1024, 212);
    g.fillStyle(0x8a9480, 1);
    g.fillRect(0, 318, 1024, 6);
    g.fillStyle(0xdfe7ef, 0.95);
    g.fillTriangle(820, 268, 858, 188, 896, 268);
    g.fillStyle(0x5c6670, 1);
    g.fillRect(846, 268, 22, 42);
    g.generateTexture(baySkyKey(), 1024, 512);
    g.destroy();
  }
  ensureShell(scene, "fighter", 0x3a4554, 0x2a3340);
  ensureShell(scene, "heavy", 0x44505f, 0x313b48);
  ensureShell(scene, "heli", 0x3f4a3a, 0x2d3528);
}

function ensureShell(scene: Phaser.Scene, kind: HangarKind, wall: number, floor: number): void {
  const key = bayShellKey(kind);
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  // Left / right / header walls; open center shows sky.
  g.fillStyle(wall, 1);
  g.fillRect(0, 0, 132, 512);
  g.fillRect(892, 0, 132, 512);
  g.fillRect(0, 0, 1024, 56);
  g.fillStyle(floor, 1);
  g.fillRect(0, 348, 1024, 164);
  g.fillStyle(0x151b22, 0.65);
  g.fillRect(0, 344, 1024, 6);
  g.lineStyle(2, 0x000000, 0.2);
  for (let x = 10; x < 130; x += 10) g.lineBetween(x, 56, x, 348);
  for (let x = 900; x < 1014; x += 10) g.lineBetween(x, 56, x, 348);
  g.fillStyle(0x1c242e, 1);
  g.fillRect(124, 56, 14, 292);
  g.fillRect(886, 56, 14, 292);
  g.fillStyle(0x121820, 0.75);
  g.fillRoundedRect(150, 292, 78, 48, 4);
  g.fillRoundedRect(790, 280, 70, 58, 4);
  g.generateTexture(key, 1024, 512);
  g.destroy();
}

export function paintBayStage(
  scene: Phaser.Scene,
  hangarKind: HangarKind,
  floorY: number,
  rigged?: { rig: AircraftRig; layout: RigLayout },
): void {
  ensureProceduralBayTextures(scene);
  // Kadena day plate already includes doors, pipes, lights, and floor. Do not stack modules on it.
  if (hangarKind === "fighter" && scene.textures.exists(KADENA_HANGAR_KEY)) {
    const plate = scene.add.image(240, 0, KADENA_HANGAR_KEY).setOrigin(0.5, 0).setDepth(0);
    // Cover the playfield without distorting aspect (1672x941 → 480x270).
    plate.setDisplaySize(PLAYFIELD.width, PLAYFIELD.height);
    // AGE props sit on the same floor line as the ZZ jet (depth 1 under the aircraft).
    if (rigged) paintRigProps(scene, rigged.rig, rigged.layout);
    else paintKadenaAmbientProps(scene, floorY);
    return;
  }
  const sky = scene.add.image(240, 18, baySkyKey()).setOrigin(0.5, 0).setDepth(0);
  sky.setDisplaySize(480, 200);
  const shell = scene.add.image(240, 18, bayShellKey(hangarKind)).setOrigin(0.5, 0).setDepth(1);
  shell.setDisplaySize(480, 210);
  const mask = scene.make.graphics({ x: 0, y: 0 });
  mask.fillStyle(0xffffff).fillRect(0, 18, 480, Math.max(48, floorY - 14));
  const geometry = mask.createGeometryMask();
  sky.setMask(geometry);
  shell.setMask(geometry);
}

/**
 * Unrigged fighter bays keep the old floor dressing. The F-15EX path uses paintRigProps:
 * the ZZ plate already has chocks, so the loose chock prop is not drawn.
 */
function paintKadenaAmbientProps(scene: Phaser.Scene, floorY: number): void {
  // Extra AGE accents (fod / nitrogen / power) densify the bay without stacking modules on the day plate.
  type Slot = { file: string; x: number; h: number };
  const slots: Slot[] = [
    // Nose / left
    { file: "eq_wheel_chocks", x: 118, h: 10 },
    { file: "eq_safety_cone", x: 142, h: 16 },
    { file: "eq_tool_cart_small", x: 72, h: 22 },
    { file: "eq_fod_cart", x: 48, h: 20 },
    // Mid: real stand = step platform (stairs + railed deck). Ladder is ladder, not a stand.
    { file: "eq_step_platform", x: 236, h: 42 },
    { file: "eq_access_ladder", x: 268, h: 34 },
    { file: "eq_safety_barrier", x: 198, h: 20 },
    { file: "eq_workbench", x: 300, h: 26 },
    { file: "eq_tool_chest_red", x: 360, h: 28 },
    { file: "eq_nitrogen_cart", x: 392, h: 24 },
    { file: "eq_fire_extinguisher", x: 420, h: 20 },
    { file: "eq_power_cart", x: 448, h: 22 },
  ];
  for (const slot of slots) placeProp(scene, slot.file, slot.x, floorY, slot.h, 1);
}

/**
 * F-15EX floor dressing from the rig. Access gear is drawn in front of the jet
 * (depth 3, jet is 2) so the ladder at the cockpit and the stand at the tail
 * are not hidden under the fuselage. The baked chocks stay in the ZZ art.
 */
function paintRigProps(scene: Phaser.Scene, rig: AircraftRig, layout: RigLayout): void {
  for (const prop of rig.props ?? []) {
    const at = normWorld(layout, rig, prop.x, rig.ground ?? 1);
    placeProp(scene, prop.art, at.x, layout.floorY, prop.h, 1);
  }
  for (const kind of Object.keys(rig.access ?? {})) {
    const gear = accessWorld(layout, rig, kind);
    // In front of the aircraft. Depth 1 put the ladder under the main gear.
    placeProp(scene, gear.art, gear.x, layout.floorY, gear.h, 3);
  }
}

function placeProp(scene: Phaser.Scene, art: string, x: number, floorY: number, height: number, depth: number): void {
  const key = eqTextureKey(art);
  if (!scene.textures.exists(key)) return;
  const prop = scene.add.image(x, floorY - 1, key).setOrigin(0.5, 1).setDepth(depth);
  prop.setScale(height / Math.max(1, prop.height));
}
