/**
 * Visible (non-transparent) bounds of a sprite, used to centre and scale the aircraft
 * in the hangar. Phaser-free so it can be tested.
 *
 * Scanning a 2172x724 livery is about 1.6 million pixels of JavaScript plus a full
 * canvas copy; SortieScene did that on every job start and restart. Bounds are cached
 * per texture key (Phaser keys are loaded once, so a key always means the same image).
 */
export type SpriteSpan = { left: number; right: number; top: number; bottom: number };

/** Bounds of pixels whose alpha is above `threshold` in RGBA data, or null if none. */
export function opaqueBounds(rgba: ArrayLike<number>, width: number, height: number, threshold = 24): SpriteSpan | null {
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if ((rgba[(y * width + x) * 4 + 3] ?? 0) <= threshold) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  return right < 0 ? null : { left, right, top, bottom };
}

const spans = new Map<string, SpriteSpan>();

/** Returns the cached span for `key`, computing it once. */
export function cachedSpan(key: string, compute: () => SpriteSpan): SpriteSpan {
  const known = spans.get(key);
  if (known) return known;
  const span = compute();
  spans.set(key, span);
  return span;
}
