export const SCREEN = { width: 1194, height: 834 } as const;
export const PLAYFIELD = { width: 480, height: 270 } as const;
export const CAMERA_ZOOM = SCREEN.width / PLAYFIELD.width;
export const SCREEN_WORLD = {
  width: PLAYFIELD.width,
  height: SCREEN.height / CAMERA_ZOOM,
  top: (PLAYFIELD.height - SCREEN.height / CAMERA_ZOOM) / 2,
} as const;

export const TITLE_LOGO = { x: 252, y: 124, maxWidth: 228, maxHeight: 180 } as const;
export const TITLE_BASE_LABELS = [
  { name: "ELMENDORF", x: 374, y: 34 },
  { name: "MISAWA", x: 92, y: 120 },
  { name: "YOKOTA", x: 80, y: 152 },
  { name: "OKINAWA", x: 32, y: 208 },
] as const;

export function fitArtwork(width: number, height: number, maxWidth: number, maxHeight: number): number {
  if ([width, height, maxWidth, maxHeight].some((value) => !Number.isFinite(value) || value <= 0)) {
    throw new Error("Artwork dimensions must be positive finite numbers");
  }
  return Math.min(maxWidth / width, maxHeight / height);
}
