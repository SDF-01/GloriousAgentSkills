import type { HudLayout } from "./layout.ts";
import { flightControlsHint, prefersTouch } from "../flight-touch.ts";
import { FLIGHT_CONTROLS_HUD } from "./controls-copy.ts";
import {
  ARCADE_HUD,
  HUD_COLORS,
  type HudIcons,
  type HudSnapshot,
  type NdcPoint,
} from "./types.ts";

const FONT = "IBM Plex Mono";
// The bundled face only: a system-font stack drew a different HUD on Windows and iPad.
const ARCADE_FONT = `"${FONT}", monospace`;

type Placed = { x: number; y: number; offscreen: boolean; behind: boolean; angle: number };

export function drawHud(
  ctx: CanvasRenderingContext2D,
  view: HudLayout,
  hud: HudSnapshot,
  now: number,
  flash: boolean,
  icons: HudIcons = {},
): void {
  ctx.clearRect(0, 0, view.width, view.height);
  ctx.lineWidth = Math.max(1, view.scale * 1.4);
  ctx.lineJoin = "miter";
  ctx.textBaseline = "top";
  if (hud.mode === "arcade") {
    drawArcadeHud(ctx, view, hud, now, flash, icons);
    return;
  }
  ctx.font = `${Math.round(15 * view.scale)}px ${FONT}, ui-monospace, monospace`;
  drawObjective(ctx, view, hud);
  drawCallsign(ctx, view, hud);
  drawCompass(ctx, view, hud);
  drawSpeed(ctx, view, hud);
  drawAltitude(ctx, view, hud);
  drawLadder(ctx, view, hud);
  drawReticle(ctx, view, hud);
  drawPath(ctx, view, hud);
  drawMarkers(ctx, view, hud);
  drawRadar(ctx, view, hud);
  drawWeapons(ctx, view, hud);
  drawThrottle(ctx, view, hud);
  drawWarnings(ctx, view, hud, now, flash);
}

function drawArcadeHud(
  ctx: CanvasRenderingContext2D,
  view: HudLayout,
  hud: HudSnapshot,
  now: number,
  flash: boolean,
  icons: HudIcons,
): void {
  drawArcadeHeader(ctx, view, hud);
  drawArcadeObjectives(ctx, view, hud);
  drawArcadeRadar(ctx, view, hud);
  drawArcadeReadouts(ctx, view, hud);
  drawArcadeTimer(ctx, view, hud);
  drawArcadeReticle(ctx, view, hud);
  drawArcadeTargets(ctx, view, hud, now);
  drawArcadeFooter(ctx, view, hud, icons);
  drawArcadeWarnings(ctx, view, hud, now, flash);
}

