import type Phaser from "phaser";

const UNTIL = "input-block-until";

export function blockInput(scene: Phaser.Scene): void {
  scene.game.registry.set(UNTIL, scene.game.loop.time + 280);
}

export function inputBlocked(scene: Phaser.Scene): boolean {
  const until = scene.game.registry.get(UNTIL);
  return typeof until === "number" && scene.game.loop.time < until;
}
