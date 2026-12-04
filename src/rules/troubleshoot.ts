import { afscByCode, CODE, CREW_CODES, dutyTitle, FIGHTER_AVIONICS_CODES } from "../content/afsc.ts";
import { equipmentFromLabel } from "../content/equipment.ts";
import { orderedNodes } from "./scoring.ts";
import { miss } from "./reducer.ts";
import type { Sortie, SortieNode, SortieQuestion, SortieState } from "./types.ts";

export type Phase = "READ" | "ZONE" | "WHO" | "TASK";
export type BoardMode = "question" | "action";

export type TaskFamily =
  | "access"
  | "avionics"
  | "propulsion"
  | "egress"
  | "fuels"
  | "hydraulics"
  | "electrical"
  | "ndi"
  | "structures"
  | "backshop"
  | "armament"
  | "munitions";

export type BoardChoice = {
  id: string;
  title: string;
  detail: string;
  code: string;
};

export type Board = {
  phase: Phase;
  prompt: string;
  mode: BoardMode;
  questionId: string | null;
  choices: BoardChoice[];
  coach: string;
};

const FAMILY_CODES: Record<Exclude<TaskFamily, "access">, readonly string[]> = {
  avionics: [...FIGHTER_AVIONICS_CODES, CODE.heavyAvionics],
  propulsion: [CODE.propulsion],
  egress: [CODE.egress],
  fuels: [CODE.fuels],
  hydraulics: [CODE.hydraulics],
  electrical: [CODE.electrical],
  ndi: [CODE.ndi],
  structures: [CODE.structures],
  backshop: [CODE.backshop],
  armament: [CODE.armament],
  munitions: [CODE.munitions],
};

export function taskFamily(label: string): TaskFamily | null {
  const text = label.toUpperCase();
  if (text.includes("OPEN")) return null;
  if (text.includes("SERVICE") || text.includes("ACCESS")) return "access";
  if (text.includes("TEST THE BOX")) return "backshop";
  if (text.includes("ACCOUNT") || text.includes("SHAPE")) return "munitions";
  if (text.includes("INSPECT") || text.includes("EVALUATE")) return "ndi";
  if (text.includes("REPAIR") || text.includes("COATING") || text.includes("SKIN")) return "structures";
  if (text.includes("CAUTION") || text.includes("SEAT") || text.includes("CANOPY")) return "egress";
  if (text.includes("CLEAR THE STATION")) return "armament";
  if (/\bLIGHT\b/.test(text)) return "armament";
  if (text.includes("HUD") || text.includes("DISPLAY") || /\bRADAR\b/.test(text)) return "avionics";
  if (text.includes("ENGINE") || text.includes("APU") || /\bJFS\b/.test(text)) return "propulsion";
  if (text.includes("QUANTITY") || text.includes("TANK")) return "fuels";
  if (
    text.includes("LEAK") ||
    text.includes("RAMP") ||
    text.includes("DOOR") ||
    text.includes("SURFACE") ||
    text.includes("GEAR") ||
    text.includes("STATION")
  ) {
    return "hydraulics";
  }
  if (
    text.includes("LIGHT") ||
    text.includes("COOL") ||
    text.includes("POWER") ||
    text.includes("PRESSURE") ||
    text.includes("INDICATOR")
  ) {
    return "electrical";
  }
  if (text.includes("BAY")) return "avionics";
  return null;
}

export function ownsTask(code: string, label: string, fifthGen: boolean): boolean {
  const family = taskFamily(label);
  if (!family) return false;
  if (family === "access") return CREW_CODES.includes(code);
  if (fifthGen && CREW_CODES.includes(code) && (family === "hydraulics" || family === "electrical")) {
    return true;
  }
  return FAMILY_CODES[family].includes(code);
}

export function stepWord(node: Pick<SortieNode, "kind" | "label">): string {
  switch (node.kind) {
    case "log":
      return "EXPEDITER";
    case "dispatch":
      return "EXPEDITER";
    case "release":
      return "PRO SUPER ER";
    case "equipment":
      return "AGE";
    case "ops":
      return "OPS";
    case "clear":
      return "7 LEVEL";
    case "check":
      return "CHECK";
    case "task":
      return familyWord(taskFamily(node.label));
    default: {
      const unreachable: never = node.kind;
      return unreachable;
    }
  }
}

export function taskOrder(sortie: Sortie): string {
  return orderedNodes(sortie).map((node) => stepWord(node)).join(", ");
}

export function faultOwnerLabel(sortie: Sortie): string {
  const tasks = sortie.nodes.filter((node) => node.kind === "task");
  const owners = tasks.filter((node) => {
    const family = taskFamily(node.label);
    return family !== "access" && family !== "ndi" && family !== "backshop";
  });
  const chosen = owners.length > 0 ? owners : tasks;
  const names = [...new Set(chosen.map((node) => dutyTitle(node.afscCode)))];
  if (names.length <= 1) return names[0] ?? "NONE";
  if (names.length === 2) return `${names[0]} AND ${names[1]}`;
  const last = names[names.length - 1] ?? "";
  return `${names.slice(0, -1).join(", ")} AND ${last}`;
}

