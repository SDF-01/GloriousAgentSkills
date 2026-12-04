import { dutyTitle, plainJob } from "../content/afsc.ts";
import type { SortieNode } from "../rules/types.ts";

export type ChoiceCopy = {
  code: string;
  title: string;
  detail: string;
};

type ChoiceNode = Pick<SortieNode, "kind" | "afscCode" | "label">;

export function choiceCopy(node: ChoiceNode): ChoiceCopy {
  switch (node.kind) {
    case "log":
      return { code: "EXPEDITER", title: "EXPEDITER", detail: plainJob("EXPEDITER") };
    case "dispatch":
      return { code: "EXPEDITER", title: "EXPEDITER", detail: plainJob("EXPEDITER") };
    case "release":
      return { code: "PROSUPER", title: "PRO SUPER", detail: plainJob("PROSUPER") };
    case "equipment":
      return { code: node.afscCode, title: "AGE", detail: plainJob(node.afscCode) };
    case "ops":
      return { code: "OPS", title: "OPS CHECK", detail: plainJob("OPS") };
    case "clear":
      return { code: "CLEAR", title: "7 LEVEL", detail: plainJob("CLEAR") };
    case "task":
      return { code: node.afscCode, title: dutyTitle(node.afscCode), detail: plainJob(node.afscCode) };
    case "check":
      return { code: node.afscCode, title: node.label, detail: "" };
    default: {
      const unreachable: never = node.kind;
      return { code: unreachable, title: unreachable, detail: "" };
    }
  }
}

export function sectionBlurb(node: ChoiceNode): string {
  switch (node.kind) {
    case "log":
    case "dispatch":
      return plainJob("EXPEDITER");
    case "release":
      return plainJob("PROSUPER");
    case "equipment":
      return plainJob(node.afscCode) || "Delivers the equipment this task needs.";
    case "ops":
      return plainJob("OPS");
    case "clear":
      return plainJob("CLEAR");
    case "task":
      return plainJob(node.afscCode) || node.label;
    case "check":
      return node.label;
    default: {
      const unreachable: never = node.kind;
      return unreachable;
    }
  }
}

export function chainLabel(node: ChoiceNode): string {
  if (node.kind === "check") return "CHECK";
  if (node.kind === "task") return dutyTitle(node.afscCode);
  return choiceCopy(node).title;
}

export type GearKind = "stand" | "power" | "cart" | "nitrogen" | "hyd" | "r11" | "mj1" | "ladder" | "toolbox";

export function gearKind(label: string): GearKind {
  const text = label.toUpperCase();
  if (text.includes("NITROGEN")) return "nitrogen";
  if (text.includes("HYD")) return "hyd";
  if (text.includes("R-11") || text.includes("REFUEL")) return "r11";
  if (text.includes("JAMMER") || text.includes("MJ-1")) return "mj1";
  if (text.includes("LADDER")) return "ladder";
  if (text.includes("TOOL")) return "toolbox";
  if (text.includes("DASH-60") || text.includes("POWER")) return "power";
  if (text.includes("CART") || text.includes("AIR")) return "cart";
  return "stand";
}

export function gearName(label: string): string {
  return label.replace(/^DELIVER\s+/, "");
}
