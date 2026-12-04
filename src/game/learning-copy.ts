import { CODE, CREW_CODES, FIGHTER_AVIONICS_CODES } from "../content/afsc.ts";
import type { Board, BoardChoice } from "../rules/troubleshoot.ts";
import type { Sortie, SortieNode, SortieState } from "../rules/types.ts";

export function readable(text: string): string {
  const lower = text.toLowerCase().replace(/\bndi\b/g, "NDI").replace(/\bhud\b/g, "HUD")
    .replace(/\bapu\b/g, "APU").replace(/\bred x\b/g, "Red X");
  return lower.replace(/(^|[.!?]\s+)([a-z])/g, (_, prefix: string, letter: string) => prefix + letter.toUpperCase());
}

const ROLES: Record<string, { name: string; job: string }> = {
  EXPEDITER: { name: "Flightline Expediter", job: "Your radio hub for people, equipment, and schedule help. Describe the problem. They help arrange the next support." },
  PROSUPER: { name: "Production Superintendent", job: "Reviews the jet and forms, then decides whether to grant exceptional release for the next flight." },
  OPS: { name: "System check team", job: "Runs an operational check: confirming that the system works after the task." },
  CLEAR: { name: "Qualified reviewer", job: "An experienced maintainer, called a 7-level, reviews the work and clears the Red X symbol in this fictional job." },
  [CODE.age]: { name: "Ground equipment teammate", job: "Brings the stand, Dash-60, power cart, or air cart needed for the job. This team is called Aerospace Ground Equipment (AGE)." },
  [CODE.propulsion]: { name: "Engine specialist", job: "Looks after engines and auxiliary power units (APUs)." },
  [CODE.egress]: { name: "Seat and canopy specialist", job: "Looks after the crew escape systems, also called egress. No seat or canopy procedures are shown." },
  [CODE.fuels]: { name: "Fuel systems specialist", job: "Repairs the aircraft fuel system. This is not POL. POL refuels the aircraft with an R-11." },
  POL: { name: "POL refuel team", job: "Refuels the aircraft with an R-11. POL is not the Fuels specialty that repairs the fuel system." },
  SUPPLY: { name: "Supply teammate", job: "Delivers parts with a utility cart or panel van. Supply does not use a toolbox." },
  TOOLROOM: { name: "Tool Room attendant", job: "Checks tools out and in. The toolbox belongs here, not with Supply." },
  QA: { name: "QA inspector", job: "Verifies designated work. This game shows a verification event, not a live inspection procedure." },
  WEAPONSNCO: { name: "Weapons NCO", job: "Provides a post-load visual check in training fiction. No loading steps are shown." },
  [CODE.hydraulics]: { name: "Hydraulic systems specialist", job: "Looks after fluid-powered systems that move parts such as landing gear and ramps." },
  [CODE.electrical]: { name: "Electrical and cabin systems specialist", job: "Looks after electrical power, lighting, cooling, and cabin pressure." },
  [CODE.ndi]: { name: "Inspection specialist", job: "Checks parts without damaging them. Nondestructive Inspection (NDI) finds problems. This inspection task is not a repair." },
  [CODE.structures]: { name: "Aircraft structures specialist", job: "Repairs aircraft panels, skin, and coating. Opening access for someone else is a crew chief task." },
  [CODE.backshop]: { name: "Electronics workshop specialist", job: "Tests an electronics box after it has been removed from the aircraft." },
  [CODE.munitions]: { name: "Munitions records teammate", job: "Accounts for items away from the aircraft. This game shows no handling procedures." },
  [CODE.armament]: { name: "Aircraft station specialist", job: "Looks after aircraft stations where equipment is carried. This game shows no loading procedures." },
};

