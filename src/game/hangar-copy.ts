/**
 * Words the F-15EX hangar shows around a job: who found the fault, what the choice tiles
 * are for, a clue to the area, and the first-job radio rule. Phaser-free, so the playtest
 * fixes behind them are tested. Training fiction, not a technical order.
 */
import type { Board } from "../rules/troubleshoot.ts";
import type { Sortie, SortieNode, SortieState } from "../rules/types.ts";
import { readyTasks } from "./learning-copy.ts";
import { readingStage } from "./reading-check.ts";

/** The canopy job is the Pro Super's walkaround finding, not a pilot writeup. */
export function isProSuperFinding(jobId: string): boolean {
  return jobId.endsWith("-canopy");
}

/** The job card's title. It said PILOT DEBRIEF DETAILS over the Pro Super's finding too. */
export function reportTitle(jobId: string): string {
  return isProSuperFinding(jobId) ? "PRO SUPER FINDING" : "PILOT DEBRIEF DETAILS";
}

/**
 * The title over the choice tiles. It said BAY: PICK ONE for areas, checks, teammates
 * and equipment alike, so a player could not tell what kind of pick it was.
 */
export function bayTitleFor(
  busy: boolean,
  board: Board | null,
  sortie: Sortie,
  state: SortieState,
  cardRead: boolean,
): string {
  if (busy) return "TEAM AT WORK";
  if (!board) return "JOB DONE";
  if (readingStage(sortie, state, cardRead) !== "board") return "NEXT: READ THE CARD";
  const question = sortie.questions.find((item) => item.id === board.questionId);
  if (question?.ask === "zone") return "AREA: PICK A SPOT";
  if (board.mode === "question") return "CHECK: PICK ONE";
  if (readyTasks(sortie, state)[0]?.kind === "equipment") return "GEAR: PICK ONE";
  return "RADIO: WHO DO YOU CALL?";
}

/** Words on a card that already point at the area, so no clue is needed. */
const ZONE_WORDS: Readonly<Record<string, readonly string[]>> = {
  cockpit: ["CANOPY", "SEAT"],
  engine: ["ENGINE"],
  gear: ["GEAR", "TIRE"],
  wing: ["WING", "TANK"],
};

const ZONE_CLUES: Readonly<Record<string, string>> = {
  nose: "LOOK FORWARD OF THE COCKPIT.",
  cockpit: "LOOK IN THE COCKPIT AREA.",
  engine: "LOOK AFT, BY THE ENGINES.",
  wing: "LOOK OUT ON THE WING.",
  gear: "LOOK UNDER THE JET, AT THE GEAR.",
  tail: "LOOK AT THE TAIL.",
  // The F-15 carries everything outside: its "bay" is an avionics bay (this card is F-15EX only).
  bay: "LOOK IN THE AVIONICS BAYS, BEHIND THE RADAR.",
  fuselage: "LOOK ALONG THE BODY OF THE JET.",
  station: "LOOK AT THE WEAPON STATIONS UNDER THE WING.",
};

/**
 * A line on the job card that points at the area, when the writeup does not name it.
 * "No power at the avionics rack" expected COCKPIT with nothing on the card to say so.
 */
export function zoneClue(zone: string, cardLines: readonly string[]): string | null {
  const text = cardLines.join(" ").toUpperCase();
  // Where the part sits on an F-15, from public cutaways: the generators ride on the
  // accessory drive (AMAD) forward of the engines; the avionics racks sit in the
  // forward fuselage under the cockpit. Location only, never a procedure.
  if (zone === "engine" && text.includes("GENERATOR")) return "LOOK AFT: THE GENERATORS RIDE ON THE AMAD, FORWARD OF THE ENGINES.";
  if (zone === "cockpit" && /\bRACK\b|DISPLAY/.test(text)) return "LOOK IN THE COCKPIT AREA: THE RACKS SIT UNDER IT.";
  if (zone === "engine" && /\bJFS\b/.test(text)) return "LOOK UNDER THE JET: THE JFS SITS BETWEEN THE ENGINES.";
  if (/\bRADAR\b/.test(text)) return "THE RADAR SITS IN THE NOSE, BEHIND THE RADOME.";
  if (text.includes("PYLON")) return "LOOK UNDER THE WING, AT THE PYLONS.";
  if (text.includes("SPEED BRAKE")) return "LOOK ON TOP OF THE JET, BEHIND THE COCKPIT.";
  if (text.includes("RECEPTACLE")) return "LOOK AT THE LEFT WING ROOT, ON TOP.";
  if (text.includes("GUN BAY")) return "LOOK AT THE RIGHT WING ROOT.";
  if (text.includes("CONFORMAL") || /\bCFT\b/.test(text)) return "LOOK ALONG THE SIDES: THE CFTS HUG THE BODY.";
  if (/\bHYDRAULIC\b|\bHYD\b/.test(text)) return "LOOK ALONG THE LINES AND BAYS WHERE THE HYDRAULIC GEAR SITS.";
  if (/\bLANDING GEAR\b|\bMLG\b|\bNLG\b/.test(text)) return "LOOK UNDER THE JET, AT THE LANDING GEAR.";
  if (/\bINLET\b/.test(text)) return "LOOK AT THE ENGINE INLETS ALONG THE SIDES.";
  if (/\bHUD\b/.test(text)) return "LOOK IN THE COCKPIT, AT THE HUD GLASS.";
  if (/\bFLAP\b|\bAILERON\b|\bSTAB\b/.test(text)) return "LOOK OUT ON THE WING AND TAIL CONTROL SURFACES.";
  const names = [zone.toUpperCase(), ...(ZONE_WORDS[zone] ?? [])];
  if (names.some((word) => text.includes(word))) return null;
  return ZONE_CLUES[zone] ?? null;
}

