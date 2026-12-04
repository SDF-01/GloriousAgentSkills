const KEY = "redx.hud.v1";

export type HudOptions = {
  flash: boolean;
  scale: number;
};

const DEFAULTS: HudOptions = { flash: true, scale: 1 };

export function hudOptions(): HudOptions {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<HudOptions>;
    return {
      flash: parsed.flash !== false,
      // NaN, zero or negative scales would collapse or invert the HUD layout.
      scale: typeof parsed.scale === "number" && Number.isFinite(parsed.scale) && parsed.scale > 0 ? parsed.scale : 1,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveHudOptions(options: HudOptions): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch {
    // The HUD still draws when storage is blocked.
  }
}
