import Phaser from "phaser";
import { AirframeScene } from "./scenes/AirframeScene.ts";
import { AttractScene } from "./scenes/AttractScene.ts";
import { BootScene } from "./scenes/BootScene.ts";
import { BaseScene } from "./scenes/BaseScene.ts";
import { DebriefScene } from "./scenes/DebriefScene.ts";
import { FlightResultScene } from "./scenes/FlightResultScene.ts";
import { FlightScene } from "./scenes/FlightScene.ts";
import { HighScoreScene } from "./scenes/HighScoreScene.ts";
import { MinigamePrototypeScene } from "./scenes/MinigamePrototypeScene.ts";
import { HudPreviewScene } from "./scenes/HudPreviewScene.ts";
import { LaunchScene } from "./scenes/LaunchScene.ts";
import { MissionConnectScene } from "./scenes/MissionConnectScene.ts";
import { RefuelScene } from "./scenes/RefuelScene.ts";
import { SortieScene } from "./scenes/SortieScene.ts";
import { TaskBoardScene } from "./scenes/TaskBoardScene.ts";
import { WelcomeScene } from "./scenes/WelcomeScene.ts";
import { SCREEN } from "./screen-layout.ts";

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "game",
  width: SCREEN.width,
  height: SCREEN.height,
  backgroundColor: "#12141c",
  transparent: true,
  pixelArt: true,
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: SCREEN.width,
    height: SCREEN.height,
  },
  render: {
    pixelArt: true,
    antialias: false,
    roundPixels: true,
  },
  scene: [BootScene, AttractScene, WelcomeScene, BaseScene, AirframeScene, SortieScene, DebriefScene, RefuelScene, LaunchScene, MissionConnectScene, FlightScene, FlightResultScene, HighScoreScene, HudPreviewScene, TaskBoardScene, MinigamePrototypeScene],
};