export function roleInfo(code: string): { name: string; job: string } {
  if (code.startsWith("AGE-")) return ROLES[CODE.age]!;
  if (CREW_CODES.includes(code)) return {
    name: "Crew chief",
    job: "Owns this tail: the forms, the servicing, and who gets the panel. On the F-22 and F-35, that also covers hydraulic and electrical work.",
  };
  if (FIGHTER_AVIONICS_CODES.includes(code) || code === CODE.heavyAvionics) return {
    name: "Aircraft electronics specialist",
    job: "Traces a bad display or box on the jet. The shop name on the card is avionics.",
  };
  const role = ROLES[code];
  if (!role) throw new Error(`Missing beginner role description for ${code}`);
  return role;
}

export function crewLabel(code: string): string {
  if (code === "EXPEDITER") return "Expediter";
  if (code === "PROSUPER") return "Pro Super";
  return roleInfo(code).name
    .replace("Maintenance coordinator", "Job coordinator")
    .replace("Ground equipment teammate", "Equipment team")
    .replace("Aircraft electronics specialist", "Electronics")
    .replace("Electrical and cabin systems specialist", "Electrical / cabin")
    .replace("Hydraulic systems specialist", "Hydraulics")
    .replace("Seat and canopy specialist", "Seat / canopy")
    .replace("Aircraft structures specialist", "Structures")
    .replace("Electronics workshop specialist", "Electronics shop")
    .replace("Munitions records teammate", "Munitions records")
    .replace("Aircraft station specialist", "Aircraft stations")
    .replace("Fuel systems specialist", "Fuel systems");
}

export function choiceInfo(board: Board, choice: BoardChoice): { name: string; detail: string; reference: string } {
  if (board.mode === "question") return { name: readable(choice.title), detail: "", reference: "" };
  const role = roleInfo(choice.code);
  return { name: role.name, detail: `${readable(choice.detail)}. ${role.job}`, reference: choice.code.startsWith("AGE-") ? "AGE" : choice.code };
}

export function readyTasks(sortie: Sortie, state: SortieState): SortieNode[] {
  return sortie.nodes.filter((node) => !state.clearedNodeIds.includes(node.id)
    && node.blockedBy.every((id) => state.clearedNodeIds.includes(id)));
}

/** Short lead-in so the hangar always shows what to do next. */
export function nextActionLabel(sortie: Sortie, state: SortieState): string {
  const question = sortie.questions.find((item) => !state.answeredQuestionIds.includes(item.id));
  if (question) return `NEXT: Answer the ${question.ask} on the card.`;
  const ready = readyTasks(sortie, state);
  if (ready.length === 0) return "NEXT: Bay clear. Radio the Expediter or finish the job.";
  const first = ready[0]!;
  return `NEXT: ${readable(first.label)} (${roleInfo(first.afscCode).name}).`;
}

export function hintFor(sortie: Sortie, state: SortieState): string {
  const lead = nextActionLabel(sortie, state);
  const question = sortie.questions.find((item) => !state.answeredQuestionIds.includes(item.id));
  if (question) {
    const answer = question.choices.find((choice) => choice.id === question.correctId);
    const clues = {
      symbol: "The symbol is printed above the report. A Red X needs an experienced reviewer to clear it after the system check. A Red Dash or Red Diagonal skips that review. Either way, the Pro Super may still need to release the jet.",
      finding: "A finding is what the report tells us about the problem, not a repair instruction.",
      zone: "A zone is an area of the aircraft. The marker appears only after you identify it.",
      check: "Choose a check related to the reported problem, not an unrelated system. We do not perform real maintenance procedures here.",
    };
    return `${lead} ${clues[question.ask]} Look for: ${readable(answer?.label ?? question.correctId)}.`;
  }
  const ready = readyTasks(sortie, state);
  if (ready.length === 0) return lead;
  const detail = ready
    .map((node) => `${readable(node.label)}: ${roleInfo(node.afscCode).name}. ${roleInfo(node.afscCode).job}`)
    .join(" You can also choose: ");
  return `${lead} ${detail}`;
}

/**
 * One-line feedback after a pick that did not clear a step. Shown on the status line
 * and, on the F-15EX hangar HUD (which hides that line), on the radio line.
 * An "early" pick is the right teammate before a prerequisite, so it names what has
 * to happen first instead of saying the teammate does different work.
 */
