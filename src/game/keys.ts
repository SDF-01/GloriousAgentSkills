import type Phaser from "phaser";

export type Direction = "up" | "down" | "left" | "right";

export function directionOf(event: KeyboardEvent): Direction | null {
  switch (event.key) {
    case "ArrowUp":
    case "w":
    case "W":
      return "up";
    case "ArrowDown":
    case "s":
    case "S":
      return "down";
    case "ArrowLeft":
    case "a":
    case "A":
      return "left";
    case "ArrowRight":
    case "d":
    case "D":
      return "right";
    default:
      return null;
  }
}

export function isConfirm(event: KeyboardEvent): boolean {
  return event.key === "Enter" || event.key === " " || event.code === "NumpadEnter";
}

export function isBack(event: KeyboardEvent): boolean {
  return event.key === "Escape";
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

export function bindKeys(scene: Phaser.Scene, handler: (event: KeyboardEvent) => void): void {
  const onKey = (event: KeyboardEvent) => {
    if (isTypingTarget(event.target)) return;
    // A paused scene (the hangar under the task board) must not swallow keys meant for
    // the scene on top: every handler stops propagation, and the older one runs first.
    if (!scene.scene.isActive()) return;
    if (directionOf(event) || isConfirm(event) || isBack(event) || event.key === "Tab") event.preventDefault();
    event.stopImmediatePropagation();
    handler(event);
  };
  window.addEventListener("keydown", onKey);
  scene.events.once("shutdown", () => window.removeEventListener("keydown", onKey));
}
