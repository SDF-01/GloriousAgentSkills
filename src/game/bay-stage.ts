import type Phaser from "phaser";
import { hangarKindFor, type HangarKind } from "../content/hangar-env.ts";
import type { Airframe } from "../rules/types.ts";
import {
  EQUIPMENT,
  KADENA_EQ_FILES,
} from "../content/equipment.ts";
import type { SpriteBounds } from "./hangar-layout.ts";
import { F15EX_RIG, F15EX_RIG_KEY, F15EX_RIG_URL } from "./rig/f15ex-rig.ts";
import { F22A_RIG, F22A_RIG_KEY, F22A_RIG_URL, F22A_SIDE_KEY } from "./rig/f22a-rig.ts";
import { isEnabledRig, rigLayout, type RigLayout } from "./rig/rig.ts";
import type { AircraftRig } from "./rig/types.ts";

/** Layered hangar compositor (Master Asset Map Z-order). Training fiction only. */

export const BAY_LAYER_ORDER = [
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

export type BayPackId = "f22a" | "f15ex" | "c17a" | "awacs" | "kc135r" | "c130j" | "uh60";

export type BayResolve = {
  airframeId: string;
  hangarKind: HangarKind;
  packId: BayPackId | null;
  fuselageKey: string;
  shellKey: string | null;
  skyKey: string | null;
  usesBayHero: boolean;
};

const PICKER_PACKS: readonly BayPackId[] = [
  "f22a",
  "f15ex",
  "c17a",
  "awacs",
  "kc135r",
  "c130j",
  "uh60",
];

export function bayFuselageKey(airframeId: string): string {
  return `bay-fuselage-${airframeId}`;
}

export function bayShellKey(kind: HangarKind): string {
  return `bay-shell-${kind}`;
}

export function baySkyKey(): string {
  return "bay-sky-apron";
}

export function eqTextureKey(artKey: string): string {
  return `airpower-eq-${artKey}`;
}

export function resolveBayPack(airframe: Airframe): BayResolve {
  const hangarKind = hangarKindFor(airframe.category);
  const packId = (PICKER_PACKS as readonly string[]).includes(airframe.id)
    ? (airframe.id as BayPackId)
    : null;
  return {
    airframeId: airframe.id,
    hangarKind,
    packId,
    fuselageKey: bayFuselageKey(airframe.id),
    shellKey: bayShellKey(hangarKind),
    skyKey: baySkyKey(),
    usesBayHero: false,
  };
}

export const F15EX_SIDE_ZZ_KEY = "f15ex-side-zz";
/** Right-facing Kadena side (picker / launch). Hangar uses ZZ left-facing instead. */
export const F15EX_HANGAR_SIDE_KEY = "f15ex-hangar-side";

/** Prefer left-facing ZZ hangar hero. Never use right-facing Kadena livery in the hangar. */
export function resolveFuselageTexture(
  scene: Phaser.Scene,
  airframeId: string,
): { key: string; usesBayHero: boolean } {
  // ZZ / bay fuselage face left with readable markings. Do not flipX.
  if (airframeId === "f15ex" && scene.textures.exists(F15EX_SIDE_ZZ_KEY)) {
    return { key: F15EX_SIDE_ZZ_KEY, usesBayHero: true };
  }
  // Side-view hangar plate. The plan-view bay/f22a/ac_fuselage.png is not this jet.
  if (airframeId === "f22a" && scene.textures.exists(F22A_SIDE_KEY)) {
    return { key: F22A_SIDE_KEY, usesBayHero: true };
  }
  const bayKey = bayFuselageKey(airframeId);
  if (scene.textures.exists(bayKey)) return { key: bayKey, usesBayHero: true };
  // Catalog `f15ex` is also the left-facing ZZ plate (see BootScene).
  if (airframeId === "f15ex" && scene.textures.exists("f15ex")) {
    return { key: "f15ex", usesBayHero: true };
  }
  return { key: airframeId, usesBayHero: false };
}

export function kadenaModuleKey(file: string): string {
  return `kadena-mod-${file}`;
}

/** Hangar placement from the rig when this airframe has one. Null for unrigged jets. */
const RIGS: Record<string, AircraftRig> = {
  f15ex: F15EX_RIG,
  f22a: F22A_RIG,
};

export function bayRigPlacement(airframeId: string): { rig: AircraftRig; layout: RigLayout } | null {
  const rig = RIGS[airframeId];
  if (rig && isEnabledRig(rig)) return { rig, layout: rigLayout(rig) };
  return null;
}

export function bayAircraftLayout(airframeId: string, bounds: SpriteBounds, usesBayHero: boolean) {
  const metres =
    airframeId === "f22a" ? 18.9
    : airframeId === "f15ex" ? 19.43
    : airframeId === "c17a" ? 53.04
    : airframeId === "c130j" ? 29.79
    : airframeId === "kc135r" ? 41.53
    : airframeId === "awacs" ? 46.61
    : airframeId === "uh60" ? 19.76
    : 18.9;
  const width = bounds.right - bounds.left + 1;
  const height = bounds.bottom - bounds.top + 1;
  if (width <= 0 || height <= 0) throw new Error("Invalid aircraft artwork bounds");
  // Mid-band above footer (~188): jet ~310px wide, gear clear of debrief chrome.
  const hero = usesBayHero || (PICKER_PACKS as readonly string[]).includes(airframeId);
  const kadenaHero = hero && airframeId === "f15ex";
  const maxW = kadenaHero ? 312 : hero ? 400 : 398;
  const maxH = kadenaHero ? 98 : hero ? 140 : 132;
  const floorY = kadenaHero ? 184 : hero ? 192 : 181;
  const scale = Math.min(maxW / width, maxH / height);
  const visibleWidth = width * scale;
  // Physical 1.8m crew vs length, bumped so the maintainer reads next to the ZZ side.
  const physicalCrew = visibleWidth * 1.8 / metres;
  const crewHeight = kadenaHero
    ? Math.max(34, Math.min(40, physicalCrew * 1.4))
    : physicalCrew;
  return {
    scale,
    x: 240 - (bounds.left + width / 2) * scale,
    y: floorY - (bounds.bottom + 1) * scale,
    visibleWidth,
    crewHeight,
    floorY,
  };
}

/** Airframes with a seeded bay fuselage on disk today. */
const SEEDED_FUSELAGE = new Set(["f22a", "f15ex"]);

/** Optional env layers: only request when present to avoid HTML fallback textures. */
const SEEDED_ENV = {
  sky: false,
  // The fighter "shell" file is byte-identical to kadena_hangar_day and is not drawn
  // when that plate is present. Leave it in Game Assets; do not upload a second copy.
  fighter: false,
  heavy: false,
  heli: false,
} as const;

export const KADENA_HANGAR_KEY = "kadena-hangar-day";

export function preloadBayAssets(scene: Phaser.Scene, airframeId: string): void {
  const base = `${import.meta.env.BASE_URL}airpower`;
  // F-15EX and F-22A hangars use side plates, not the plan-view fuselage files.
  if (SEEDED_FUSELAGE.has(airframeId) && airframeId !== "f15ex" && airframeId !== "f22a") {
    const fuselage = bayFuselageKey(airframeId);
    if (!scene.textures.exists(fuselage)) {
      scene.load.image(fuselage, `${base}/bay/${airframeId}/ac_fuselage.png`);
    }
  }
  if (airframeId === "f15ex") {
    if (!scene.textures.exists(F15EX_SIDE_ZZ_KEY)) {
      scene.load.image(F15EX_SIDE_ZZ_KEY, `${base}/f15ex/side/f15ex_side_zz.webp`);
    }
    // One GPU texture for the ZZ plate. "f15ex" aliases it after the load (see shareZzCatalog).
    if (!scene.cache.json.exists(F15EX_RIG_KEY)) {
      scene.load.json(F15EX_RIG_KEY, `${base}/${F15EX_RIG_URL.replace(/^airpower\//, "")}`);
    }
  }
  if (airframeId === "f22a") {
    if (!scene.textures.exists(F22A_SIDE_KEY)) {
      scene.load.image(F22A_SIDE_KEY, `${base}/f22a/side/f22a_side.webp`);
    }
    if (!scene.cache.json.exists(F22A_RIG_KEY)) {
      scene.load.json(F22A_RIG_KEY, `${base}/${F22A_RIG_URL.replace(/^airpower\//, "")}`);
    }
  }
  if (!scene.textures.exists(KADENA_HANGAR_KEY)) {
    scene.load.image(KADENA_HANGAR_KEY, `${base}/hangar/kadena/kadena_hangar_day.webp`);
  }
  if (SEEDED_ENV.sky) {
    const sky = baySkyKey();
    if (!scene.textures.exists(sky)) scene.load.image(sky, `${base}/bay/_shared/env_sky_apron.png`);
  }
  for (const kind of ["fighter", "heavy", "heli"] as const) {
    if (!SEEDED_ENV[kind]) continue;
    const key = bayShellKey(kind);
    if (!scene.textures.exists(key)) {
      scene.load.image(key, `${base}/bay/_shared/env_hangar_shell_${kind}.png`);
    }
  }
  const artKeys = new Set<string>();
  for (const item of EQUIPMENT) {
    if (item.artKey.startsWith("eq_")) artKeys.add(item.artKey);
  }
  const rigged = RIGS[airframeId];
  if (rigged?.enabled) {
    for (const prop of rigged.props ?? []) artKeys.add(prop.art);
    for (const gear of Object.values(rigged.access ?? {})) artKeys.add(gear.art);
  }
  for (const artKey of artKeys) {
    const key = eqTextureKey(artKey);
    if (scene.textures.exists(key)) continue;
    const folder = KADENA_EQ_FILES.has(artKey) ? "hangar/kadena" : "eq";
    scene.load.image(key, `${base}/${folder}/${artKey}.png`);
  }
}

/** Loaders that already have the handler; a scene's loader lives across restarts. */
const watchedLoaders = new WeakSet<object>();

/** Point the catalog key at the ZZ texture so a second 2172px upload is not required. */
export function shareZzCatalog(scene: Phaser.Scene): void {
  if (scene.textures.exists("f15ex") || !scene.textures.exists(F15EX_SIDE_ZZ_KEY)) return;
  const source = scene.textures.get(F15EX_SIDE_ZZ_KEY).getSourceImage() as HTMLImageElement;
  scene.textures.addImage("f15ex", source);
  // 1 is LINEAR. This file imports Phaser as a type only.
  scene.textures.get("f15ex").setFilter(1);
  scene.textures.get(F15EX_SIDE_ZZ_KEY).setFilter(1);
}

/**
 * Swallow missing optional bay PNGs so Phaser does not hard-fail the scene.
 * Registers once per loader: SortieScene restarts reuse the same loader, and the
 * handler used to be added again (twice) on every start.
 */
export function ignoreMissingBayFiles(scene: Phaser.Scene): void {
  if (watchedLoaders.has(scene.load)) return;
  watchedLoaders.add(scene.load);
  scene.load.on("loaderror", (file: { key?: string }) => {
    const key = file.key ?? "";
    if (
      key.startsWith("bay-")
      || key.startsWith("airpower-eq-")
      || key === KADENA_HANGAR_KEY
      || key === F15EX_HANGAR_SIDE_KEY
      || key === F15EX_SIDE_ZZ_KEY
      || key === F22A_SIDE_KEY
      || key.startsWith("kadena-mod-")
    ) {
      // Optional art; SortieScene falls back to sprites / gear sheets.
    }
  });
}

export function resolveEquipmentTexture(
  scene: Phaser.Scene,
  artKey: string,
): string | null {
  const key = eqTextureKey(artKey);
  return scene.textures.exists(key) ? key : null;
}
