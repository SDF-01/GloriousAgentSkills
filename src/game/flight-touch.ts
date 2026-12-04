/**
 * On-screen flight controls for touch screens. The flight scene only read the keyboard,
 * so on the iPad the game targets the opening teaser crashed in about two seconds with
 * no way to steer. Each button holds the same named input the keyboard does (see
 * FlightScene.pitchTarget / bankTarget / stick), under its own code so a keyboard
 * keyup never releases a finger that is still down. Phaser-free for tests.
 *
 * Coordinates are in the 480x270 playfield. One playfield pixel is about 2.13 CSS px on a
 * 1024x768 iPad, so a 21px-tall button is about 45 CSS px, above the 44px touch minimum.
 */
export type FlightTouchButton = {
  id: "left" | "up" | "down" | "right" | "flare" | "missile" | "gun";
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Name FlightScene checks with holding(); flare is a one-shot pulse instead. */
  key: string | null;
};

/** Pads sit ~10px above the arcade footer AIM bays so GUN/MISSILE do not overlap weapon chrome. */
export const FLIGHT_TOUCH_BUTTONS: readonly FlightTouchButton[] = [
  { id: "left", label: "LEFT", x: 6, y: 204, width: 40, height: 21, key: "ArrowLeft" },
  { id: "up", label: "UP", x: 48, y: 182, width: 40, height: 21, key: "ArrowUp" },
  { id: "down", label: "DOWN", x: 48, y: 226, width: 40, height: 21, key: "ArrowDown" },
  { id: "right", label: "RIGHT", x: 90, y: 204, width: 40, height: 21, key: "ArrowRight" },
  { id: "flare", label: "FLARE", x: 392, y: 182, width: 80, height: 21, key: null },
  { id: "missile", label: "MISSILE", x: 392, y: 204, width: 80, height: 21, key: "ShiftLeft" },
  { id: "gun", label: "GUN", x: 392, y: 226, width: 80, height: 21, key: " " },
];

/** Code under which a touch button's hold is tracked in HeldKeys. */
export function touchCode(button: Pick<FlightTouchButton, "id">): string {
  return `Touch:${button.id}`;
}

/**
 * Shown during the opening teaser only; ends it the same way a crash or timeout does.
 * Upper left, under the objectives panel and above the speed tape. Top centre sat on the
 * lock reticle and the POINT label (targets approach up the middle). The right edge is
 * the radar, so it does not go there either.
 */
export const SKIP_FLIGHT_BUTTON = { label: "SKIP FLIGHT", x: 6, y: 36, width: 78, height: 21 } as const;

export const KEYBOARD_FLIGHT_HINT = "WASD MOVE   SPACE GUN   L-SHIFT MISSILE   F FLARE   Q/E THROTTLE";
export const TOUCH_FLIGHT_HINT = "HOLD ARROWS TO STEER   HOLD GUN OR MISSILE TO FIRE   TAP FLARE";

/** True on a phone or tablet, where the main pointer is a finger (iPad Safari included). */
export function prefersTouch(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/** Flight control hint for this device: the keyboard keys mean nothing on an iPad. */
export function flightControlsHint(touch = prefersTouch()): string {
  return touch ? TOUCH_FLIGHT_HINT : KEYBOARD_FLIGHT_HINT;
}
