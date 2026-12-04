import Phaser from "phaser";

/**
 * Clone a side-view jet texture and erase wheel chalks/chocks.
 * Hangar keeps the source art; launch uses the stripped key.
 * Catches bright yellow chalks and residual brownish shadows under gear.
 */
export function ensureChockFreeSide(
  scene: Phaser.Scene,
  sourceKey: string,
  destKey: string,
): string {
  if (scene.textures.exists(destKey)) return destKey;
  if (!scene.textures.exists(sourceKey)) return sourceKey;

  const source = scene.textures.get(sourceKey).getSourceImage() as CanvasImageSource & {
    width: number;
    height: number;
  };
  const width = source.width;
  const height = source.height;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  // willReadFrequently: the canvas is read back once to erase chalk pixels.
  // The stripped texture is cached by destKey (the exists check above).
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return sourceKey;

  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, width, height);
  const pixels = image.data;
  const y0 = Math.floor(height * 0.55);
  for (let y = y0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const r = pixels[i] ?? 0;
      const g = pixels[i + 1] ?? 0;
      const b = pixels[i + 2] ?? 0;
      const a = pixels[i + 3] ?? 0;
      if (a < 12) continue;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const gearMetal = r > 150 && g > 150 && b > 140 && chroma < 40;
      if (gearMetal) continue;
      const yellow = r > 170 && g > 130 && b < 110 && r + g > b * 3;
      const chalkEdge = r > 140 && g > 110 && b < 90 && r > b + 60 && g > b + 40;
      const warmResidue =
        chroma > 25
        && r > 80
        && g > 50
        && b < 150
        && r > b + 20
        && g > b + 5;
      if (yellow || chalkEdge || warmResidue) pixels[i + 3] = 0;
    }
  }
  ctx.putImageData(image, 0, 0);
  scene.textures.addCanvas(destKey, canvas);
  scene.textures.get(destKey).setFilter(Phaser.Textures.FilterMode.LINEAR);
  return destKey;
}
