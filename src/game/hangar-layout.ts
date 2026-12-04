import type { Airframe, Zone } from "../rules/types.ts";
import type { Board } from "../rules/troubleshoot.ts";
import { choiceSlots } from "./cabinet-layout.ts";
import { gearKind, gearName } from "./choice-copy.ts";
import { crewLabel } from "./learning-copy.ts";

const LENGTH_METRES: Record<Airframe["id"], number> = {
  f16c: 15.06, f16d: 15.06, f15c: 19.43, f15d: 19.43, f15e: 19.43, f15ex: 19.43,
  f22a: 18.9, f35a: 15.67, a10c: 16.26, c130h: 29.79, c130j: 29.79, c17a: 53.04,
  c5m: 75.31, awacs: 46.61, uh60: 19.76, kc135r: 41.53, kc135t: 41.53, kc46a: 50.5,
  b52h: 48.5, b1b: 44.5, b2a: 21.03,
};

export type SpriteBounds = { left: number; right: number; top: number; bottom: number };

export function aircraftLayout(airframeId: string, bounds: SpriteBounds) {
  const metres = LENGTH_METRES[airframeId];
  if (!metres) throw new Error(`Missing aircraft length for ${airframeId}`);
  const width = bounds.right - bounds.left + 1;
  const height = bounds.bottom - bounds.top + 1;
  if (width <= 0 || height <= 0) throw new Error("Invalid aircraft artwork bounds");
  const scale = Math.min(398 / width, 132 / height);
  const visibleWidth = width * scale;
  return {
    scale,
    x: 240 - (bounds.left + width / 2) * scale,
    y: 181 - (bounds.bottom + 1) * scale,
    visibleWidth,
    crewHeight: visibleWidth * 1.8 / metres,
  };
}

export function isZone(value: string): value is Zone {
  return ["nose", "cockpit", "engine", "wing", "gear", "tail", "bay", "fuselage", "station"].includes(value);
}

export function trayButtons(board: Board, equipment: boolean) {
  return choiceSlots(board.choices.length).map((slot, index) => {
    const choice = board.choices[index]!;
    const label = board.mode === "question" ? choice.title
      : equipment ? gearName(choice.detail).replace(/^(A|AN)\s+/, "")
      : crewLabel(choice.code);
    const kind = equipment ? gearKind(choice.detail) : undefined;
    return {
      ...slot, y: 218, height: 32,
      label: `${index + 1} ${label}`,
      icon: board.mode === "question" ? undefined
        : kind === "stand" ? "gear-b4" : kind === "cart" ? "gear-b2" : kind === "power" ? "gear-crane" : "crew-idle",
    };
  });
}

export type BayHitbox = { x: number; y: number; w: number; h: number };

/** Mirror tray/bay labels onto Mackey debrief HUD action hitboxes. */
export function mackeyBayControls(
  labels: readonly string[],
  actions: Array<() => void>,
  boxes: readonly BayHitbox[],
): Array<{ label: string; x: number; y: number; width: number; height: number; ghost: boolean; action: () => void }> {
  return labels.slice(0, boxes.length).map((label, index) => {
    const box = boxes[index]!;
    return {
      label: `${index + 1} ${label}`,
      x: box.x,
      y: box.y,
      width: box.w,
      height: box.h,
      ghost: true,
      action: actions[index] ?? (() => undefined),
    };
  });
}
