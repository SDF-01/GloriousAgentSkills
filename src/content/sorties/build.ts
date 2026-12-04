import { afscByCode, CODE } from "../afsc.ts";
import { airframeById } from "../airframes.ts";
import { discrepancyZone, zoneWord } from "./placement.ts";
import type {
  Category,
  DiscoverySource,
  JobPool,
  Sortie,
  SortieCheck,
  SortieChoice,
  SortieKind,
  SortieNode,
  SortieQuestion,
  SortieSymbol,
  ValidationStatus,
  Zone,
} from "../../rules/types.ts";

export type JobTask = {
  id: string;
  afscCode: string;
  label: string;
  reply: string;
};

export type JobSpec = {
  id: string;
  airframeId: string;
  tutorial?: boolean;
  title: string;
  symbol: SortieSymbol;
  lines: readonly string[];
  finding: string;
  /** Optional wrong finding for the reading check. Avoids gibberish decoys like "THE PRD IS AT FAULT". */
  findingDecoy?: string;
  pool?: JobPool;
  discoverySource?: DiscoverySource;
  validationStatus?: ValidationStatus;
  checks: readonly SortieCheck[];
  correctCheckId: string;
  /**
   * Where the discrepancy is: the answer to the zone question. Authored zones are
   * authoritative; the keyword guess in placement.ts is only a fallback when a spec
   * leaves this out.
   */
  zone?: Zone;
  objective: string;
  tasks: readonly JobTask[];
  parallel?: boolean;
  /** When true (default for scored jobs that set it), Pro Super exceptional release is the final gate. */
  dispatch?: boolean;
  equipment?: string;
  /**
   * When set, AGE delivery is blocked by this task id instead of the log gate.
   * Use for inspect-first jobs (Mackey: do not call AGE before walking the jet).
   */
  equipmentAfter?: string;
};

const COACH: Record<SortieKind, string> = {
  log: "Radio the Expediter first. They open the debrief and help you request support.",
  check: "Pick the check that matches the reported problem. You can always try again.",
  dispatch: "Call the Expediter again if you still need another specialty arranged.",
  release: "When the jet looks ready, request the Pro Super's exceptional release.",
  equipment: "Ask the Expediter for AGE. They deliver the stand or other equipment this task needs.",
  task: "Call the AFSC that performs this task on this aircraft.",
  ops: "Run the operational check after the repair.",
  clear: "A 7-level inspects the work and clears a Red X.",
};

const QUESTION_COACH: Record<SortieQuestion["ask"], string> = {
  symbol: "RED X grounds the jet until a 7-level clears it. RED DASH limits the jet. RED DIAGONAL is a lesser writeup.",
  finding: "Pick the line that restates the writeup in plain words.",
  zone: "Name the zone. The lamp stays dark until you do.",
  check: "Pick the check that matches the discrepancy.",
};

