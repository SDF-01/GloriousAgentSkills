/**
 * One rig file per aircraft. Coordinates are 0..1 of the jet texture
 * (x / width, y / height), nose-left unless texture.facing says otherwise.
 * Training fiction placement only. Not live maintenance locations.
 */

export type NormPoint = readonly [number, number];
/** x0, y0, x1, y1 along the texture. */
export type NormSpan = readonly [number, number, number, number];
export type RigAnchor = NormPoint | NormSpan;

export type RigStand = {
  /** Normalized texture x. Feet sit on the ground line. */
  x: number;
  /** Anchor name this stand faces. Facing is derived, never stored. */
  serves: string;
  label: string;
  /** Access gear parked for work this high. */
  access?: string;
};

export type RigAccess = {
  x: number;
  art: string;
  /** Display height in world px so the gear reads in front of the jet. */
  h: number;
  /** Zone anchors this piece of gear covers. */
  serves: readonly string[];
};

export type RigProp = {
  art: string;
  x: number;
  h: number;
};

export type AircraftRig = {
  schema: 1;
  airframeId: string;
  /** False until a hangar side plate exists. Disabled rigs are not applied. */
  enabled: boolean;
  todo?: string;
  texture: {
    key: string;
    file: string;
    master?: string;
    size: readonly [number, number];
    facing: "left" | "right";
    flippable: boolean;
  };
  lengthMeters?: number;
  /** Alpha > 24 bounds: left, top, right, bottom. Inclusive pixels. */
  bounds?: readonly [number, number, number, number];
  /** Chock / wheel contact, y / texture height. */
  ground?: number;
  fit?: {
    maxW: number;
    maxH: number;
    floorY: number;
    centerX: number;
    crewScale?: number;
    crewMin?: number;
    crewMax?: number;
  };
  anchors?: Record<string, RigAnchor>;
  parts?: Record<string, NormPoint>;
  stands?: Record<string, RigStand>;
  access?: Record<string, RigAccess>;
  props?: readonly RigProp[];
  packStand?: Record<string, string>;
  packZoneStand?: Record<string, Partial<Record<string, string>>>;
  zoneStand?: Record<string, string>;
  pivot?: { x: number; y: number; frame: readonly [number, number] };
  atlas?: { key: string; file: string; size: readonly [number, number] };
  note?: string;
};

export type RigLayout = {
  scale: number;
  /** World position of the texture origin (top-left). */
  x: number;
  y: number;
  flipX: boolean;
  floorY: number;
  crewHeight: number;
  visibleWidth: number;
};

export type WorldPoint = { x: number; y: number };

export type StandWorld = WorldPoint & {
  facing: "left" | "right";
  label: string;
  access?: string;
  id: string;
};