export function nextQuestion(sortie: Sortie, state: SortieState): SortieQuestion | undefined {
  return sortie.questions.find((question) => !state.answeredQuestionIds.includes(question.id));
}

export function answerQuestion(
  sortie: Sortie,
  state: SortieState,
  questionId: string,
  choiceId: string,
  elapsedSeconds: number,
): SortieState {
  if (state.status !== "playing") return state;
  const question = sortie.questions.find((item) => item.id === questionId);
  const pending = nextQuestion(sortie, state);
  if (!question || !pending || pending.id !== question.id) {
    return miss(state, "Read the writeup in order.", elapsedSeconds);
  }
  if (choiceId !== question.correctId) {
    const missed = miss(state, question.missReply, elapsedSeconds);
    if (!missed.missedPrompt) missed.missedPrompt = question.prompt;
    return missed;
  }
  const next = {
    ...state,
    elapsedSeconds: Math.floor(elapsedSeconds),
    clearedNodeIds: [...state.clearedNodeIds],
    ledger: [...state.ledger],
    answeredQuestionIds: [...state.answeredQuestionIds, question.id],
    lastKind: "cleared" as const,
    lastReply: question.ask === "zone"
      ? "That's the area. Watch the marker appear on the aircraft."
      : "That matches the report. Let's keep going.",
    completedNodeId: null,
    zoneKnown: state.zoneKnown || question.ask === "zone",
  };
  return next;
}

export function currentBoard(sortie: Sortie, state: SortieState, roster: readonly string[]): Board | null {
  if (state.status !== "playing") return null;
  const question = nextQuestion(sortie, state);
  if (question) return questionBoard(question, sortie.id);
  const ready = readyNodes(sortie, state);
  const node = ready[0];
  if (!node) return null;
  return actionBoard(sortie, node, ready, roster);
}

/**
 * Stable per-job order for a board's choices (FNV-1a hash seeding a xorshift
 * Fisher-Yates shuffle). Authored content lists the correct zone, finding and check
 * first, and desks sorted alphabetically, so the answer was guessable by position
 * (zone, finding and check were choice 1 in every job). The same job always shows
 * the same order, so replays and tests stay deterministic.
 */
export function seededOrder<T>(rows: readonly T[], salt: string): T[] {
  let hash = 2166136261;
  for (const char of salt) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const out = [...rows];
  for (let index = out.length - 1; index > 0; index -= 1) {
    hash ^= hash << 13;
    hash >>>= 0;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    hash >>>= 0;
    const swap = hash % (index + 1);
    [out[index], out[swap]] = [out[swap]!, out[index]!];
  }
  return out;
}

function questionBoard(question: SortieQuestion, sortieId: string): Board {
  return {
    phase: phaseForAsk(question.ask),
    prompt: question.prompt,
    mode: "question",
    questionId: question.id,
    choices: seededOrder(question.choices, `${sortieId}:${question.id}`).map((choice) => ({
      id: choice.id,
      title: choice.label,
      detail: "",
      code: choice.id,
    })),
    coach: question.coach ?? "",
  };
}

function actionBoard(
  sortie: Sortie,
  node: SortieNode,
  ready: readonly SortieNode[],
  roster: readonly string[],
): Board {
  const tasks = ready.filter((item) => item.kind === "task");
  const choices =
    node.kind === "task"
      ? taskChoices(sortie, tasks.length > 0 ? tasks : [node], roster)
      : stepChoices(sortie, node, roster);
  return {
    phase: "TASK",
    prompt: promptFor(node.kind),
    mode: "action",
    questionId: null,
    choices,
    coach: node.coach ?? "",
  };
}

function taskChoices(sortie: Sortie, tasks: readonly SortieNode[], roster: readonly string[]): BoardChoice[] {
  const correct = new Set(tasks.map((task) => task.afscCode));
  const rows = tasks.map((task) => shopChoice(task.afscCode, task.label));
  const decoys = pickDecoys(roster, correct, Math.max(0, 4 - rows.length), sortie.id);
  for (const code of decoys) {
    const afsc = afscByCode(code);
    rows.push(shopChoice(code, afsc?.tasks[0] ?? "NOT THIS TASK"));
  }
  return seededOrder(rows, `${sortie.id}:${tasks.map((task) => task.id).join("+")}`);
}

function stepChoices(sortie: Sortie, node: SortieNode, roster: readonly string[]): BoardChoice[] {
  // Gear stays a fixed STAND / POWER UNIT / AIR CART palette: the request names the item,
  // so its position gives nothing away (tests/game/hangar.test.ts pins this order).
  if (node.kind === "equipment") return gearChoices(node.label);
  const correct = deskChoice(node);
  const skip = new Set([node.afscCode, "EXPEDITER", "PROSUPER", "OPS", "CLEAR"]);
  const decoys = pickDecoys(roster, skip, node.kind === "log" ? 3 : 2, sortie.id).map((code) => {
    const afsc = afscByCode(code);
    return shopChoice(code, afsc?.tasks[0] ?? "NOT THIS TASK");
  });
  const extra = node.kind === "release" ? [shopChoice("EXPEDITER", "RADIO THE EXPEDITER")] : [];
  return seededOrder([correct, ...extra, ...decoys], `${sortie.id}:${node.id}`);
}