function drawArcadeHeader(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const s = view.scale;
  const h = view.header.h;
  glassPanel(ctx, 0, 0, view.width, h, ARCADE_HUD.navySolid, ARCADE_HUD.cyan, Math.max(1, s));

  const cx = 22 * s;
  const cy = h / 2;
  ctx.fillStyle = ARCADE_HUD.cyan;
  ctx.beginPath();
  ctx.arc(cx, cy, 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ARCADE_HUD.threat;
  ctx.beginPath();
  ctx.arc(cx, cy, 5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ARCADE_HUD.white;
  ctx.beginPath();
  ctx.arc(cx, cy, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `700 ${Math.round(16 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, hud.title ?? "F-15EX EAGLE II", 38 * s, 8 * s, ARCADE_HUD.white);
  ctx.font = `${Math.round(10 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, hud.baseLabel ?? "KADENA AB, OKINAWA, JAPAN", 38 * s, 28 * s, ARCADE_HUD.cyan);

  const chipX = Math.max(view.width * 0.34, 250 * s);
  const chipW = Math.min(620 * s, view.width - chipX - 14 * s);
  glassPanel(ctx, chipX, 8 * s, chipW, 36 * s, ARCADE_HUD.panel, ARCADE_HUD.cyanDim, 1);
  ctx.font = `700 ${Math.round(12 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, hud.missionLabel ?? "MISSION 02 INTERDICTION", chipX + 12 * s, 12 * s, ARCADE_HUD.white);
  const score = String(Math.max(0, Math.round(hud.score ?? 0))).padStart(8, "0");
  ctx.font = `${Math.round(10 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, `SCORE ${score}`, chipX + 12 * s, 28 * s, ARCADE_HUD.muted);

  const progress = Math.max(0, Math.min(1, hud.progress ?? 0));
  const barX = chipX + chipW * 0.46;
  const barW = chipW * 0.4;
  arcadeText(ctx, "PROGRESS", barX, 12 * s, ARCADE_HUD.muted);
  const segs = 8;
  const gap = 2 * s;
  const segW = (barW - gap * (segs - 1)) / segs;
  for (let i = 0; i < segs; i += 1) {
    ctx.fillStyle = i < Math.round(progress * segs) ? ARCADE_HUD.cyan : "rgba(255,255,255,0.12)";
    ctx.fillRect(barX + i * (segW + gap), 28 * s, segW, 7 * s);
  }
  ctx.font = `700 ${Math.round(12 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, `${Math.round(progress * 100)}%`, barX + barW + 8 * s, 24 * s, ARCADE_HUD.white);
}

function drawArcadeObjectives(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const s = view.scale;
  const rows = hud.objectives ?? [];
  if (rows.length === 0) return;
  const boxH = 24 * s + rows.length * 20 * s;
  glassPanel(ctx, view.objectives.x, view.objectives.y, view.objectives.w, boxH, ARCADE_HUD.panel, ARCADE_HUD.cyanDim, 1);
  ctx.font = `700 ${Math.round(10 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, "OBJECTIVES", view.objectives.x + 12 * s, view.objectives.y + 7 * s, ARCADE_HUD.cyan);
  rows.forEach((row, index) => {
    const y = view.objectives.y + 26 * s + index * 20 * s;
    const color = row.done ? ARCADE_HUD.ready : row.active ? ARCADE_HUD.warn : ARCADE_HUD.white;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, s);
    ctx.strokeRect(view.objectives.x + 12 * s, y + 2 * s, 10 * s, 10 * s);
    if (row.done) {
      ctx.fillStyle = ARCADE_HUD.ready;
      ctx.fillRect(view.objectives.x + 14 * s, y + 4 * s, 6 * s, 6 * s);
    } else if (row.active) {
      ctx.fillStyle = ARCADE_HUD.warn;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(view.objectives.x + 14 * s, y + 4 * s, 6 * s, 6 * s);
      ctx.globalAlpha = 1;
    }
    ctx.font = `${Math.round(12 * s)}px ${ARCADE_FONT}`;
    const label = row.detail ? `${row.label} ${row.detail}` : row.label;
    arcadeText(ctx, label, view.objectives.x + 30 * s, y, color);
  });
}

function drawArcadeRadar(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const s = view.scale;
  const { x, y, size } = view.radar;
  glassPanel(ctx, x, y, size, size, "rgba(4, 28, 18, 0.78)", ARCADE_HUD.radar, Math.max(1, s));
  const cx = x + size / 2;
  const cy = y + size / 2;
  const radius = size / 2 - 12 * s;
  ctx.strokeStyle = ARCADE_HUD.radar;
  ctx.globalAlpha = 0.45;
  for (const ring of [0.33, 0.66, 1]) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius * ring, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, y + 10 * s);
  ctx.lineTo(cx, y + size - 10 * s);
  ctx.moveTo(x + 10 * s, cy);
  ctx.lineTo(x + size - 10 * s, cy);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = ARCADE_HUD.radar;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 9 * s);
  ctx.lineTo(cx - 6 * s, cy + 7 * s);
  ctx.lineTo(cx + 6 * s, cy + 7 * s);
  ctx.closePath();
  ctx.fill();
  for (const contact of hud.contacts) {
    const px = cx + contact.x * radius;
    const py = cy + contact.y * radius;
    ctx.fillStyle = contact.kind === "friendly" ? ARCADE_HUD.cyan : ARCADE_HUD.threat;
    ctx.beginPath();
    ctx.moveTo(px, py - 5 * s);
    ctx.lineTo(px + 4 * s, py);
    ctx.lineTo(px, py + 5 * s);
    ctx.lineTo(px - 4 * s, py);
    ctx.closePath();
    ctx.fill();
  }
  ctx.font = `700 ${Math.round(10 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, "RADAR", x + 10 * s, y + 8 * s, ARCADE_HUD.radar);
  ctx.font = `${Math.round(9 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, `${hud.radarRangeNm} NM`, x + 10 * s, y + size - 16 * s, ARCADE_HUD.muted);
}

function drawArcadeReadouts(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const s = view.scale;
  const box = (x: number, y: number, label: string, value: string, w = 112 * s) => {
    glassPanel(ctx, x, y, w, 40 * s, ARCADE_HUD.panel, ARCADE_HUD.cyanDim, 1);
    ctx.font = `700 ${Math.round(9 * s)}px ${ARCADE_FONT}`;
    arcadeText(ctx, label, x + 10 * s, y + 6 * s, ARCADE_HUD.muted);
    ctx.font = `700 ${Math.round(15 * s)}px ${ARCADE_FONT}`;
    arcadeText(ctx, value, x + 10 * s, y + 20 * s, ARCADE_HUD.white);
  };
  box(view.speed.x, view.speed.y, "SPD", `M ${hud.mach.toFixed(2)}`);
  box(view.altitude.x, view.altitude.y, "ALT", `${Math.round(hud.altitudeFeet).toLocaleString()} FT`);
  box(view.headingBox.x, view.headingBox.y, "HDG", `${String(Math.round(hud.heading) % 360).padStart(3, "0")}°`);

  const thr = Math.max(0, Math.min(1, (hud.throttle + 1) / 2));
  const tx = view.throttle.x;
  const ty = view.throttle.y;
  const tw = view.throttle.w;
  glassPanel(ctx, tx, ty, tw, 48 * s, ARCADE_HUD.panel, ARCADE_HUD.cyanDim, 1);
  ctx.font = `700 ${Math.round(9 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, hud.afterburner ? "AB" : "THR", tx + 10 * s, ty + 6 * s, hud.afterburner ? ARCADE_HUD.warn : ARCADE_HUD.muted);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(tx + 10 * s, ty + 24 * s, tw - 20 * s, 10 * s);
  ctx.fillStyle = hud.afterburner ? ARCADE_HUD.warn : ARCADE_HUD.cyan;
  ctx.fillRect(tx + 10 * s, ty + 24 * s, (tw - 20 * s) * thr, 10 * s);
  ctx.font = `700 ${Math.round(11 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, `${Math.round(thr * 100)}%`, tx + 10 * s, ty + 36 * s, ARCADE_HUD.white);
}

function drawArcadeTimer(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const s = view.scale;
  const seconds = Math.max(0, Math.ceil(hud.timeLeft));
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const w = 120 * s;
  const h = 44 * s;
  const urgent = seconds <= 30;
  glassPanel(
    ctx,
    view.timer.x,
    view.timer.y,
    w,
    h,
    urgent ? "rgba(70, 12, 18, 0.88)" : ARCADE_HUD.panel,
    urgent ? ARCADE_HUD.threat : ARCADE_HUD.cyanDim,
    1,
  );
  ctx.font = `700 ${Math.round(9 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, "TIME LEFT", view.timer.x + 10 * s, view.timer.y + 6 * s, urgent ? ARCADE_HUD.threat : ARCADE_HUD.muted);
  ctx.font = `700 ${Math.round(18 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, clock, view.timer.x + 10 * s, view.timer.y + 20 * s, urgent ? ARCADE_HUD.threat : ARCADE_HUD.white);
}

function drawArcadeReticle(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const s = view.scale;
  const at = place(hud.nose, view);
  const path = place(hud.path, view);
  ctx.strokeStyle = ARCADE_HUD.ready;
  ctx.lineWidth = Math.max(1.25, 1.25 * s);
  const arm = 20 * s;
  ctx.beginPath();
  ctx.moveTo(at.x - arm, at.y - arm * 0.35);
  ctx.lineTo(at.x - arm, at.y - arm);
  ctx.lineTo(at.x - arm * 0.35, at.y - arm);
  ctx.moveTo(at.x + arm, at.y - arm * 0.35);
  ctx.lineTo(at.x + arm, at.y - arm);
  ctx.lineTo(at.x + arm * 0.35, at.y - arm);
  ctx.moveTo(at.x - arm, at.y + arm * 0.35);
  ctx.lineTo(at.x - arm, at.y + arm);
  ctx.lineTo(at.x - arm * 0.35, at.y + arm);
  ctx.moveTo(at.x + arm, at.y + arm * 0.35);
  ctx.lineTo(at.x + arm, at.y + arm);
  ctx.lineTo(at.x + arm * 0.35, at.y + arm);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(at.x, at.y, 3 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(at.x, at.y);
  ctx.lineTo(path.x, path.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(path.x, path.y, 4 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawArcadeTargets(
  ctx: CanvasRenderingContext2D,
  view: HudLayout,
  hud: HudSnapshot,
  now: number,
): void {
  const s = view.scale;
  for (const marker of hud.markers) {
    if (marker.kind === "friendly") continue;
    const at = place(marker.ndc, view);
    if (at.offscreen || at.behind) continue;
    const locked = marker.lock === "locked";
    const acquiring = marker.lock === "acquiring" || marker.lock === "selected";
    const color = locked ? ARCADE_HUD.threat : acquiring ? ARCADE_HUD.warn : ARCADE_HUD.muted;
    const pulse = locked ? 1 + Math.sin(now * 10) * 0.04 : 1;
    const half = (locked ? 24 : acquiring ? 18 : 14) * s * pulse;

    const maxH = Math.max(1, marker.maxHealth ?? 1);
    const hp = Math.max(0, Math.min(1, (marker.health ?? maxH) / maxH));
    const barW = 60 * s;
    const barX = at.x - barW / 2;
    const barY = at.y - half - 20 * s;
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(barX, barY, barW, 5 * s);
    ctx.fillStyle = hp > 0.45 ? ARCADE_HUD.threat : ARCADE_HUD.warn;
    ctx.fillRect(barX, barY, barW * hp, 5 * s);
    ctx.font = `700 ${Math.round(10 * s)}px ${ARCADE_FONT}`;
    const label = marker.label;
    arcadeText(ctx, label, at.x - ctx.measureText(label).width / 2, barY - 14 * s, color);
    const range = `${Math.max(0, Math.round(marker.rangeMeters))} M`;
    ctx.font = `${Math.round(9 * s)}px ${ARCADE_FONT}`;
    arcadeText(ctx, range, at.x - ctx.measureText(range).width / 2, at.y + half + 6 * s, ARCADE_HUD.muted);

    if (!locked && !acquiring) continue;

    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, 1.5 * s);
    const corner = 9 * s;
    ctx.beginPath();
    ctx.moveTo(at.x - half, at.y - half + corner);
    ctx.lineTo(at.x - half, at.y - half);
    ctx.lineTo(at.x - half + corner, at.y - half);
    ctx.moveTo(at.x + half - corner, at.y - half);
    ctx.lineTo(at.x + half, at.y - half);
    ctx.lineTo(at.x + half, at.y - half + corner);
    ctx.moveTo(at.x - half, at.y + half - corner);
    ctx.lineTo(at.x - half, at.y + half);
    ctx.lineTo(at.x - half + corner, at.y + half);
    ctx.moveTo(at.x + half - corner, at.y + half);
    ctx.lineTo(at.x + half, at.y + half);
    ctx.lineTo(at.x + half, at.y + half - corner);
    ctx.stroke();

    if (locked) {
      const tag = "LOCK";
      ctx.font = `700 ${Math.round(12 * s)}px ${ARCADE_FONT}`;
      const tw = ctx.measureText(tag).width;
      const tagX = at.x + half + 10 * s;
      const tagY = at.y - 8 * s;
      ctx.strokeStyle = ARCADE_HUD.threat;
      ctx.beginPath();
      ctx.moveTo(at.x + half, at.y);
      ctx.lineTo(tagX - 4 * s, tagY + 6 * s);
      ctx.stroke();
      glassPanel(ctx, tagX, tagY, tw + 12 * s, 18 * s, "rgba(80, 8, 16, 0.9)", ARCADE_HUD.threat, 1);
      arcadeText(ctx, tag, tagX + 6 * s, tagY + 3 * s, ARCADE_HUD.threat);
    } else if (acquiring && (hud.lockFill ?? 0) > 0) {
      const fill = Math.max(0, Math.min(1, hud.lockFill ?? 0));
      ctx.strokeStyle = ARCADE_HUD.warn;
      ctx.beginPath();
      ctx.arc(at.x, at.y, half + 6 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fill);
      ctx.stroke();
    }
  }
}

function drawArcadeFooter(
  ctx: CanvasRenderingContext2D,
  view: HudLayout,
  hud: HudSnapshot,
  icons: HudIcons,
): void {
  const s = view.scale;
  const y = view.footer.y;
  const h = view.footer.h;
  glassPanel(ctx, 0, y, view.width, h, ARCADE_HUD.navySolid, ARCADE_HUD.cyan, Math.max(1, s));

  const health = Math.max(0, Math.min(100, Math.round(hud.healthPct ?? 100 - hud.damage)));
  ctx.font = `700 ${Math.round(10 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, "AIRCRAFT", 14 * s, y + 8 * s, ARCADE_HUD.muted);
  ctx.strokeStyle = ARCADE_HUD.cyan;
  ctx.lineWidth = Math.max(1, s);
  const jx = 36 * s;
  const jy = y + 40 * s;
  ctx.beginPath();
  ctx.moveTo(jx, jy - 12 * s);
  ctx.lineTo(jx - 5 * s, jy + 8 * s);
  ctx.lineTo(jx + 5 * s, jy + 8 * s);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(jx - 12 * s, jy);
  ctx.lineTo(jx + 12 * s, jy);
  ctx.stroke();

  const barX = 56 * s;
  const barY = y + 32 * s;
  const barW = 110 * s;
  const segs = 10;
  const gap = 2 * s;
  const segW = (barW - gap * (segs - 1)) / segs;
  const filled = Math.round((health / 100) * segs);
  for (let i = 0; i < segs; i += 1) {
    ctx.fillStyle = i < filled
      ? (health < 40 ? ARCADE_HUD.threat : health < 70 ? ARCADE_HUD.warn : ARCADE_HUD.ready)
      : "rgba(255,255,255,0.12)";
    ctx.fillRect(barX + i * (segW + gap), barY, segW, 10 * s);
  }
  ctx.font = `700 ${Math.round(13 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, `${health}%`, barX + barW + 8 * s, barY - 1 * s, ARCADE_HUD.white);

  const flareX = barX + barW + 56 * s;
  glassPanel(ctx, flareX, y + 12 * s, 72 * s, 42 * s, ARCADE_HUD.panel, ARCADE_HUD.cyanDim, 1);
  ctx.font = `700 ${Math.round(9 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, "FLR  F", flareX + 8 * s, y + 16 * s, ARCADE_HUD.muted);
  ctx.font = `700 ${Math.round(16 * s)}px ${ARCADE_FONT}`;
  arcadeText(ctx, String(hud.flares), flareX + 8 * s, y + 32 * s, ARCADE_HUD.cyan);

  ctx.font = `${Math.round(9 * s)}px ${ARCADE_FONT}`;
  // Touch pads already label GUN/MISSILE/FLARE; skip the long footer hint so it does not fight the pads.
  if (!prefersTouch()) {
    arcadeText(ctx, FLIGHT_CONTROLS_HUD, 14 * s, y + h - 14 * s, ARCADE_HUD.muted);
  }

  const bayW = 148 * s;
  const bayH = 64 * s;
  const bayY = y + 8 * s;
  const startX = Math.max(view.width * 0.42, 320 * s);
  const gunSelected = hud.weapon === "gun";
  const aim9Selected = hud.weapon === "missile" && (hud.aim9x ?? 0) > 0;
  const aim120Selected = hud.weapon === "missile" && !aim9Selected;
  const bays = [
    {
      x: startX,
      title: "AIM-120",
      sub: "AMRAAM",
      count: `x${hud.missiles}`,
      selected: aim120Selected,
      icon: icons.aim120,
      hotkey: "L-SHIFT",
    },
    {
      x: startX + bayW + 8 * s,
      title: "AIM-9X",
      sub: "SIDEWINDER",
      count: `x${hud.aim9x ?? 0}`,
      selected: aim9Selected,
      icon: icons.aim9x,
      hotkey: "L-SHIFT",
    },
    {
      x: startX + (bayW + 8 * s) * 2,
      title: "GUN",
      sub: "20mm",
      count: String(Math.max(0, hud.gunRounds)),
      selected: gunSelected,
      icon: icons.gun,
      hotkey: "SPACE",
    },
  ];
  for (const bay of bays) {
    glassPanel(
      ctx,
      bay.x,
      bayY,
      bayW,
      bayH,
      bay.selected ? "rgba(18, 64, 98, 0.96)" : ARCADE_HUD.panel,
      bay.selected ? ARCADE_HUD.cyan : ARCADE_HUD.cyanDim,
      bay.selected ? 2 : 1,
    );
    if (bay.icon) {
      try {
        ctx.drawImage(bay.icon, bay.x + 8 * s, bayY + 18 * s, 36 * s, 24 * s);
      } catch {
        // ignore decode races
      }
    }
    ctx.font = `700 ${Math.round(11 * s)}px ${ARCADE_FONT}`;
    arcadeText(ctx, bay.title, bay.x + 52 * s, bayY + 8 * s, ARCADE_HUD.white);
    ctx.font = `${Math.round(9 * s)}px ${ARCADE_FONT}`;
    arcadeText(ctx, bay.sub, bay.x + 52 * s, bayY + 22 * s, ARCADE_HUD.muted);
    ctx.font = `700 ${Math.round(14 * s)}px ${ARCADE_FONT}`;
    arcadeText(ctx, bay.count, bay.x + 52 * s, bayY + 36 * s, ARCADE_HUD.cyan);
    ctx.font = `700 ${Math.round(8 * s)}px ${ARCADE_FONT}`;
    arcadeText(ctx, bay.hotkey, bay.x + 8 * s, bayY + 50 * s, bay.selected ? ARCADE_HUD.warn : ARCADE_HUD.muted);
  }

  // Own strip under the weapon bays. The old 9px muted line sat in the footer gap and
  // was hard to read on the iPad the game targets.
  const hintTop = y + h - 20 * s;
  ctx.fillStyle = "rgba(0, 6, 16, 0.78)";
  ctx.fillRect(0, hintTop, view.width, 20 * s);
  ctx.font = `700 ${Math.round(14 * s)}px ${ARCADE_FONT}`;
  const hint = prefersTouch() ? flightControlsHint(true) : FLIGHT_CONTROLS_HUD;
  arcadeText(ctx, hint, 12 * s, hintTop + 3 * s, ARCADE_HUD.white);
}

function drawArcadeWarnings(
  ctx: CanvasRenderingContext2D,
  view: HudLayout,
  hud: HudSnapshot,
  now: number,
  flash: boolean,
): void {
  const blink = !flash || Math.floor(now * 4) % 2 === 0;
  if (!blink) return;
  const s = view.scale;
  const rows: string[] = [];
  if (hud.warnings.missile) rows.push("MISSILE INBOUND");
  if (hud.warnings.critical) rows.push("CRITICAL DAMAGE");
  rows.forEach((text, index) => {
    ctx.font = `700 ${Math.round(16 * s)}px ${ARCADE_FONT}`;
    const width = ctx.measureText(text).width;
    const x = view.centerX - width / 2;
    const y = view.warning.y - index * 26 * s;
    glassPanel(ctx, x - 14 * s, y - 4 * s, width + 28 * s, 24 * s, "rgba(70, 8, 12, 0.9)", ARCADE_HUD.threat, 1);
    arcadeText(ctx, text, x, y, ARCADE_HUD.threat);
  });
}

function glassPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke: string,
  lineWidth: number,
): void {
  fillPanel(ctx, x, y, w, h, fill);
  strokePanel(ctx, x, y, w, h, stroke, lineWidth);
  const tick = Math.max(4, 6 * (h / 48));
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1, lineWidth);
  ctx.beginPath();
  ctx.moveTo(x, y + tick);
  ctx.lineTo(x, y);
  ctx.lineTo(x + tick, y);
  ctx.moveTo(x + w - tick, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + tick);
  ctx.moveTo(x + w, y + h - tick);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - tick, y + h);
  ctx.moveTo(x + tick, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + h - tick);
  ctx.stroke();
}

function fillPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
): void {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function strokePanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  width: number,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.strokeRect(x, y, w, h);
}

function arcadeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
): void {
  ctx.fillStyle = ARCADE_HUD.ink;
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function ink(ctx: CanvasRenderingContext2D, color: string): void {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
}

function outline(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string): void {
  ctx.lineWidth = 3;
  ink(ctx, HUD_COLORS.ink);
  ctx.strokeText(text, x, y);
  ctx.lineWidth = 1;
  ink(ctx, color);
  ctx.fillText(text, x, y);
}

function drawObjective(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const seconds = Math.ceil(hud.timeLeft);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  outline(ctx, hud.objective, view.objective.x, view.objective.y, HUD_COLORS.flight);
  outline(ctx, `TIME ${clock}`, view.objective.x, view.objective.y + 20 * view.scale, HUD_COLORS.flight);
}

function drawCallsign(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const width = ctx.measureText(hud.callsign).width;
  outline(ctx, hud.callsign, view.callsign.x - width, view.callsign.y, HUD_COLORS.friendly);
}

function drawCompass(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const { x, y, w } = view.compass;
  ink(ctx, HUD_COLORS.flight);
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + 16 * view.scale);
  ctx.lineTo(x + w / 2, y + 16 * view.scale);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 6 * view.scale, y + 10 * view.scale);
  ctx.lineTo(x + 6 * view.scale, y + 10 * view.scale);
  ctx.closePath();
  ctx.fill();
  const pixelsPerDegree = w / 70;
  for (let tick = -40; tick <= 40; tick += 10) {
    const heading = wrap(hud.heading + tick);
    const px = x + tick * pixelsPerDegree;
    const major = heading % 30 === 0;
    ctx.fillRect(px, y + (major ? 16 : 18) * view.scale, Math.max(1, view.scale), (major ? 10 : 6) * view.scale);
    if (major) {
      const label = String(Math.round(heading)).padStart(3, "0");
      outline(ctx, label, px - ctx.measureText(label).width / 2, y + 28 * view.scale, HUD_COLORS.flight);
    }
  }
}

function drawSpeed(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const knots = String(Math.round(hud.easKnots));
  box(ctx, view.speed.x, view.speed.y, 110 * view.scale, 78 * view.scale, HUD_COLORS.flight);
  outline(ctx, "SPD", view.speed.x + 8 * view.scale, view.speed.y + 6 * view.scale, HUD_COLORS.flight);
  ctx.font = `${Math.round(28 * view.scale)}px ${FONT}, ui-monospace, monospace`;
  outline(ctx, knots, view.speed.x + 8 * view.scale, view.speed.y + 24 * view.scale, HUD_COLORS.flight);
  ctx.font = `${Math.round(15 * view.scale)}px ${FONT}, ui-monospace, monospace`;
  outline(ctx, "KTS", view.speed.x + 8 * view.scale, view.speed.y + 54 * view.scale, HUD_COLORS.flight);
  outline(ctx, `MACH ${hud.mach.toFixed(2)}`, view.speed.x, view.speed.y + 84 * view.scale, HUD_COLORS.flight);
}

function drawAltitude(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const feet = String(Math.round(hud.altitudeFeet));
  box(ctx, view.altitude.x, view.altitude.y, 130 * view.scale, 78 * view.scale, HUD_COLORS.flight);
  outline(ctx, "ALT", view.altitude.x + 8 * view.scale, view.altitude.y + 6 * view.scale, HUD_COLORS.flight);
  ctx.font = `${Math.round(28 * view.scale)}px ${FONT}, ui-monospace, monospace`;
  outline(ctx, feet, view.altitude.x + 8 * view.scale, view.altitude.y + 24 * view.scale, HUD_COLORS.flight);
  ctx.font = `${Math.round(15 * view.scale)}px ${FONT}, ui-monospace, monospace`;
  outline(ctx, "FT", view.altitude.x + 8 * view.scale, view.altitude.y + 54 * view.scale, HUD_COLORS.flight);
}

function drawLadder(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  ink(ctx, HUD_COLORS.flight);
  for (const line of hud.ladder) {
    const left = place(line.left, view);
    const right = place(line.right, view);
    if (left.behind && right.behind) continue;
    ctx.beginPath();
    if (line.pitch === 0) {
      const dx = right.x - left.x;
      const dy = right.y - left.y;
      const span = Math.hypot(dx, dy) || 1;
      const gap = 42 * view.scale;
      const ux = (dx / span) * gap;
      const uy = (dy / span) * gap;
      const midX = (left.x + right.x) / 2;
      const midY = (left.y + right.y) / 2;
      ctx.moveTo(left.x, left.y);
      ctx.lineTo(midX - ux, midY - uy);
      ctx.moveTo(midX + ux, midY + uy);
      ctx.lineTo(right.x, right.y);
    } else {
      ctx.moveTo(left.x, left.y);
      ctx.lineTo(right.x, right.y);
    }
    ctx.stroke();
    if (line.pitch !== 0) {
      outline(ctx, String(line.pitch), left.x - 28 * view.scale, left.y - 8 * view.scale, HUD_COLORS.flight);
    }
  }
}

function drawReticle(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const at = place(hud.nose, view);
  ink(ctx, HUD_COLORS.flight);
  ring(ctx, at.x, at.y, 16 * view.scale);
  ctx.beginPath();
  ctx.moveTo(at.x, at.y - 28 * view.scale);
  ctx.lineTo(at.x, at.y - 8 * view.scale);
  ctx.moveTo(at.x - 22 * view.scale, at.y);
  ctx.lineTo(at.x - 8 * view.scale, at.y);
  ctx.moveTo(at.x + 8 * view.scale, at.y);
  ctx.lineTo(at.x + 22 * view.scale, at.y);
  ctx.stroke();
}

function drawPath(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const at = place(hud.path, view);
  if (at.behind) return;
  ink(ctx, HUD_COLORS.flight);
  ring(ctx, at.x, at.y, 7 * view.scale);
  ctx.beginPath();
  ctx.moveTo(at.x - 14 * view.scale, at.y);
  ctx.lineTo(at.x - 7 * view.scale, at.y);
  ctx.moveTo(at.x + 7 * view.scale, at.y);
  ctx.lineTo(at.x + 14 * view.scale, at.y);
  ctx.moveTo(at.x, at.y + 7 * view.scale);
  ctx.lineTo(at.x, at.y + 14 * view.scale);
  ctx.stroke();
}

function drawMarkers(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const placed = hud.markers.map((marker) => ({ marker, at: place(marker.ndc, view) }));
  placed.sort((a, b) => a.at.y - b.at.y);
  let lastY = -999;
  for (const row of placed) {
    let y = row.at.y;
    if (Math.abs(y - lastY) < 18 * view.scale) y = lastY + 18 * view.scale;
    lastY = y;
    const color = row.marker.kind === "friendly" ? HUD_COLORS.friendly : row.marker.lock === "locked" ? HUD_COLORS.threat : HUD_COLORS.caution;
    ink(ctx, color);
    const beyond = row.marker.rangeMeters / 1852 > hud.radarRangeNm;
    if (row.at.offscreen || beyond) {
      arrow(ctx, row.at.x, y, row.at.angle, 10 * view.scale);
    } else if (row.marker.kind === "friendly") {
      diamond(ctx, row.at.x, y, 7 * view.scale);
    } else {
      ctx.strokeRect(row.at.x - 12 * view.scale, y - 10 * view.scale, 24 * view.scale, 20 * view.scale);
    }
    if (beyond) continue;
    const range = `${(row.marker.rangeMeters / 1852).toFixed(1)} NM`;
    const lock = row.marker.lock === "none" ? "SEEN" : row.marker.lock.toUpperCase();
    let text = `${row.marker.label} ${range} ${lock}`;
    if (ctx.measureText(text).width > view.width * 0.28) text = `${row.marker.label} ${range}`;
    const width = ctx.measureText(text).width;
    const minX = view.safe;
    const maxX = view.width - view.safe;
    let labelX = row.at.x + 16 * view.scale;
    if (labelX + width > maxX) labelX = maxX - width;
    if (labelX < minX) labelX = minX;
    const overWeapons = labelX + width > view.weapons.x && y > view.weapons.y - 8 * view.scale;
    const overRadar = labelX < view.radar.x + view.radar.size && y > view.radar.y - 8 * view.scale;
    if (overWeapons) y = view.weapons.y - 18 * view.scale;
    if (overRadar) y = view.radar.y - 18 * view.scale;
    outline(ctx, text, labelX, y - 8 * view.scale, color);
  }
}

function drawRadar(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const { x, y, size } = view.radar;
  const cx = x + size / 2;
  const cy = y + size / 2;
  const radius = size / 2 - 8 * view.scale;
  ink(ctx, HUD_COLORS.flight);
  ctx.strokeRect(x, y, size, size);
  for (const ring of [0.33, 0.66, 1]) {
    ringPath(ctx, cx, cy, radius * ring);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, y + 6 * view.scale);
  ctx.lineTo(cx, y + size - 6 * view.scale);
  ctx.moveTo(x + 6 * view.scale, cy);
  ctx.lineTo(x + size - 6 * view.scale, cy);
  ctx.stroke();
  ink(ctx, HUD_COLORS.flight);
  ctx.beginPath();
  ctx.moveTo(cx, cy - 7 * view.scale);
  ctx.lineTo(cx - 5 * view.scale, cy + 6 * view.scale);
  ctx.lineTo(cx + 5 * view.scale, cy + 6 * view.scale);
  ctx.closePath();
  ctx.fill();
  for (const contact of hud.contacts) {
    const px = cx + contact.x * radius;
    const py = cy + contact.y * radius;
    if (contact.kind === "friendly") {
      ink(ctx, HUD_COLORS.friendly);
      ctx.beginPath();
      ctx.moveTo(px, py - 5 * view.scale);
      ctx.lineTo(px - 4 * view.scale, py + 4 * view.scale);
      ctx.lineTo(px + 4 * view.scale, py + 4 * view.scale);
      ctx.closePath();
      ctx.fill();
    } else if (contact.id === "point") {
      ink(ctx, HUD_COLORS.caution);
      ctx.strokeRect(px - 3 * view.scale, py - 3 * view.scale, 6 * view.scale, 6 * view.scale);
    } else {
      ink(ctx, HUD_COLORS.threat);
      diamond(ctx, px, py, 4 * view.scale);
    }
  }
  outline(ctx, `${hud.radarRangeNm.toFixed(0)} NM`, x, y + size + 4 * view.scale, HUD_COLORS.flight);
}

function drawWeapons(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const rows = [
    { key: "MSL", value: pad(hud.missiles, 2), selected: hud.weapon === "missile", warn: hud.missiles === 0 },
    { key: "GUN", value: pad(hud.gunRounds, 3), selected: hud.weapon === "gun", warn: hud.gunRounds < 40 },
    { key: "FLR", value: pad(hud.flares, 2), selected: false, warn: hud.flares === 0 },
    { key: "DMG", value: `${pad(Math.round(hud.damage), 2)}%`, selected: false, warn: hud.damage >= 75 },
  ];
  rows.forEach((row, index) => {
    const y = view.weapons.y + index * 28 * view.scale;
    const color = row.warn ? HUD_COLORS.threat : row.selected ? HUD_COLORS.flight : HUD_COLORS.dim;
    outline(ctx, row.key, view.weapons.x, y, color);
    const valueWidth = ctx.measureText(row.value).width;
    outline(ctx, row.value, view.weapons.x + view.weapons.w - valueWidth, y, color);
  });
}

function drawThrottle(ctx: CanvasRenderingContext2D, view: HudLayout, hud: HudSnapshot): void {
  const fraction = Math.min(1, Math.max(0, (hud.throttle + 1) / 2));
  const label = hud.afterburner ? "THR AB" : `THR ${String(Math.round(fraction * 100)).padStart(3, "0")}%`;
  const color = hud.afterburner ? HUD_COLORS.caution : HUD_COLORS.flight;
  const width = ctx.measureText(label).width;
  outline(ctx, label, view.throttle.x - view.throttle.w / 2 - width - 8 * view.scale, view.throttle.y - 8 * view.scale, color);
  ink(ctx, HUD_COLORS.dim);
  ctx.strokeRect(view.throttle.x - view.throttle.w / 2, view.throttle.y, view.throttle.w, 8 * view.scale);
  ink(ctx, color);
  ctx.fillRect(view.throttle.x - view.throttle.w / 2, view.throttle.y, view.throttle.w * fraction, 8 * view.scale);
}

function drawWarnings(
  ctx: CanvasRenderingContext2D,
  view: HudLayout,
  hud: HudSnapshot,
  now: number,
  flash: boolean,
): void {
  const blink = !flash || Math.floor(now * 4) % 2 === 0;
  if (!blink) return;
  const rows: { text: string; color: string }[] = [];
  if (hud.warnings.missile) rows.push({ text: "MISSILE", color: HUD_COLORS.threat });
  if (hud.warnings.stall) rows.push({ text: "STALL", color: HUD_COLORS.caution });
  if (hud.warnings.lowAltitude) rows.push({ text: "LOW ALT", color: HUD_COLORS.caution });
  if (hud.warnings.critical) rows.push({ text: "DAMAGE", color: HUD_COLORS.threat });
  rows.forEach((row, index) => {
    const width = ctx.measureText(row.text).width;
    const y = view.warning.y - index * 20 * view.scale;
    ink(ctx, row.color);
    ctx.beginPath();
    ctx.moveTo(view.warning.x - width / 2 - 16 * view.scale, y + 8 * view.scale);
    ctx.lineTo(view.warning.x - width / 2 - 8 * view.scale, y);
    ctx.lineTo(view.warning.x - width / 2 - 8 * view.scale, y + 16 * view.scale);
    ctx.closePath();
    ctx.fill();
    outline(ctx, row.text, view.warning.x - width / 2, y, row.color);
  });
}


function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ink(ctx, color);
  ctx.strokeRect(x, y, w, h);
}

function ring(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function ringPath(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - radius, y);
  ctx.closePath();
  ctx.stroke();
}

function arrow(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(-size, size * 0.7);
  ctx.lineTo(-size, -size * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function place(point: NdcPoint, view: HudLayout): Placed {
  const behind = point.z > 1;
  let x = (point.x * 0.5 + 0.5) * view.width;
  let y = (-point.y * 0.5 + 0.5) * view.height;
  if (behind) {
    x = view.width - x;
    y = view.height - y;
  }
  const minX = view.safe;
  const maxX = view.width - view.safe;
  const minY = view.safe;
  const maxY = view.height - view.safe;
  const offscreen = behind || x < minX || x > maxX || y < minY || y > maxY;
  const dx = x - view.centerX;
  const dy = y - view.centerY;
  if (offscreen) {
    const sx = dx === 0 ? Infinity : (dx > 0 ? maxX - view.centerX : minX - view.centerX) / dx;
    const sy = dy === 0 ? Infinity : (dy > 0 ? maxY - view.centerY : minY - view.centerY) / dy;
    const step = Math.min(Math.abs(sx), Math.abs(sy));
    x = view.centerX + dx * step;
    y = view.centerY + dy * step;
  }
  return { x, y, offscreen, behind, angle: Math.atan2(dy, dx) };
}

function wrap(degrees: number): number {
  const turns = Math.round(degrees) % 360;
  return turns < 0 ? turns + 360 : turns;
}

function pad(value: number, digits: number): string {
  return String(Math.max(0, Math.round(value))).padStart(digits, "0");
}
