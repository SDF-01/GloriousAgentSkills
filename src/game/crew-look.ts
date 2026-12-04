import { CODE } from "../content/afsc.ts";

/** Distinct hangar looks so crew chief and specialists do not read as the same person. */
export type CrewLook = {
  /** Phaser sprite tint for the full-body sheet. */
  tint: number;
  /** Which face from crew_portraits (0 woman, 1 bearded man, 2 wrench tech). */
  portrait: 0 | 1 | 2;
  /** Short shop badge for the floating name plate. */
  badge: string;
};

const LOOKS: Record<string, CrewLook> = {
  EXPEDITER: { tint: 0xffffff, portrait: 1, badge: "EXP" },
  PROSUPER: { tint: 0xfff3bf, portrait: 1, badge: "SUPER" },
  CLEAR: { tint: 0xd8f5a2, portrait: 0, badge: "7 LVL" },
  OPS: { tint: 0xa5d8ff, portrait: 2, badge: "OPS" },
  [CODE.crewF15]: { tint: 0xffffff, portrait: 2, badge: "CREW" },
  [CODE.crewF22]: { tint: 0xffffff, portrait: 2, badge: "CREW" },
  [CODE.crewF16]: { tint: 0xffffff, portrait: 2, badge: "CREW" },
  [CODE.crewF35]: { tint: 0xffffff, portrait: 2, badge: "CREW" },
  [CODE.crewA10]: { tint: 0xffffff, portrait: 2, badge: "CREW" },
  [CODE.avionicsF15]: { tint: 0x74c0fc, portrait: 0, badge: "AV" },
  [CODE.avionicsF22]: { tint: 0x74c0fc, portrait: 0, badge: "AV" },
  [CODE.avionicsF16]: { tint: 0x74c0fc, portrait: 0, badge: "AV" },
  [CODE.avionicsF35]: { tint: 0x74c0fc, portrait: 0, badge: "AV" },
  [CODE.avionicsA10]: { tint: 0x74c0fc, portrait: 0, badge: "AV" },
  [CODE.heavyAvionics]: { tint: 0x74c0fc, portrait: 0, badge: "AV" },
  [CODE.electrical]: { tint: 0xffe066, portrait: 1, badge: "E&E" },
  [CODE.hydraulics]: { tint: 0xff8787, portrait: 0, badge: "HYD" },
  [CODE.propulsion]: { tint: 0xffa94d, portrait: 2, badge: "ENG" },
  [CODE.fuels]: { tint: 0x8ce99a, portrait: 1, badge: "FUEL" },
  [CODE.ndi]: { tint: 0xd0bfff, portrait: 0, badge: "NDI" },
  [CODE.structures]: { tint: 0xffc078, portrait: 2, badge: "STR" },
  [CODE.egress]: { tint: 0xffc9c9, portrait: 0, badge: "EGR" },
  [CODE.backshop]: { tint: 0xb2f2bb, portrait: 1, badge: "SHOP" },
  [CODE.armament]: { tint: 0xffd43b, portrait: 2, badge: "ARM" },
  [CODE.munitions]: { tint: 0xffec99, portrait: 1, badge: "MUN" },
  [CODE.age]: { tint: 0xced4da, portrait: 2, badge: "AGE" },
};

const FALLBACK: CrewLook = { tint: 0xadb5bd, portrait: 1, badge: "MX" };

export function crewLook(code: string): CrewLook {
  if (LOOKS[code]) return LOOKS[code]!;
  if (code.startsWith("AGE-")) return LOOKS[CODE.age] ?? FALLBACK;
  // Stable variety for unknown shreds.
  const hash = [...code].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const portraits: Array<0 | 1 | 2> = [0, 1, 2];
  const tints = [0x91a7ff, 0xffc9c9, 0xb2f2bb, 0xffec99, 0xa5d8ff];
  return {
    tint: tints[hash % tints.length]!,
    portrait: portraits[hash % portraits.length]!,
    badge: code.slice(0, 4).toUpperCase(),
  };
}

/** Crew chief stays the default navy sheet; specialists get shop color. */
export function specialistTint(code: string): number {
  return crewLook(code).tint;
}

/**
 * Floor tag for a worker: badge then name, unless the name already says the badge.
 * Joining them blindly showed "CREW CREW CHIEF", "EXP EXPEDITER",
 * "SHOP ELECTRONICS SHOP" and "SUPER PRO SUPER".
 */
export function crewTag(badge: string, name: string): string {
  const b = badge.trim().toUpperCase();
  const n = name.trim().toUpperCase();
  if (!b) return n;
  const words = n.split(/[\s/]+/);
  const said = n.startsWith(b) || b.split(/\s+/).every((part) => words.includes(part));
  return said ? n : `${b} ${n}`;
}
