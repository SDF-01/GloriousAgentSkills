import type { Category } from "../rules/types.ts";

export type HangarKind = "fighter" | "heavy" | "heli";

export function hangarKindFor(category: Category): HangarKind {
  switch (category) {
    case "fighters":
      return "fighter";
    case "helicopters":
      return "heli";
    case "cargo":
    case "refuelers":
    case "bombers":
    case "surveillance":
      return "heavy";
    default: {
      const unreachable: never = category;
      return unreachable;
    }
  }
}

export function hangarBackdropKey(kind: HangarKind): string {
  switch (kind) {
    case "fighter":
      return "hangar-fighter";
    case "heavy":
      return "hangar-heavy";
    case "heli":
      return "hangar-heli";
    default: {
      const unreachable: never = kind;
      return unreachable;
    }
  }
}

export function missionConnectMode(airframeId: string): "raid" | "boom" | "airdrop" | "transit" | null {
  switch (airframeId) {
    case "f22a":
    case "f15ex":
    case "f15c":
    case "f15d":
    case "f15e":
    case "f16c":
    case "f16d":
    case "f35a":
    case "a10c":
      return "raid";
    case "kc135r":
    case "kc135t":
    case "kc46a":
      return "boom";
    case "c17a":
    case "c130j":
    case "c130h":
      return "airdrop";
    case "uh60":
      return "transit";
    case "awacs":
      return "raid";
    default:
      return null;
  }
}
