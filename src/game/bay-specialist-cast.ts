/**
 * Place specialist pack sprites at bay stations.
 * Hub idle uses only the live crew-chief sprite; shop packs walk on via SortieScene.arriveSpecialist.
 * Recover may show a single crew_chief; never park the full shop cast idle.
 */

import Phaser from "phaser";
import {
  SPECIALIST_FRAME,
  SPECIALIST_PACKS,
  SPECIALIST_PIVOT,
  type SpecialistAction,
  type SpecialistPackId,
} from "./specialist-packs.ts";
import { resolveSpecialistKey } from "./specialist-load.ts";
import { standIdForPack, standWorld } from "./rig/rig.ts";
import type { AircraftRig, RigLayout } from "./rig/types.ts";
import { stationForPack } from "./specialist-stations.ts";

export type BayCastMember = {
  pack: SpecialistPackId;
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image;
};

export type BayCastHandle = {
  members: BayCastMember[];
  destroy: () => void;
  setVisible: (visible: boolean) => void;
};

const IDLE_ACTION: Record<SpecialistPackId, SpecialistAction> = {
  crew_chief: "tablet",
  avionics: "inspect",
  egress: "idle",
  fuels: "work",
  ndi: "inspect",
};

/**
 * Place every imported pack along the jet. Coordinates are cabinet world X/Y
 * (nose-left). Scale is relative to SPECIALIST_FRAME height.
 */
export function placeBaySpecialistCast(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container | Phaser.Scene,
  opts: {
    /** World Y of bay floor (feet). */
    floorY: number;
    /** Optional X remap: station.x -> display x (recover stage inset). */
    mapX?: (stationX: number) => number;
    /** Display scale vs 256x320 frame (hub ~0.18, recover ~0.24). */
    scale?: number;
    depth?: number;
    /** Which packs to show (default all imported). */
    packs?: readonly SpecialistPackId[];
    /** Hide crew_chief when SortieScene already has a live crew sprite. */
    omit?: readonly SpecialistPackId[];
    /** When set, stand X and facing come from this airframe's rig. */
    rig?: AircraftRig;
    layout?: RigLayout;
  },
): BayCastHandle {
  const packs = (opts.packs ?? SPECIALIST_PACKS).filter(
    (pack) => !(opts.omit ?? []).includes(pack),
  );
  const scale = opts.scale ?? 0.2;
  const depth = opts.depth ?? 6;
  const mapX = opts.mapX ?? ((x: number) => x);
  const members: BayCastMember[] = [];

  for (const pack of packs) {
    const station = opts.rig && opts.layout
      ? standWorld(opts.layout, opts.rig, standIdForPack(opts.rig, pack))
      : stationForPack(pack);
    const action = IDLE_ACTION[pack];
    const key = resolveSpecialistKey(scene, pack, action, station.facing)
      ?? resolveSpecialistKey(scene, pack, "idle", station.facing);
    if (!key) continue;

    scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    const x = Phaser.Math.Clamp(mapX(station.x), 24, 456);
    const sprite = scene.add.sprite(x, opts.floorY, key, 0)
      .setOrigin(SPECIALIST_PIVOT.x, SPECIALIST_PIVOT.y)
      .setDepth(depth)
      .setDisplaySize(
        Math.round(SPECIALIST_FRAME.width * scale),
        Math.round(SPECIALIST_FRAME.height * scale),
      );
    if (scene.anims.exists(key)) sprite.play(key, true);
    if ("add" in root && typeof root.add === "function") {
      (root as Phaser.GameObjects.Container).add(sprite);
    }
    members.push({ pack, sprite });
  }

  return {
    members,
    destroy: () => {
      for (const member of members) member.sprite.destroy();
      members.length = 0;
    },
    setVisible: (visible: boolean) => {
      for (const member of members) member.sprite.setVisible(visible);
    },
  };
}
