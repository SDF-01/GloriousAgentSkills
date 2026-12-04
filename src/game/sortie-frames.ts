export const SORTIE_SHEETS = {
  "crew-idle": { file: "crew-idle.png", frameWidth: 184, frameHeight: 704, frames: 5, fps: 6 },
  "crew-walk": { file: "crew-walk.png", frameWidth: 340, frameHeight: 677, frames: 5, fps: 8 },
  "crew-inspect": { file: "crew-inspect.png", frameWidth: 369, frameHeight: 690, frames: 5, fps: 6 },
  "crew-tablet": { file: "crew-tablet.png", frameWidth: 299, frameHeight: 712, frames: 5, fps: 6 },
  "crew-celebrate": { file: "crew-celebrate.png", frameWidth: 259, frameHeight: 674, frames: 5, fps: 6 },
  "gear-b4": { file: "gear-b4.png", frameWidth: 372, frameHeight: 475, frames: 5, fps: 4 },
  "gear-b2": { file: "gear-b2.png", frameWidth: 423, frameHeight: 612, frames: 5, fps: 4 },
  "gear-crane": { file: "gear-crane.png", frameWidth: 409, frameHeight: 586, frames: 5, fps: 4 },
} as const;

export type SortieSheetKey = keyof typeof SORTIE_SHEETS;

export const HANGAR_FRAMES = [1, 2, 3, 4, 5] as const;

export const HANGAR_FRAME_MS = 400;