export function wrongPickLine(
  sortie: Pick<Sortie, "nodes">,
  state: Pick<SortieState, "lastKind" | "clearedNodeIds">,
  mode: Board["mode"],
  code: string,
): string {
  if (mode === "question") return "NOT THIS ONE. MATCH THE JOB CARD. TAP HELP FOR A CLUE.";
  if (code.startsWith("AGE-")) return "NOT THIS ONE. RIGHT TEAM, DIFFERENT EQUIPMENT. MATCH THE REQUEST.";
  if (state.lastKind === "early") {
    // Mirror reducer.call(): the first still-open node for this code is the blocked one.
    const node = sortie.nodes.find((item) => item.afscCode === code && !state.clearedNodeIds.includes(item.id));
    const waiting = (node?.blockedBy ?? [])
      .filter((id) => !state.clearedNodeIds.includes(id))
      .map((id) => sortie.nodes.find((item) => item.id === id))
      .filter((item): item is SortieNode => item !== undefined);
    const names = [...new Set(waiting.map((item) => crewLabel(item.afscCode).toUpperCase()))];
    if (names.length > 0) {
      return `RIGHT TEAMMATE, TOO EARLY. ${names.join(" AND ")} ${names.length > 1 ? "GO" : "GOES"} FIRST.`;
    }
  }
  return `NOT THIS ONE. ${crewLabel(code).toUpperCase()} DOES DIFFERENT WORK. TAP HELP FOR A CLUE.`;
}

export function explainWrongChoice(code: string): string {
  if (code.startsWith("AGE-")) return "Right team, different equipment. Match the requested stand, power unit, or air cart. Try again. No points lost.";
  return `${roleInfo(code).job} This choice doesn't match the current task. Try another teammate. No points lost.`;
}

export const GLOSSARY = [
  ["Maintainer", "Someone who inspects, cares for, and repairs aircraft. Different teammates specialize in different systems."],
  ["Writeup / discrepancy", "A short report of a problem. Read it before deciding what the team needs to do."],
  ["Symbol", "A mark attached to the report. In this game a Red X needs a qualified review, a 7-level clear, after the system check. A Red Dash or Red Diagonal skips that review. When the jet needs to fly, the Pro Super's exceptional release still comes last."],
  ["PRD", "Pilot writeup record. It confirms what the pilot wrote. It does not replace inspecting the aircraft yourself."],
  ["Crew chief", "A maintainer assigned to care for an aircraft, its servicing, records, and access."],
  ["Access", "Making the work area available to another teammate. The game shows no actual opening or repair instructions."],
  ["Operational check / ops", "Confirming that the system works after the task."],
  ["7-level", "An experienced, qualified maintainer. This game's reviewer clears the Red X after the check."],
  ["AGE / Expediter / AFSC", "AGE means Aerospace Ground Equipment. The Expediter is your radio contact for support. AFSC is a specialty code. You do not need to memorize these codes."],
  ["NDI / avionics / APU / HUD", "NDI is Nondestructive Inspection. Avionics means aircraft electronics. APU means auxiliary power unit. HUD means head-up display."],
  ["JFS / AMAD", "On the F-15 and F-16, a jet fuel starter (JFS) spins the engines up instead of an APU. The F-15's generators ride on the airframe mounted accessory drive (AMAD), just forward of the engines."],
  ["POL vs Fuels", "POL refuels the aircraft. Fuels repairs the aircraft fuel system. They are different jobs."],
  ["Supply vs Tool Room", "Supply delivers parts with a utility cart. Tool Room checks tools out and in."],
  ["QA", "Quality Assurance verifies designated work. This game shows orientation fiction only."],
  ["PILOT REPORTED / GROUND FIND / SCHEDULED MAINTENANCE", "How the discrepancy was discovered. Pilot reported after a sortie, ground find on the line, or scheduled maintenance work."],
] as const;
