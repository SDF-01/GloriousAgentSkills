/**
 * Phaser load/register helpers for specialist strip packs.
 */

import type Phaser from "phaser";
import {
  SPECIALIST_FRAME,
  SPECIALIST_PACKS,
  specialistActionFallback,
  specialistStripPath,
  specialistTextureKey,
  type SpecialistAction,
  type SpecialistFacing,
  type SpecialistPackId,
} from "./specialist-packs.ts";

const ACTIONS: readonly SpecialistAction[] = [
  "idle",
  "walk",
  "work",
  "inspect",
  "tablet",
  "interact",
  "celebrate",
  "tool",
] as const;

const FACINGS: readonly SpecialistFacing[] = ["left", "right"] as const;

/** Queue strip spritesheets for all imported packs (missing files are skipped at create). */
export function preloadSpecialistPacks(scene: Phaser.Scene): void {
  for (const pack of SPECIALIST_PACKS) {
    for (const action of ACTIONS) {
      const resolved = specialistActionFallback(pack, action);
      for (const facing of FACINGS) {
        const key = specialistTextureKey(pack, action, facing);
        if (scene.textures.exists(key)) continue;
        // A remapped action shares the canonical strip. Loading it again under the
        // alias key uploaded the same PNG twice (egress/ndi interact, and tool on
        // the packs that have no tool strip).
        if (resolved !== action) continue;
        const path = specialistStripPath(pack, resolved, facing);
        scene.load.spritesheet(key, path, {
          frameWidth: SPECIALIST_FRAME.width,
          frameHeight: SPECIALIST_FRAME.height,
        });
      }
    }
  }
}

/** Create looping anims for any specialist textures that loaded. */
export function prepareSpecialistAnims(scene: Phaser.Scene): void {
  for (const pack of SPECIALIST_PACKS) {
    for (const action of ACTIONS) {
      for (const facing of FACINGS) {
        const key = specialistTextureKey(pack, action, facing);
        const resolved = specialistActionFallback(pack, action);
        if (resolved !== action && !scene.textures.exists(key)) {
          const sourceKey = specialistTextureKey(pack, resolved, facing);
          if (!scene.textures.exists(sourceKey)) continue;
          const source = scene.textures.get(sourceKey).getSourceImage() as HTMLImageElement;
          scene.textures.addSpriteSheet(key, source, {
            frameWidth: SPECIALIST_FRAME.width,
            frameHeight: SPECIALIST_FRAME.height,
          });
        }
        if (!scene.textures.exists(key)) continue;
        if (scene.anims.exists(key)) continue;
        scene.anims.create({
          key,
          frames: scene.anims.generateFrameNumbers(key, {
            start: 0,
            end: SPECIALIST_FRAME.frames - 1,
          }),
          frameRate: SPECIALIST_FRAME.fps,
          repeat: -1,
        });
      }
    }
  }
}

/** Resolve a playable texture key, falling back across actions within the pack. */
export function resolveSpecialistKey(
  scene: Phaser.Scene,
  pack: SpecialistPackId,
  action: SpecialistAction,
  facing: SpecialistFacing,
): string | null {
  const order: SpecialistAction[] = [
    specialistActionFallback(pack, action),
    action,
    "idle",
    "walk",
    "work",
    "inspect",
    "tablet",
  ];
  for (const candidate of order) {
    const key = specialistTextureKey(pack, candidate, facing);
    if (scene.textures.exists(key)) return key;
  }
  return null;
}
