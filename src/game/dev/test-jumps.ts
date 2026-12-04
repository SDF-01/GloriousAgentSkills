/**
 * DEV ONLY. The test launcher's jump catalogue: every place the launcher (or a
 * ?jump=<id> link) can drop you, and how to seed the registry exactly as the real path
 * would on the way there. Seeds reuse the game's own helpers (training-flow,
 * aircraft-state, session) in the order the scenes call them, so the target scene
 * behaves as if it was reached by playing. Phaser-free so tests can compare seeds with
 * the real path. Never imported by production code: BootScene loads the launcher only
 * behind import.meta.env.DEV.
 */
import { airframeById } from "../../content/airframes.ts";
import { dutyTitle } from "../../content/afsc.ts";
import { jobById } from "../../content/sorties/index.ts";
import { call, createSortieState } from "../../rules/reducer.ts";
import { orderedNodes, parallelNote } from "../../rules/scoring.ts";
import { answerQuestion, currentBoard, faultOwnerLabel, taskOrder } from "../../rules/troubleshoot.ts";
import type { Sortie, SortieState } from "../../rules/types.ts";
import {
  ensureAircraftState,
  getAircraftState,
  hangarJobIdFor,
  markReleaseApproved,
  markReleaseDenied,
  offerFlightTutorial,
  patchAircraftState,
  recordFlightComplete,
} from "../aircraft-state.ts";
import { erWalkaroundDenyCopy } from "../expediter-radio.ts";
import { readable, roleInfo } from "../learning-copy.ts";
import { READING_CHECK_ASKS } from "../reading-check.ts";
import { setFlightReport, setPractice, setRunResult, setSortieId } from "../session.ts";
import { TASKS, TIERS, type TaskId, type Tier } from "../tasks/task-progress.ts";
import {
  beginFlightTutorial,
  beginTeaserFlight,
  chooseTrainingAircraft,
  chooseTrainingBase,
  newTrainingSession,
} from "../training-flow.ts";

export type Registry = { get(key: string): unknown; set(key: string, value: unknown): unknown };

export type JumpGroup = "MENUS" | "FLIGHT" | "HANGAR" | "TASK BOARD";

/** Where a jump lands: a scene, with optional start data and an after-create step. */
export type JumpTarget = {
  scene: string;
  data?: Record<string, unknown>;
  /** Hangar only: open at the BAY tray (job card read, reading check answered). */
  atBay?: boolean;
};

export type Jump = {
  id: string;
  group: JumpGroup;
  label: string;
  seed(registry: Registry): JumpTarget;
};

/** Practice progress for test runs; the real redx.tasks.v1 badges are never touched. */
export const TEST_PROGRESS_KEY = "redx.tasks.test.v1";
/** The launcher scene's key; task board jumps return to it. */
export const LAUNCHER_SCENE = "test-launcher";

/** Kadena F-15EX: the base and jet the shipped opener uses. */
function pickF15ex(registry: Registry): void {
  newTrainingSession(registry);
  chooseTrainingBase(registry, "kadena");
  chooseTrainingAircraft(registry, "f15ex");
}

/** Title > base > F-15EX > teaser flight (the launch animation is skipped). */
function seedTeaser(registry: Registry): void {
  pickF15ex(registry);
  beginTeaserFlight(registry);
}

/** After the teaser: FlightResultScene records the flight, then OPEN HANGAR WRITEUP. */
function seedHangarGenerator(registry: Registry): void {
  seedTeaser(registry);
  recordFlightComplete(registry);
  const aircraft = getAircraftState(registry)!;
  setSortieId(registry, hangarJobIdFor(aircraft));
  setPractice(registry, false);
}

/** Play a job to the end the way a player who never misses would. */
export function clearJob(sortie: Sortie): SortieState {
  const airframe = airframeById(sortie.airframeId)!;
  let state = createSortieState();
  for (const question of sortie.questions) state = answerQuestion(sortie, state, question.id, question.correctId, 0);
  for (let guard = 0; state.status === "playing" && guard < 60; guard += 1) {
    const board = currentBoard(sortie, state, airframe.roster);
    if (!board) break;
    const next = board.choices
      .map((choice) => call(sortie, state, choice.code, 0, dutyTitle))
      .find((result) => result.lastKind === "cleared");
    if (!next) break;
    state = next;
  }
  return state;
}

/**
 * The job card read and the reading check passed (symbol and finding): where a player
 * stands when the BAY tray first appears. The zone and check steps are still to play.
 */
export function readJobCard(sortie: Sortie): SortieState {
  let state = createSortieState();
  for (const question of sortie.questions) {
    if ((READING_CHECK_ASKS as readonly string[]).includes(question.ask)) state = answerQuestion(sortie, state, question.id, question.correctId, 0);
  }
  return state;
}

/** The generator job cleared: SortieScene.finish(), then the debrief. */
function seedGeneratorCleared(registry: Registry): void {
  seedHangarGenerator(registry);
  const sortie = jobById("f15ex-generator")!;
  const airframe = airframeById("f15ex")!;
  const state = clearJob(sortie);
  ensureAircraftState(registry, airframe.id, airframe.tail);
  if (sortie.nodes.some((node) => node.kind === "release")) markReleaseApproved(registry);
  patchAircraftState(registry, {
    generatorReady: true,
    inspected: true,
    prdWorked: true,
    groundFindCleared: true,
    openDiscrepancies: [],
    tutorialBeat: "open",
  });
  if (sortie.nodes.some((node) => node.kind === "release")) offerFlightTutorial(registry);
  setRunResult(registry, {
    airframeId: airframe.id, mds: airframe.mds, sortieId: sortie.id,
    score: state.score, ledger: state.ledger, status: "cleared",
    practice: false,
    chain: orderedNodes(sortie).map((node) => `${readable(node.label)} - ${roleInfo(node.afscCode).name}`),
    parallelNote: parallelNote(sortie, (code) => roleInfo(code).name),
    learningObjective: sortie.learningObjective, missedPrompt: state.missedPrompt,
    owningSpecialty: faultOwnerLabel(sortie), taskOrder: taskOrder(sortie),
  });
}