/**
 * The rule a new player could not see: every request starts with a call to the
 * Expediter. Said plainly when they pick someone else first.
 */
export const RADIO_FIRST_LINE = "RADIO ME FIRST. I ROUTE EVERY REQUEST TO THE RIGHT TEAM.";

/** Steps that repair the jet, as opposed to the radio call, checks and sign-offs. */
function isRepair(node: Pick<SortieNode, "kind">): boolean {
  return node.kind === "task" || node.kind === "equipment";
}

/** True when `node` was the last repair step on the job: the moment to say FAULT FIXED. */
export function faultFixedBy(sortie: Pick<Sortie, "nodes">, state: Pick<SortieState, "clearedNodeIds">, node: Pick<SortieNode, "kind">): boolean {
  if (!isRepair(node)) return false;
  return sortie.nodes.filter(isRepair).every((item) => state.clearedNodeIds.includes(item.id));
}

/**
 * What Martinez says when the fault is fixed: what is left, and, when the job ends in
 * exceptional release, that the Pro Super walks the jet first. That walkaround used to
 * arrive as a surprise with a whole new job.
 */
export function fixedLine(sortie: Pick<Sortie, "nodes">): string {
  const release = sortie.nodes.some((node) => node.kind === "release");
  const clear = sortie.nodes.some((node) => node.kind === "clear");
  const rest = clear ? "Ops check, then a 7-level signs off the Red X." : "Ops check next.";
  return release
    ? `Fault fixed. ${rest} Then the Pro Super walks the jet before release.`
    : `Fault fixed. ${rest}`;
}

/**
 * Readiness follows the job: low while the writeup is open, a set rise per finished
 * step, 100% when the jet can go. It used to sit between 92% and 98%, moving 0 or 1
 * point a step. A Pro Super finding is the last thing before release, so it starts high.
 * It never drops for a wrong pick: retries are free.
 */
export function jobReadiness(progress: number, followUp: boolean): number {
  const base = followUp ? 90 : 60;
  return Math.round(base + Math.min(1, Math.max(0, progress)) * (100 - base));
}

/**
 * Name, role and portrait for whoever is on the radio. Every line used to show
 * Martinez's face and "Flightline Expediter", even when E and E or the Pro Super spoke,
 * and his own name flipped between TSGT. MARTINEZ and EXPEDITER.
 */
export function speakerFor(title: string): { name: string; role: string; portrait: boolean } {
  const clean = title.replace(/\./g, "").trim().toUpperCase();
  if (clean === "" || /MARTINEZ|EXPEDITER/.test(clean)) return { name: "TSGT. MARTINEZ", role: "FLIGHTLINE EXPEDITER", portrait: true };
  const roles: Record<string, string> = {
    "PRO SUPER": "PRODUCTION SUPERINTENDENT",
    "E AND E": "ELECTRICAL AND ENVIRONMENTAL",
    "CREW CHIEF": "DEDICATED CREW CHIEF",
    "AGE": "AEROSPACE GROUND EQUIPMENT",
    "AVIONICS": "AVIONICS",
    "AV": "AVIONICS",
    "HYDRAULICS": "HYDRAULICS",
    "HYD": "HYDRAULICS",
    "PROPULSION": "PROPULSION",
    "ENGINES": "PROPULSION",
    "ENG": "PROPULSION",
    "NDI": "NONDESTRUCTIVE INSPECTION",
    "FUELS": "FUELS",
    "POL": "PETROLEUM OILS AND LUBRICANTS",
    "QA": "QUALITY ASSURANCE",
    "7 LVL": "QUALIFIED REVIEWER",
    "CLEAR": "QUALIFIED REVIEWER",
    "ARM": "ARMAMENT",
    "STR": "STRUCTURES",
    "MUN": "MUNITIONS",
    "EGRESS": "EGRESS",
    "OPS": "OPERATIONS CHECK",
    "SHOP": "BACK SHOP",
    "TSGT MARTINEZ": "FLIGHTLINE EXPEDITER",
  };
  if (clean === "TSGT MARTINEZ") {
    return { name: "TSGT. MARTINEZ", role: "FLIGHTLINE EXPEDITER", portrait: true };
  }
  return { name: clean.slice(0, 20), role: roles[clean] ?? "ON THE RADIO", portrait: false };
}

/** "Pro Super ER" reads as jargon to a new player; the after-action spells it out. */
export function spellOutEr(text: string): string {
  return text.replace(/\bER\b/g, "RELEASE").replace(/\bexceptional release\b/gi, "release");
}

/**
 * Hub Troubleshoot tile detail from the current writeup. Was hard-coded to the
 * generator system even after random hangar jobs.
 */
export function hubSystemDetail(finding?: string, title?: string): string {
  const raw = (finding ?? title ?? "OPEN WRITEUP").replace(/\.\s*$/, "").trim().toUpperCase();
  if (!raw) return "OPEN WRITEUP";
  return raw.slice(0, 28);
}

/** True while the job's first step (the call to the Expediter) is still open. */
export function expediterNotCalled(sortie: Pick<Sortie, "nodes">, state: Pick<SortieState, "clearedNodeIds">): boolean {
  const log = sortie.nodes.find((node) => node.kind === "log");
  return log !== undefined && !state.clearedNodeIds.includes(log.id);
}
