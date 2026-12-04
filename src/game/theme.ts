export { PLAYFIELD as VIEW } from "./screen-layout.ts";

/**
 * Navy cockpit-glass palette, after the hangar and flight art direction stills (it was
 * grey and orange). Gold (sodium), green and red keep their meanings.
 */
export const COLOR = {
  bg: 0x07101f,
  panel: 0x0d1c36,
  line: 0x2f6fa8,
  text: 0xeef4ff,
  dim: 0x93a9c6,
  green: 0x39ff7a,
  sodium: 0xe39b3a,
  red: 0xe23d3d,
  asphalt: 0x0a1322,
} as const;

export const ORG_LABEL = {
  AMU: "AMU / AMXS",
  MXS: "MXS",
  MUNS: "MUNS",
} as const;
