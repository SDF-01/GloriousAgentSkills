/** Maintenance finding marker states for hangar HUD / Aura Paper2D. */

export type FindingMarkerState = "unchecked" | "working" | "found" | "verified";

export const FINDING_MARKER_KEYS: Record<FindingMarkerState, string> = {
  unchecked: "ui_marker_discrepancy_unchecked",
  working: "ui_marker_discrepancy_working",
  found: "ui_marker_discrepancy_found",
  verified: "ui_marker_discrepancy_verified",
};

export function markerAfterRead(zoneConfirmed: boolean): FindingMarkerState {
  return zoneConfirmed ? "found" : "unchecked";
}

export function markerDuringTask(active: boolean, completed: boolean): FindingMarkerState {
  if (completed) return "verified";
  if (active) return "working";
  return "found";
}

export type TagRect = { x: number; y: number; w: number; h: number };

/** Where drawMarker puts the marker's plate (WORKING / FOUND) for a marker at (x, y). */
export function markerTagRect(x: number, y: number, tag: string): TagRect {
  const labelX = Math.min(360, Math.max(8, Math.round(x) - 28));
  // Taller plate (~15 world / ~32 CSS px) so FOUND/WORKING survives jet art.
  return { x: labelX - 2, y: Math.round(y) - 22, w: tag.length * 6 + 10, h: 15 };
}

/**
 * Y for a worker's name plate so it clears the marker tag. At the engine spot both
 * landed on the same pixels and read as "AGE EQ[WORKING]MENT TEAM".
 */
export function clearOfMarker(plate: TagRect, marker: TagRect, gap = 2): number {
  const overlaps = plate.x < marker.x + marker.w && marker.x < plate.x + plate.w
    && plate.y < marker.y + marker.h && marker.y < plate.y + plate.h;
  return overlaps ? marker.y - gap - plate.h : plate.y;
}

/** Resolve marker state for the live hangar bay (SortieScene drawMarker). */
export function resolveFindingMarkerState(args: {
  status: string;
  busy: boolean;
  zoneKnown: boolean;
}): FindingMarkerState {
  if (args.status === "cleared") return "verified";
  if (args.busy) return markerDuringTask(true, false);
  return markerAfterRead(args.zoneKnown);
}

/** Short tag drawn on the marker plate (matches FINDING_MARKER_KEYS suffix). */
export function findingMarkerTag(state: FindingMarkerState): string {
  return FINDING_MARKER_KEYS[state].replace("ui_marker_discrepancy_", "").toUpperCase();
}

/** Hangar HUD tint for a finding marker state. */
export function findingMarkerColor(
  state: FindingMarkerState,
  hud: { ready: number; warn: number; speechInk: number; cyan?: number },
): number {
  switch (state) {
    case "verified":
      return hud.ready;
    case "working":
      // Working must read different from found (both used to share warn/yellow).
      return hud.cyan ?? hud.ready;
    case "found":
      return hud.warn;
    case "unchecked":
      return hud.speechInk;
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}