/** Asking the Pro Super for release on the generator job: the walkaround sends you to the canopy. */
function seedCanopy(registry: Registry): void {
  seedHangarGenerator(registry);
  markReleaseDenied(registry, erWalkaroundDenyCopy().line);
  patchAircraftState(registry, {
    erWalkaroundPending: true,
    generatorReady: true,
    inspected: true,
    groundFindCleared: true,
    openDiscrepancies: [],
    tutorialBeat: "hangar",
  });
  setSortieId(registry, "f15ex-canopy");
}

const MENU_JUMPS: Jump[] = [
  { id: "title", group: "MENUS", label: "TITLE", seed: (registry) => { newTrainingSession(registry); return { scene: "attract" }; } },
  { id: "base", group: "MENUS", label: "BASE SELECT", seed: (registry) => { newTrainingSession(registry); return { scene: "base" }; } },
  {
    id: "aircraft", group: "MENUS", label: "AIRCRAFT SELECT",
    seed: (registry) => { newTrainingSession(registry); chooseTrainingBase(registry, "kadena"); return { scene: "airframe" }; },
  },
];

const FLIGHT_JUMPS: Jump[] = [
  { id: "teaser-flight", group: "FLIGHT", label: "TEASER FLIGHT", seed: (registry) => { seedTeaser(registry); return { scene: "flight" }; } },
  {
    id: "flight-tutorial", group: "FLIGHT", label: "FLIGHT TUTORIAL",
    seed: (registry) => { seedGeneratorCleared(registry); beginFlightTutorial(registry); return { scene: "flight" }; },
  },
  {
    id: "flight-result", group: "FLIGHT", label: "FLIGHT RESULT",
    seed: (registry) => {
      seedTeaser(registry);
      setFlightReport(registry, { phase: "cleared", fail: null, elapsed: 30 });
      return { scene: "flight-result" };
    },
  },
];

const HANGAR_JUMPS: Jump[] = [
  { id: "hangar-generator", group: "HANGAR", label: "GENERATOR JOB", seed: (registry) => { seedHangarGenerator(registry); return { scene: "sortie" }; } },
  { id: "hangar-bay", group: "HANGAR", label: "GENERATOR AT BAY", seed: (registry) => { seedHangarGenerator(registry); return { scene: "sortie", atBay: true }; } },
  { id: "hangar-canopy", group: "HANGAR", label: "CANOPY / ER JOB", seed: (registry) => { seedCanopy(registry); return { scene: "sortie" }; } },
  { id: "debrief", group: "HANGAR", label: "DEBRIEF", seed: (registry) => { seedGeneratorCleared(registry); return { scene: "debrief" }; } },
  // Dev only. The picker still locks the F-22A; this jump is how the side plate is checked.
  {
    id: "hangar-f22a", group: "HANGAR", label: "F-22A HANGAR",
    seed: (registry) => {
      newTrainingSession(registry);
      chooseTrainingBase(registry, "jber");
      chooseTrainingAircraft(registry, "f22a");
      setSortieId(registry, "f22a");
      setPractice(registry, false);
      return { scene: "sortie" };
    },
  },
];

/** The board opens over the launcher in test mode, with its own progress key. */
function boardTarget(start?: { id: TaskId; tier: Tier }): JumpTarget {
  return { scene: "task-board", data: { returnTo: LAUNCHER_SCENE, progressKey: TEST_PROGRESS_KEY, anyTier: true, ...(start ? { start } : {}) } };
}

const TASK_JUMPS: Jump[] = [
  { id: "tasks", group: "TASK BOARD", label: "OPEN TASK BOARD", seed: (registry) => { pickF15ex(registry); return boardTarget(); } },
  ...TASKS.flatMap((task) => TIERS.map((tier): Jump => ({
    id: `${task.id}-${tier}`,
    group: "TASK BOARD",
    label: tier.toUpperCase(),
    seed: (registry) => { pickF15ex(registry); return boardTarget({ id: task.id, tier }); },
  }))),
];

export const JUMPS: readonly Jump[] = [...MENU_JUMPS, ...FLIGHT_JUMPS, ...HANGAR_JUMPS, ...TASK_JUMPS];

export function jumpById(id: string): Jump | undefined {
  return JUMPS.find((jump) => jump.id === id);
}

export type TestRoute = { kind: "launcher"; note?: string } | { kind: "jump"; jump: Jump };

/**
 * Read ?test or ?jump=<id>. Returns null without one, or when not a dev build: the
 * production path never reaches the launcher.
 */
export function testRoute(search: string, dev: boolean): TestRoute | null {
  if (!dev) return null;
  // Case-insensitive: the pixel font shows links in capitals, so "?JUMP=FUEL-SILVER" works too.
  const params = new Map<string, string>();
  for (const [key, value] of new URLSearchParams(search)) params.set(key.toLowerCase(), value.toLowerCase());
  const id = params.get("jump");
  if (id !== undefined) {
    const jump = jumpById(id);
    return jump ? { kind: "jump", jump } : { kind: "launcher", note: `NO JUMP CALLED ${id.toUpperCase().slice(0, 20)}.` };
  }
  return params.has("test") ? { kind: "launcher" } : null;
}

export function jumpUrl(id: string, origin = "http://localhost:5181"): string {
  return `${origin}/?jump=${id}`;
}
