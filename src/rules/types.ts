export type Org = "AMU" | "MXS" | "MUNS";

export type Category = "fighters" | "cargo" | "refuelers" | "bombers" | "surveillance" | "helicopters";

export type NodeRole = "primary" | "blocker";

export type SortieSymbol = "RED X" | "RED DASH" | "RED DIAGONAL";

export type SortieKind = "log" | "check" | "dispatch" | "release" | "equipment" | "task" | "ops" | "clear";

export type SortieCheck = {
  id: string;
  label: string;
};

export type AskKind = "symbol" | "finding" | "zone" | "check";

export type SortieChoice = {
  id: string;
  label: string;
};

export type SortieQuestion = {
  id: string;
  ask: AskKind;
  prompt: string;
  choices: readonly SortieChoice[];
  correctId: string;
  missReply: string;
  coach?: string;
};

export type CallKind = "wrong" | "early" | "cleared";

export type SortieStatus = "playing" | "cleared";

export type Zone =
  | "nose"
  | "cockpit"
  | "engine"
  | "wing"
  | "gear"
  | "tail"
  | "bay"
  | "fuselage"
  | "station";

export type Afsc = {
  code: string;
  title: string;
  dutyTitle: string;
  plainJob: string;
  tasks: readonly string[];
  org: Org;
  sourceId: string;
};

export type Airframe = {
  id: string;
  mds: string;
  name: string;
  category: Category;
  tail: string;
  roster: readonly string[];
};

export type SortieNode = {
  id: string;
  role: NodeRole;
  kind: SortieKind;
  afscCode: string;
  label: string;
  blockedBy: readonly string[];
  clearedReply: string;
  coach?: string;
};

/** Hangar random pool tag. Hand slice beats generated stamps after the tutorial. */
export type JobPool = "hand" | "generated" | "opener" | "er-followup";

/** How the discrepancy was discovered (FAULT chrome). */
export type DiscoverySource =
  | "PILOT REPORTED"
  | "GROUND FIND"
  | "SCHEDULED MAINTENANCE"
  | "PRO SUPER";

export type ValidationStatus = "pending" | "required";

export type Sortie = {
  id: string;
  airframeId: string;
  difficulty: 1 | 2 | 3;
  tutorial: boolean;
  title?: string;
  symbol: SortieSymbol;
  debrief: readonly string[];
  finding: string;
  checks: readonly SortieCheck[];
  correctCheckId: string;
  learningObjective: string;
  questions: readonly SortieQuestion[];
  nodes: readonly SortieNode[];
  zone: Zone;
  smeReview: "required";
  sourceIds: readonly string[];
  pool: JobPool;
  discoverySource: DiscoverySource;
  /** Stays pending until a named SME row exists. Never treat as official alone. */
  validationStatus: ValidationStatus;
};

export type ScoreLine = {
  label: string;
  points: number;
};

export type SortieState = {
  clearedNodeIds: string[];
  score: number;
  ledger: ScoreLine[];
  status: SortieStatus;
  elapsedSeconds: number;
  lastKind: CallKind | null;
  lastReply: string;
  zoneKnown: boolean;
  answeredQuestionIds: string[];
  missedPrompt: string;
  completedNodeId: string | null;
};
