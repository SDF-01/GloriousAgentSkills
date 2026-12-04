import Phaser from "phaser";

/**
 * Scenes the title path does not need. Vite emits each as its own chunk because nothing
 * on the boot path imports them statically. SceneManager.start (and the plugin, which
 * queues that same method) loads the chunk on the first transition, then starts it.
 * Scenes already in the game config stay synchronous.
 */
const loaders: Record<string, () => Promise<new () => Phaser.Scene>> = {
  sortie: () => import("./scenes/SortieScene.ts").then((mod) => mod.SortieScene),
  debrief: () => import("./scenes/DebriefScene.ts").then((mod) => mod.DebriefScene),
  flight: () => import("./scenes/FlightScene.ts").then((mod) => mod.FlightScene),
  "flight-result": () => import("./scenes/FlightResultScene.ts").then((mod) => mod.FlightResultScene),
  "high-score": () => import("./scenes/HighScoreScene.ts").then((mod) => mod.HighScoreScene),
  "mission-connect": () => import("./scenes/MissionConnectScene.ts").then((mod) => mod.MissionConnectScene),
  "hud-preview": () => import("./scenes/HudPreviewScene.ts").then((mod) => mod.HudPreviewScene),
  "task-board": () => import("./scenes/TaskBoardScene.ts").then((mod) => mod.TaskBoardScene),
};

const pending = new Map<string, Promise<void>>();

function ensure(manager: Phaser.Scenes.SceneManager, key: string): Promise<void> {
  if (manager.getScene(key) || !loaders[key]) return Promise.resolve();
  let job = pending.get(key);
  if (!job) {
    const load = loaders[key];
    job = load().then((SceneClass) => {
      if (!manager.getScene(key)) manager.add(key, SceneClass, false);
    });
    pending.set(key, job);
  }
  return job;
}

/** Resolve once the scene class is registered. Already-added scenes resolve immediately. */
export function prepareScene(manager: Phaser.Scenes.SceneManager, key: string): Promise<void> {
  return ensure(manager, key);
}

let installed = false;

/** Patch scene start once. Eager scenes (already added) are unchanged. */
export function installLazyScenes(): void {
  if (installed) return;
  installed = true;
  const proto = Phaser.Scenes.SceneManager.prototype;
  const start = proto.start;
  proto.start = function (this: Phaser.Scenes.SceneManager, key: string, data?: object) {
    if (typeof key !== "string" || this.getScene(key) || !loaders[key]) {
      return start.call(this, key, data);
    }
    const manager = this;
    void ensure(manager, key).then(() => {
      start.call(manager, key, data);
    });
    return manager;
  };
}
