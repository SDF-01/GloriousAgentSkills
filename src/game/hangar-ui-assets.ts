/** Modular Mackey hangar HUD sprites (synced from Game Assets/visuals/hangar-ui). */

export const HANGAR_UI = {
  panelGlass: "hangar-ui-panel-glass",
  panelFault: "hangar-ui-panel-fault",
  headerBar: "hangar-ui-header-bar",
  speechPlate: "hangar-ui-speech-plate",
  statusChip: "hangar-ui-status-chip",
  portrait: "hangar-ui-portrait",
  iconInspect: "hangar-ui-icon-inspect",
  iconTroubleshoot: "hangar-ui-icon-troubleshoot",
  iconPrepare: "hangar-ui-icon-prepare",
} as const;

const FILES: Record<keyof typeof HANGAR_UI, string> = {
  panelGlass: "ui-panel-glass.png",
  panelFault: "ui-panel-fault.png",
  headerBar: "ui-header-bar.png",
  speechPlate: "ui-speech-plate.png",
  statusChip: "ui-status-chip.png",
  portrait: "hud-expediter-portrait.png",
  iconInspect: "ui-icon-inspect.png",
  iconTroubleshoot: "ui-icon-troubleshoot.png",
  iconPrepare: "ui-icon-prepare.png",
};

export function preloadHangarUiArt(_scene: {
  textures: { exists: (key: string) => boolean };
  load: { image: (key: string, url: string) => void };
}): void {
  // The Mackey hangar and result screens paint these panels in Graphics (and bake
  // them). The full-bleed PNG plates were uploaded and never drawn.
  void _scene;
  void FILES;
  void HANGAR_UI;
}
