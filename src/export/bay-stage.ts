/** Paper2D bay stage director contract for Aura. No Phaser runtime. */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EQUIPMENT } from "../content/equipment.ts";
import { hangarBackdropKey, type HangarKind } from "../content/hangar-env.ts";
import { FINDING_MARKER_KEYS } from "../game/finding-markers.ts";
import type { TaskAction, Worksite } from "../game/task-presentation.ts";
import { ACTION_SHEETS } from "../game/task-presentation.ts";
import type { Zone } from "../rules/types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = join(ROOT, "docs/aura-handoff");

const ZONES: readonly Zone[] = [
  "nose",
  "cockpit",
  "engine",
  "wing",
  "gear",
  "tail",
  "bay",
  "fuselage",
  "station",
];

const LAYER_ORDER = [
  "env_sky_apron",
  "env_hangar_shell",
  "env_far_gse",
  "ac_fuselage",
  "ac_parts",
  "eq_active",
  "char_crew",
  "ui_marker",
  "ui_cabinet",
] as const;

export type StageCue = {
  id: string;
  when: string;
  layers: readonly string[];
  crewState?: string;
  gseState?: string;
  markerState?: keyof typeof FINDING_MARKER_KEYS;
  panel?: string;
  notes: string;
};

export type TimelineBudget = {
  phase: string;
  msMin: number;
  msMax: number;
  reducedMotion: string;
};

export function bayStagePayload() {
  const actionFlipbooks: Record<TaskAction, string> = {
    log: "tablet",
    dispatch: "tablet",
    release: "tablet",
    deliver: "tool",
    access: "inspect",
    inspect: "inspect",
    repair: "inspect",
    troubleshoot: "tablet",
    test: "tablet",
    account: "tablet",
    ops: "tablet",
    clear: "celebrate",
  };

  const siteMarks: Record<Worksite, string> = {
    aircraft: "hotspot_zone",
    desk: "mark_desk",
    workshop: "mark_workshop",
    stores: "mark_stores",
  };

  const cues: StageCue[] = [
    {
      id: "bay.reset",
      when: "job_start",
      layers: ["ac_fuselage", "ui_marker"],
      crewState: "idle",
      gseState: "offscreen",
      markerState: "unchecked",
      notes: "All panels closed. Far GSE dim.",
    },
    {
      id: "marker.found",
      when: "zoneKnown",
      layers: ["ui_marker", "ac_parts"],
      markerState: "found",
      panel: "optional_zone_crack",
      notes: "Soft focus on zone hotspot.",
    },
    {
      id: "bay.interrupt",
      when: "wrong_call",
      layers: ["char_crew", "eq_active"],
      crewState: "idle",
      notes: "Cancel in-flight arrive/work. Do not replay long anims. Tray explains.",
    },
    {
      id: "crew.desk",
      when: "node_complete:log|dispatch|release|ops",
      layers: ["char_crew"],
      crewState: "tablet",
      notes: "Play at mark_desk.",
    },
    {
      id: "gse.sequence",
      when: "node_complete:equipment",
      layers: ["eq_active", "char_crew"],
      gseState: "arrive",
      crewState: "tool",
      markerState: "working",
      notes: "Then gse work loop. checklistKey from equipment catalog.",
    },
    {
      id: "crew.aircraft",
      when: "node_complete:task",
      layers: ["char_crew", "ac_parts", "ui_marker"],
      crewState: "inspect_or_tablet",
      markerState: "working",
      panel: "panel_{zone}_open",
      notes: "Walk to hotspot then action from task family.",
    },
    {
      id: "crew.lane_b",
      when: "parallel_ready",
      layers: ["char_crew"],
      crewState: "idle",
      notes: "Second actor at second zone. Rules unchanged.",
    },
    {
      id: "crew.celebrate",
      when: "node_complete:clear",
      layers: ["char_crew"],
      crewState: "celebrate",
      notes: "Short loop; allow skip.",
    },
    {
      id: "marker.verified",
      when: "job_cleared",
      layers: ["ui_marker", "ac_parts"],
      markerState: "verified",
      notes: "Hold bay frame into AAR.",
    },
    {
      id: "bay.teardown",
      when: "menu_exit",
      layers: LAYER_ORDER,
      notes: "Cancel tweens. No score submit.",
    },
  ];

  const timeline: TimelineBudget[] = [
    { phase: "crew_walk", msMin: 400, msMax: 600, reducedMotion: "snap" },
    { phase: "action_loop", msMin: 800, msMax: 1000, reducedMotion: "still" },
    { phase: "gse_arrive", msMin: 500, msMax: 700, reducedMotion: "pop" },
    { phase: "panel_open", msMin: 300, msMax: 500, reducedMotion: "instant_open" },
    { phase: "interrupt_settle", msMin: 0, msMax: 150, reducedMotion: "immediate_idle" },
  ];

  const hangarKinds: HangarKind[] = ["fighter", "heavy", "heli"];

  return {
    version: "1.0.0",
    product: "AIRPOWER Maintainer Sim",
    trainingBoundary: "Fictional writeups. Not a TO. Open panels are state feedback only. Never clickable repair steps.",
    animationModel: "paper2d_flipbook_layers",
    layerOrder: [...LAYER_ORDER],
    hangarBackdrops: Object.fromEntries(hangarKinds.map((kind) => [kind, hangarBackdropKey(kind)])),
    zones: ZONES,
    aircraftParts: [
      "canopy",
      ...ZONES.map((zone) => `panel_${zone}`),
      "gear_door",
    ],
    partStates: ["closed", "opening", "open", "closing"],
    crewStates: ["idle", "walk", "inspect", "tablet", "tool", "celebrate", "depart"],
    gseStates: ["offscreen", "arrive", "idle_connected", "work", "depart"],
    findingMarkers: FINDING_MARKER_KEYS,
    actionFlipbooks,
    phaserSheetBridge: ACTION_SHEETS,
    siteMarks,
    equipmentChecklistKeys: EQUIPMENT.map((item) => item.checklistKey),
    timelineMs: timeline,
    cues,
    falseAffordance: {
      panelsClickable: false,
      gseTeachesProcedure: false,
      captionsMayIncludeBannedTerms: false,
    },
    progressiveComplexity: {
      practice: ["ac_fuselage", "char_crew", "ui_marker", "ui_cabinet"],
      scoredSupport: ["eq_active", "env_far_gse"],
      redXParallel: ["crew_lane_b", "ac_parts"],
    },
  };
}

export function writeBayStageContract(outDir: string = OUT): string {
  mkdirSync(outDir, { recursive: true });
  const path = join(outDir, "bay-stage-contract.json");
  writeFileSync(path, `${JSON.stringify(bayStagePayload(), null, 2)}\n`, "utf8");
  return path;
}
