export type HudLayout = {
  scale: number;
  width: number;
  height: number;
  safe: number;
  centerX: number;
  centerY: number;
  radar: { x: number; y: number; size: number };
  weapons: { x: number; y: number; w: number; h: number };
  compass: { x: number; y: number; w: number };
  speed: { x: number; y: number };
  altitude: { x: number; y: number };
  headingBox: { x: number; y: number };
  throttle: { x: number; y: number; w: number };
  objective: { x: number; y: number };
  objectives: { x: number; y: number; w: number };
  header: { x: number; y: number; h: number };
  footer: { x: number; y: number; h: number };
  callsign: { x: number; y: number };
  warning: { x: number; y: number };
  training: { x: number; y: number };
  controls: { x: number; y: number };
  timer: { x: number; y: number };
  flares: { x: number; y: number };
};

/**
 * The frame the HUD is drawn for at scale 1. It was 1920x1080, so on the 1024-wide iPad
 * the game targets every panel and label came out at about half the size of the flight
 * art direction still. An iPad-sized 16:9 frame keeps the proportions and the art's size.
 */
const DESIGN_W = 1180;
const DESIGN_H = 664;

export function layoutHud(width: number, height: number, hudScale = 1): HudLayout {
  const fit = Math.min(width / DESIGN_W, height / DESIGN_H);
  const scale = fit * clamp(hudScale, 0.75, 1.35);
  const safe = Math.max(12, 0.03 * Math.min(width, height));
  const centerX = width / 2;
  const centerY = height / 2;
  const headerH = Math.round(52 * scale);
  const footerH = Math.round(92 * scale);
  const radarSize = Math.round(148 * scale);
  const weaponW = 200 * scale;
  const weaponH = 120 * scale;
  return {
    scale,
    width,
    height,
    safe,
    centerX,
    centerY,
    header: { x: 0, y: 0, h: headerH },
    footer: { x: 0, y: height - footerH, h: footerH },
    radar: { x: width - safe - radarSize, y: headerH + 10 * scale, size: radarSize },
    weapons: { x: width - safe - weaponW, y: height - safe - weaponH - 28 * scale, w: weaponW, h: weaponH },
    compass: { x: centerX, y: safe + 8 * scale, w: 420 * scale },
    speed: { x: safe, y: centerY - 54 * scale },
    altitude: { x: safe, y: centerY + 8 * scale },
    headingBox: { x: width - safe - 112 * scale, y: centerY - 8 * scale },
    throttle: { x: safe, y: centerY + 70 * scale, w: 112 * scale },
    objective: { x: safe, y: safe },
    objectives: { x: safe, y: headerH + 10 * scale, w: 300 * scale },
    callsign: { x: width - safe, y: safe },
    warning: { x: centerX, y: height - footerH - 32 * scale },
    training: { x: centerX, y: height - 12 * scale },
    controls: { x: safe, y: height - footerH + 8 * scale },
    timer: { x: width - safe - 120 * scale, y: headerH + 10 * scale + radarSize + 10 * scale },
    flares: { x: safe + 210 * scale, y: height - footerH + 14 * scale },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
