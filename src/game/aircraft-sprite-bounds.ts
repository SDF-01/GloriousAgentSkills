/**
 * Visible pixel bounds for hangar aircraft textures (alpha > 24).
 * Extracted from SortieScene. Cached per texture key: the full-image scan used to run on
 * every job start and restart.
 */

import type Phaser from "phaser";
import { cachedSpan, opaqueBounds, type SpriteSpan } from "./sprite-bounds.ts";

export type { SpriteSpan };

export function spriteSpan(texture: Phaser.Textures.Texture): SpriteSpan {
  return cachedSpan(texture.key, () => {
    const source = texture.getSourceImage() as CanvasImageSource & { width: number; height: number };
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    // willReadFrequently: this canvas exists only to be read back for alpha bounds.
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Aircraft image bounds require a canvas context");
    context.drawImage(source, 0, 0);
    const span = opaqueBounds(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
    if (!span) throw new Error(`Aircraft image ${texture.key} has no visible pixels`);
    return span;
  });
}
