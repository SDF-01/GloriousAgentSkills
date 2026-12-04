import type { FlightWarnings, FlightWeapon, LockState } from "../../rules/flight.ts";

export type NdcPoint = { x: number; y: number; z: number };

export type HudMarker = {
  id: string;
  label: string;
  kind: "point" | "hostile" | "friendly";
  lock: LockState;
  rangeMeters: number;
  ndc: NdcPoint;
  health?: number;
  maxHealth?: number;
};

export type HudObjective = {
  id: string;
  label: string;
  done: boolean;
  active: boolean;
  detail?: string;
};

export type HudSnapshot = {
  /** Arcade glass HUD vs classic CRT green outline. */
  mode?: "arcade" | "classic";
  callsign: string;
  title?: string;
  baseLabel?: string;
  missionLabel?: string;
  objective: string;
  objectives?: HudObjective[];
  score?: number;
  progress?: number;
  timeLeft: number;
  heading: number;
  pitch: number;
  bank: number;
  easKnots: number;
  mach: number;
  altitudeFeet: number;
  throttle: number;
  afterburner: boolean;
  nose: NdcPoint;
  path: NdcPoint;
  ladder: { pitch: number; left: NdcPoint; right: NdcPoint }[];
  markers: HudMarker[];
  contacts: { id: string; kind: "hostile" | "friendly"; x: number; y: number }[];
  radarRangeNm: number;
  weapon: FlightWeapon;
  missiles: number;
  aim9x?: number;
  gunRounds: number;
  flares: number;
  damage: number;
  healthPct?: number;
  lockFill?: number;
  warnings: FlightWarnings;
};

export type HudIcons = {
  aim9x?: CanvasImageSource;
  aim120?: CanvasImageSource;
  gun?: CanvasImageSource;
};

export const HUD_COLORS = {
  flight: "#9CFFA6",
  friendly: "#5CE5F2",
  caution: "#FFBF47",
  threat: "#FF5252",
  dim: "#6F8F78",
  ink: "rgba(0, 0, 0, 0.55)",
} as const;

/** Navy glass cockpit palette matching the F-15EX flight mockup. */
export const ARCADE_HUD = {
  navy: "rgba(6, 18, 36, 0.82)",
  navySolid: "rgba(8, 22, 42, 0.94)",
  panel: "rgba(10, 28, 52, 0.78)",
  cyan: "#75DFFF",
  cyanDim: "rgba(117, 223, 255, 0.45)",
  white: "#F4F8FF",
  muted: "#8FA8C4",
  ready: "#3DFF8A",
  warn: "#FFC857",
  threat: "#FF4D5E",
  radar: "#3DFF8A",
  ink: "rgba(0, 8, 18, 0.65)",
} as const;