function gearChoices(label: string): BoardChoice[] {
  const needed = assetOf(label);
  const assets = [
    { id: "stand", detail: "DELIVER A STAND" },
    { id: "power", detail: "DELIVER A POWER UNIT" },
    { id: "cart", detail: "DELIVER AN AIR CART" },
  ] as const;
  return assets.map((asset) => ({
    id: asset.id,
    title: "AGE",
    detail: asset.detail,
    code: asset.id === needed ? CODE.age : `AGE-${asset.id.toUpperCase()}`,
  }));
}

function deskChoice(node: SortieNode): BoardChoice {
  switch (node.kind) {
    case "log":
      return { id: "log", title: "EXPEDITER", detail: "RADIO THE EXPEDITER", code: "EXPEDITER" };
    case "dispatch":
      return { id: "dispatch", title: "EXPEDITER", detail: node.label, code: "EXPEDITER" };
    case "release":
      return { id: "release", title: "PRO SUPER", detail: "REQUEST EXCEPTIONAL RELEASE", code: "PROSUPER" };
    case "ops":
      return { id: "ops", title: "OPS CHECK", detail: "OPERATIONAL CHECK", code: "OPS" };
    case "clear":
      return { id: "clear", title: "7 LEVEL", detail: "CLEARS THE RED X", code: "CLEAR" };
    case "equipment":
    case "task":
    case "check":
      return shopChoice(node.afscCode, node.label);
    default: {
      const unreachable: never = node.kind;
      return { id: unreachable, title: unreachable, detail: "", code: unreachable };
    }
  }
}

function shopChoice(code: string, detail: string): BoardChoice {
  return { id: code, title: dutyTitle(code), detail, code };
}

function readyNodes(sortie: Sortie, state: SortieState): SortieNode[] {
  return sortie.nodes.filter(
    (node) =>
      !state.clearedNodeIds.includes(node.id) &&
      node.blockedBy.every((id) => state.clearedNodeIds.includes(id)),
  );
}

function pickDecoys(roster: readonly string[], skip: ReadonlySet<string>, count: number, salt: string): string[] {
  const pool = roster.filter((code) => !skip.has(code) && afscByCode(code));
  if (pool.length === 0 || count <= 0) return [];
  const start = [...salt].reduce((sum, char) => sum + char.charCodeAt(0), 0) % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  return rotated.slice(0, count);
}

/**
 * Which of the three AGE tray buttons satisfies an equipment request.
 * Uses the same equipment lookup as the art (src/content/equipment.ts) so the
 * rules and the picture never disagree; a keyword check here once sent a
 * DASH-60 GENERATOR request to the stand button.
 */
export function assetOf(label: string): "stand" | "power" | "cart" {
  const id = equipmentFromLabel(label).id;
  switch (id) {
    case "dash60":
    case "power-cart":
      return "power";
    case "air-cart":
    case "nitrogen":
      return "cart";
    case "stand":
    case "b4-stand":
    case "hyd-mule":
    case "r11":
    case "mj1":
    case "ladder":
    case "toolbox":
      return "stand";
    default: {
      const unreachable: never = id;
      return unreachable;
    }
  }
}

function phaseForAsk(ask: SortieQuestion["ask"]): Phase {
  switch (ask) {
    case "symbol":
    case "finding":
      return "READ";
    case "zone":
      return "ZONE";
    case "check":
      return "WHO";
    default: {
      const unreachable: never = ask;
      return unreachable;
    }
  }
}

function promptFor(kind: SortieNode["kind"]): string {
  switch (kind) {
    case "log":
      return "WHO DO YOU RADIO FIRST?";
    case "dispatch":
      return "WHO ARRANGES THE NEXT SUPPORT?";
    case "release":
      return "WHO SIGNS EXCEPTIONAL RELEASE?";
    case "equipment":
      return "WHO BRINGS THE GEAR?";
    case "task":
      return "WHO DOES THIS TASK?";
    case "ops":
      return "WHO RUNS THE OPERATIONAL CHECK?";
    case "clear":
      return "WHO CLEARS THE RED X?";
    case "check":
      return "WHICH CHECK MATCHES THE DISCREPANCY?";
    default: {
      const unreachable: never = kind;
      return unreachable;
    }
  }
}

function familyWord(family: TaskFamily | null): string {
  switch (family) {
    case "access":
      return "ACCESS";
    case "avionics":
      return "AVIONICS";
    case "propulsion":
      return "PROP";
    case "egress":
      return "EGRESS";
    case "fuels":
      return "FUELS";
    case "hydraulics":
      return "HYD";
    case "electrical":
      return "E AND E";
    case "ndi":
      return "NDI";
    case "structures":
      return "STRUCT";
    case "backshop":
      return "BACKSHOP";
    case "armament":
      return "ARM";
    case "munitions":
      return "MUNS";
    case null:
      return "TASK";
    default: {
      const unreachable: never = family;
      return unreachable;
    }
  }
}