const ZONE_ORDER: readonly Zone[] = [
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

export function coachFor(kind: SortieKind): string {
  return COACH[kind];
}

export function maintenanceJob(spec: JobSpec): Sortie {
  const tutorial = spec.tutorial ?? false;
  const nodes: SortieNode[] = [];
  const push = (node: Omit<SortieNode, "coach">): void => {
    nodes.push({ ...node, coach: tutorial ? COACH[node.kind] : undefined });
  };
  push({
    id: "log",
    role: "blocker",
    kind: "log",
    afscCode: "EXPEDITER",
    label: "RADIO THE EXPEDITER",
    blockedBy: [],
    clearedReply: "The Expediter opened the debrief and is standing by for support requests.",
  });
  let gate = "log";
  const equipmentAfter = spec.equipmentAfter?.trim() || "";
  if (spec.equipment && !equipmentAfter) {
    push({
      id: "equipment",
      role: "blocker",
      kind: "equipment",
      afscCode: CODE.age,
      label: `DELIVER ${spec.equipment}`,
      blockedBy: [gate],
      clearedReply: `AGE delivered the ${spec.equipment.toLowerCase()}.`,
    });
    gate = "equipment";
  }
  const taskIds = spec.tasks.map((task) => task.id);
  for (const task of spec.tasks) {
    push({
      id: task.id,
      role: "blocker",
      kind: "task",
      afscCode: task.afscCode,
      label: task.label,
      blockedBy: [gate],
      clearedReply: task.reply,
    });
    if (!spec.parallel) gate = task.id;
    if (spec.equipment && equipmentAfter === task.id) {
      push({
        id: "equipment",
        role: "blocker",
        kind: "equipment",
        afscCode: CODE.age,
        label: `DELIVER ${spec.equipment}`,
        blockedBy: [task.id],
        clearedReply: `AGE delivered the ${spec.equipment.toLowerCase()}.`,
      });
      if (!spec.parallel) gate = "equipment";
    }
  }
  const beforeOps = spec.parallel ? taskIds : [gate];
  const red = spec.symbol === "RED X";
  const wantRelease = spec.dispatch === true;
  push({
    id: "ops",
    role: red || wantRelease ? "blocker" : "primary",
    kind: "ops",
    afscCode: "OPS",
    label: "OPERATIONAL CHECK",
    blockedBy: beforeOps,
    clearedReply: "The operational check passed.",
  });
  let afterOps = "ops";
  if (red) {
    push({
      id: "clear",
      role: wantRelease ? "blocker" : "primary",
      kind: "clear",
      afscCode: "CLEAR",
      label: "7 LEVEL CLEARS THE RED X",
      blockedBy: ["ops"],
      clearedReply: "A 7-level cleared the symbol.",
    });
    afterOps = "clear";
  }
  if (wantRelease) {
    push({
      id: "release",
      role: "primary",
      kind: "release",
      afscCode: "PROSUPER",
      label: "REQUEST EXCEPTIONAL RELEASE",
      blockedBy: [afterOps],
      clearedReply: "The Pro Super signed exceptional release. The aircraft may launch.",
    });
  }
  const blockers = nodes.filter((node) => node.role === "blocker").length;
  const difficulty: 1 | 2 | 3 = blockers >= 4 ? 3 : blockers >= 2 ? 2 : 1;
  const category = airframeById(spec.airframeId)?.category ?? "fighters";
  const described = [spec.title, ...spec.lines, spec.finding].join(" ");
  // The keyword guess used to override authored zones (a ramp skin became "wing", a
  // gear leak "wing", a shared rack "engine"). It now only fills in a missing zone.
  const zone = spec.zone ?? discrepancyZone(described, category, "fuselage");
  const sourceIds = [
    "training-fiction",
    "almanac-2025",
    "dafi-21-101",
    ...nodes.map((node) => afscByCode(node.afscCode)?.sourceId ?? ""),
  ].filter((sourceId, index, all) => sourceId.length > 0 && all.indexOf(sourceId) === index);
  return {
    id: spec.id,
    airframeId: spec.airframeId,
    difficulty,
    tutorial,
    title: spec.title,
    symbol: spec.symbol,
    debrief: ["PILOT WRITEUP", ...spec.lines],
    finding: spec.finding,
    checks: spec.checks,
    correctCheckId: spec.correctCheckId,
    learningObjective: spec.objective,
    questions: readQuestions(spec, tutorial, zone, described, category),
    zone,
    smeReview: "required",
    sourceIds,
    nodes,
    pool: spec.pool ?? "hand",
    discoverySource: spec.discoverySource ?? "PILOT REPORTED",
    validationStatus: spec.validationStatus ?? "pending",
  };
}

/** A finding as an answer: no trailing full stop, so it does not stand out. */
export function asFinding(text: string): string {
  return text.trim().replace(/\.\s*$/, "").toUpperCase();
}

/** The other check, turned into a finding: CHECK THE GEAR -> THE GEAR IS AT FAULT. */
export function decoyFinding(checkLabel: string): string {
  const subject = checkLabel.trim().toUpperCase()
    .replace(/\.\s*$/, "")
    .replace(/^(CHECK|TROUBLESHOOT|INSPECT|SERVICE|TEST|LOOK AT|OPEN)\s+/, "")
    .replace(/^THE\s+/, "");
  return `THE ${subject} IS AT FAULT`;
}

function readQuestions(
  spec: JobSpec,
  tutorial: boolean,
  zone: Zone,
  described: string,
  category: Category,
): SortieQuestion[] {
  const decoy = spec.checks.find((item) => item.id !== spec.correctCheckId);
  const zones = zoneChoices(zone, described, category);
  const asks: Array<Omit<SortieQuestion, "coach">> = [
    {
      id: "symbol",
      ask: "symbol",
      prompt: "WHAT SYMBOL IS ON THE WRITEUP?",
      choices: [
        { id: "RED X", label: "RED X" },
        { id: "RED DASH", label: "RED DASH" },
        { id: "RED DIAGONAL", label: "RED DIAGONAL" },
      ],
      correctId: spec.symbol,
      missReply: "Read the symbol again. It changes who can clear the jet.",
    },
    {
      id: "finding",
      ask: "finding",
      prompt: "WHICH FINDING MATCHES THE WRITEUP?",
      // Both answers read as findings. The right one used to be the only full sentence
      // with a full stop, next to an instruction like CHECK THE GEAR.
      choices: [
        { id: "finding", label: asFinding(spec.finding) },
        {
          id: "decoy",
          label: asFinding(spec.findingDecoy ?? decoyFinding(decoy?.label ?? "OTHER CHECK")),
        },
      ],
      correctId: "finding",
      missReply: "That line is not what the writeup describes.",
    },
    {
      id: "zone",
      ask: "zone",
      prompt: "WHICH ZONE IS THE DISCREPANCY IN?",
      choices: zones,
      correctId: zone,
      missReply: "That zone is not where this writeup sits.",
    },
    {
      id: "check",
      ask: "check",
      prompt: "WHICH CHECK MATCHES THE DISCREPANCY?",
      choices: spec.checks.map((item) => ({ id: item.id, label: item.label })),
      correctId: spec.correctCheckId,
      missReply: "That check does not match the discrepancy.",
    },
  ];
  return asks.map((question) => ({
    ...question,
    // Symbol and finding always coach: they are the post-card reading check for every job.
    coach: tutorial || question.ask === "symbol" || question.ask === "finding"
      ? QUESTION_COACH[question.ask]
      : undefined,
  }));
}

function zoneChoices(zone: Zone, described: string, category: Category): SortieChoice[] {
  const others = ZONE_ORDER.filter((item) => item !== zone).slice(0, 2);
  return [zone, ...others].map((item) => ({
    id: item,
    label: zoneWord(item, item === zone ? described : "", category),
  }));
}
