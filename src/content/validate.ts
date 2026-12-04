import { orderedNodes } from "../rules/scoring.ts";
import { ownsTask } from "../rules/troubleshoot.ts";
import type { Airframe, Category, Sortie } from "../rules/types.ts";
import { AFSCs, CODE, shopOrg } from "./afsc.ts";
import { AIRFRAMES } from "./airframes.ts";
import { BASES, type DutyBase } from "./bases.ts";
import { ALL_JOBS } from "./sorties/index.ts";
import { SOURCES } from "./sources.ts";

const BANNED = [
  "nuclear",
  "torque",
  "checklist",
  "wiring",
  "classified",
  "battle damage",
  "fom",
  "2w2",
  "pinout",
  "fault code",
];

const FIRST_TUTORIAL: Record<Category, string> = {
  fighters: "f16c",
  cargo: "c130h",
  refuelers: "kc135r",
  bombers: "b52h",
  surveillance: "awacs",
  helicopters: "uh60",
};

const CREW_FOR: Record<string, string> = {
  f16c: CODE.crewF16,
  f16d: CODE.crewF16,
  f15c: CODE.crewF15,
  f15d: CODE.crewF15,
  f15e: CODE.crewF15,
  f15ex: CODE.crewF15,
  f22a: CODE.crewF22,
  f35a: CODE.crewF35,
  a10c: CODE.crewA10,
  c130h: CODE.crewC130,
  c130j: CODE.crewC130,
  c17a: CODE.crewC17,
  c5m: CODE.crewC5,
  awacs: CODE.crewAwacs,
  uh60: CODE.crewH60,
  kc135r: CODE.crewKc135,
  kc135t: CODE.crewKc135,
  kc46a: CODE.crewKc46,
  b52h: CODE.crewB52,
  b1b: CODE.crewB1,
  b2a: CODE.crewB2,
};

const AVIONICS_FOR: Record<string, string> = {
  f16c: CODE.avionicsF16,
  f16d: CODE.avionicsF16,
  f15c: CODE.avionicsF15,
  f15d: CODE.avionicsF15,
  f15e: CODE.avionicsF15,
  f15ex: CODE.avionicsF15,
  f22a: CODE.avionicsF22,
  f35a: CODE.avionicsF35,
  a10c: CODE.avionicsA10,
  c130h: CODE.heavyAvionics,
  c130j: CODE.heavyAvionics,
  c17a: CODE.heavyAvionics,
  c5m: CODE.heavyAvionics,
  awacs: CODE.heavyAvionics,
  uh60: CODE.heavyAvionics,
  kc135r: CODE.heavyAvionics,
  kc135t: CODE.heavyAvionics,
  kc46a: CODE.heavyAvionics,
  b52h: CODE.heavyAvionics,
  b1b: CODE.heavyAvionics,
  b2a: CODE.heavyAvionics,
};

const DESKS = new Set(["EXPEDITER", "PROSUPER", "OPS", "CLEAR"]);
const SHARED = ["2A6X1", "2A6X4", "2A6X5", "2A6X6", "2A7X2", "2A7X3"] as const;

function facingText(sortie: Sortie): string {
  return [
    sortie.title ?? "",
    sortie.learningObjective,
    sortie.finding,
    ...sortie.debrief,
    ...sortie.checks.map((check) => check.label),
    ...sortie.questions.flatMap((question) => [
      question.prompt,
      question.missReply,
      question.coach ?? "",
      ...question.choices.map((choice) => choice.label),
    ]),
    ...sortie.nodes.map((node) => `${node.label} ${node.clearedReply} ${node.coach ?? ""}`),
  ]
    .join(" ")
    .toLowerCase();
}

function hasCycle(sortie: Sortie): boolean {
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const byId = new Map(sortie.nodes.map((node) => [node.id, node]));
  const walk = (id: string): boolean => {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    const node = byId.get(id);
    if (!node) return false;
    for (const blocker of node.blockedBy) {
      if (walk(blocker)) return true;
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  };
  return sortie.nodes.some((node) => walk(node.id));
}

export function validateCatalog(
  afscs = AFSCs,
  airframes = AIRFRAMES,
  sorties = ALL_JOBS,
  bases: readonly Pick<DutyBase, "name" | "airframes">[] = BASES,
): string[] {
  const errors: string[] = [];
  const afscCodes = new Set(afscs.map((afsc) => afsc.code));
  const sourceIds = new Set(SOURCES.map((source) => source.id));

  if (new Set(afscs.map((afsc) => afsc.code)).size !== afscs.length) {
    errors.push("Duplicate AFSC code.");
  }
  for (const afsc of afscs) {
    if (afsc.dutyTitle.length > 10) errors.push(`${afsc.code} duty title is too long.`);
    if (!/^[A-Z0-9 ]+$/.test(afsc.dutyTitle)) errors.push(`${afsc.code} duty title has unsupported characters.`);
    if (!sourceIds.has(afsc.sourceId)) errors.push(`${afsc.code} source is missing.`);
    if (!afsc.plainJob.trim()) errors.push(`${afsc.code} is missing a job line.`);
    if (afsc.tasks.length === 0) errors.push(`${afsc.code} is missing tasks.`);
    const jobText = `${afsc.plainJob} ${afsc.tasks.join(" ")}`.toLowerCase();
    if (jobText.includes("\u2014")) errors.push(`${afsc.code} job line contains an em dash.`);
    for (const word of BANNED) {
      if (jobText.includes(word)) errors.push(`${afsc.code} job line contains banned text: ${word}.`);
    }
  }
  if (!afscCodes.has(CODE.age)) errors.push("AGE 2A6X2 is missing.");
  if (afscCodes.has("2A7X5")) errors.push("Low observable specialty is still on the roster.");
  if (afscCodes.has("2W2X1")) errors.push("Nuclear specialty is present.");

  // Shape checks, not a fixed count or order: adding or reordering an airframe used
  // to fail "Expected 21 airframes" here, the same brittle pattern that broke pytest.
  if (airframes.length === 0) errors.push("No airframes in the catalog.");
  const airframeIds = new Set(airframes.map((airframe) => airframe.id));
  if (airframeIds.size !== airframes.length) errors.push("Duplicate airframe id.");
  for (const base of bases) {
    for (const id of base.airframes) {
      if (!airframeIds.has(id)) errors.push(`${base.name} lists ${id}, which is not in the catalog.`);
    }
  }
  if (new Set(sorties.map((sortie) => sortie.id)).size !== sorties.length) {
    errors.push("Duplicate job id.");
  }

  const jobsByAirframe = new Map<string, Sortie[]>();
  for (const sortie of sorties) {
    const list = jobsByAirframe.get(sortie.airframeId) ?? [];
    list.push(sortie);
    jobsByAirframe.set(sortie.airframeId, list);
  }

  for (const airframe of airframes) {
    const fifthGen = airframe.id === "f22a" || airframe.id === "f35a";
    const jobs = jobsByAirframe.get(airframe.id) ?? [];
    if (jobs.length < 24) errors.push(`${airframe.id} has ${jobs.length} jobs.`);
    if (!jobs.some((sortie) => sortie.id === airframe.id)) {
      errors.push(`${airframe.id} is missing its signature job.`);
    }
    for (const sortie of jobs) {
      if (sortie.smeReview !== "required") errors.push(`${sortie.id} is missing SME review.`);
      if (sortie.sourceIds.length === 0 || !sortie.sourceIds.includes("training-fiction")) {
        errors.push(`${sortie.id} is missing training-fiction source.`);
      }
      for (const sourceId of sortie.sourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${sortie.id} cites unknown source ${sourceId}.`);
      }
      if (!sortie.nodes.some((node) => node.role === "primary")) {
        errors.push(`${sortie.id} has no primary.`);
      }
      if (sortie.nodes.length < 2) errors.push(`${sortie.id} is a one-call writeup.`);
      if (facingText(sortie).includes("who owns")) errors.push(`${sortie.id} still asks who owns it.`);
      if (sortie.finding.length > 33) errors.push(`${sortie.id} finding is too long.`);
      if (sortie.checks.length < 2 || sortie.checks.length > 3) {
        errors.push(`${sortie.id} needs two or three checks.`);
      }
      for (const line of sortie.debrief) {
        if (line.length > 33) errors.push(`${sortie.id} debrief line is too long.`);
      }
      for (const check of sortie.checks) {
        if (check.label.length > 28) errors.push(`${sortie.id} check label is too long.`);
      }
      if (!sortie.nodes.some((node) => node.kind === "log" && node.afscCode === "EXPEDITER")) {
        errors.push(`${sortie.id} does not open support with the Expediter.`);
      }
      if (sortie.nodes.some((node) => node.afscCode === "MOC")) {
        errors.push(`${sortie.id} still references MOC (removed).`);
      }
      const asks = new Set(sortie.questions.map((question) => question.ask));
      if (sortie.questions.length !== 4 || asks.size !== 4) {
        errors.push(`${sortie.id} needs a symbol, finding, zone, and check question.`);
      }
      const checkQuestion = sortie.questions.find((question) => question.ask === "check");
      if (!checkQuestion || checkQuestion.correctId !== sortie.correctCheckId) {
        errors.push(`${sortie.id} check does not match the finding.`);
      }
      for (const question of sortie.questions) {
        if (!question.choices.some((choice) => choice.id === question.correctId)) {
          errors.push(`${sortie.id} question ${question.id} has no correct choice.`);
        }
        if (sortie.tutorial && !question.coach?.trim()) {
          errors.push(`${sortie.id} beginner question ${question.id} is missing a guide line.`);
        }
      }
      if (!sortie.nodes.some((node) => node.kind === "task")) errors.push(`${sortie.id} has no specialty task.`);
      if (!sortie.nodes.some((node) => node.kind === "ops" && node.afscCode === "OPS")) {
        errors.push(`${sortie.id} has no operational check.`);
      }
      const needsClear = sortie.symbol === "RED X";
      const hasClear = sortie.nodes.some((node) => node.kind === "clear" && node.afscCode === "CLEAR");
      if (needsClear !== hasClear) errors.push(`${sortie.id} Red X clear does not match the symbol.`);
      const decoys = sortie.checks.filter((check) => check.id !== sortie.correctCheckId);
      for (const decoy of decoys) {
        if (sortie.nodes.some((node) => node.afscCode === decoy.id)) {
          errors.push(`${sortie.id} decoy check matches a real action.`);
        }
      }
      if (hasCycle(sortie) || orderedNodes(sortie).length !== sortie.nodes.length) {
        errors.push(`${sortie.id} chain is not a valid DAG.`);
      }
      const text = facingText(sortie);
      if (text.includes("\u2014")) errors.push(`${sortie.id} contains an em dash.`);
      for (const word of BANNED) {
        if (text.includes(word)) errors.push(`${sortie.id} contains banned text: ${word}.`);
      }
      for (const node of sortie.nodes) {
        if (!node.label.trim()) errors.push(`${sortie.id} action is missing a label.`);
        if (node.kind === "task") {
          if (!afscCodes.has(node.afscCode) || node.afscCode === CODE.age) {
            errors.push(`${sortie.id} task ${node.afscCode} is not an aircraft specialty.`);
          }
          if (!airframe.roster.includes(node.afscCode)) {
            errors.push(`${sortie.id} calls ${node.afscCode}, which is not on this aircraft.`);
          }
          if (node.afscCode === CODE.structures && node.label.toUpperCase().includes("OPEN")) {
            errors.push(`${sortie.id} asks structures to open access.`);
          }
          if (!ownsTask(node.afscCode, node.label, fifthGen)) {
            errors.push(`${sortie.id} gives ${node.afscCode} a task outside its job: ${node.label}.`);
          }
          if (fifthGen && (node.afscCode === CODE.hydraulics || node.afscCode === CODE.electrical)) {
            errors.push(`${sortie.id} calls a hydraulics or electrical shop on a fifth generation jet.`);
          }
        } else if (node.kind === "equipment") {
          if (node.afscCode !== CODE.age) errors.push(`${sortie.id} equipment call is not AGE.`);
        } else if (
          node.kind === "log"
          || node.kind === "dispatch"
          || node.kind === "release"
          || node.kind === "ops"
          || node.kind === "clear"
        ) {
          if (!DESKS.has(node.afscCode)) errors.push(`${sortie.id} desk ${node.afscCode} is not a support desk.`);
        } else if (node.kind === "check") {
          if (!sortie.checks.some((check) => check.id === node.afscCode)) {
            errors.push(`${sortie.id} check is not one of the listed checks.`);
          }
        } else {
          const unreachable: never = node.kind;
          errors.push(`${sortie.id} has an unknown action ${unreachable}.`);
        }
        for (const blocker of node.blockedBy) {
          if (!sortie.nodes.some((item) => item.id === blocker)) {
            errors.push(`${sortie.id} blocker ${blocker} is missing.`);
          }
        }
      }
      if (!sortie.tutorial && sortie.nodes.some((node) => node.coach)) {
        errors.push(`${sortie.id} has a guide outside beginner mode.`);
      }
    }
    for (const code of airframe.roster) {
      if (!afscCodes.has(code)) errors.push(`${airframe.id} roster has unknown ${code}.`);
      if (code === CODE.age || code === "2A7X5") errors.push(`${airframe.id} roster includes ${code}.`);
    }
    for (const code of SHARED) {
      if (fifthGen && (code === CODE.hydraulics || code === CODE.electrical)) continue;
      if (!airframe.roster.includes(code)) errors.push(`${airframe.id} is missing ${code}.`);
    }
    if (fifthGen && (airframe.roster.includes(CODE.hydraulics) || airframe.roster.includes(CODE.electrical))) {
      errors.push(`${airframe.id} still carries a hydraulics or electrical shop.`);
    }
    const hasBackshop = airframe.roster.includes(CODE.backshop);
    if ((airframe.category === "fighters") !== hasBackshop) {
      errors.push(`${airframe.id} backshop roster does not match the airframe.`);
    }
    const combat = airframe.category === "fighters" || airframe.category === "bombers";
    const hasArmament = airframe.roster.includes("2W1X1");
    const hasMunitions = airframe.roster.includes("2W0X1");
    if (combat && (!hasArmament || !hasMunitions)) {
      errors.push(`${airframe.id} is missing armament or munitions.`);
    }
    if (!combat && (hasArmament || hasMunitions)) {
      errors.push(`${airframe.id} shows a munitions column.`);
    }
    const hasEgress = airframe.roster.includes("2A6X3");
    if (combat !== hasEgress) errors.push(`${airframe.id} egress roster does not match the airframe.`);
  }

  for (const category of Object.keys(FIRST_TUTORIAL) as Category[]) {
    const first = airframes.find((airframe) => airframe.category === category);
    const jobs = first ? (jobsByAirframe.get(first.id) ?? []) : [];
    const guided = jobs.filter((sortie) => sortie.tutorial);
    const sortie = guided[0];
    // Surveillance and helicopters use the signature job as the guided face without a separate tutorial flag.
    if (category === "surveillance" || category === "helicopters") {
      if (!first || first.id !== FIRST_TUTORIAL[category] || !jobs.some((job) => job.id === first.id)) {
        errors.push(`${category} signature job is missing.`);
      }
      continue;
    }
    if (!first || first.id !== FIRST_TUTORIAL[category] || guided.length !== 1 || !sortie) {
      errors.push(`${category} tutorial is not the first jet.`);
      continue;
    }
    const kinds = new Set(sortie.nodes.map((node) => node.kind));
    if (
      !kinds.has("log") ||
      !sortie.questions.some((question) => question.ask === "check") ||
      !kinds.has("task") ||
      !kinds.has("ops")
    ) {
      errors.push(`${category} tutorial is missing the full action chain.`);
    }
    if (sortie.nodes.some((node) => !node.coach?.trim())) {
      errors.push(`${category} beginner jet is missing a guide line.`);
    }
  }

  for (const airframe of airframes) {
    if (airframe.id === FIRST_TUTORIAL[airframe.category]) continue;
    const jobs = jobsByAirframe.get(airframe.id) ?? [];
    if (jobs.some((sortie) => sortie.tutorial)) {
      errors.push(`${airframe.id} has a beginner job outside the first jet.`);
    }
  }

  for (const airframe of airframes) {
    const crew = CREW_FOR[airframe.id];
    const avionics = AVIONICS_FOR[airframe.id];
    if (!crew || !airframe.roster.includes(crew)) errors.push(`${airframe.id} crew chief shred is wrong.`);
    if (avionics && !airframe.roster.includes(avionics)) errors.push(`${airframe.id} avionics shred is wrong.`);
    const otherCrew = Object.values(CREW_FOR).filter((code) => code !== crew);
    if (otherCrew.some((code) => airframe.roster.includes(code))) {
      errors.push(`${airframe.id} carries another aircraft crew shred.`);
    }
    const otherAvionics = Object.values(AVIONICS_FOR).filter((code) => code !== avionics);
    if (otherAvionics.some((code) => airframe.roster.includes(code))) {
      errors.push(`${airframe.id} carries another aircraft avionics shred.`);
    }
  }

  return errors;
}

export function rosterOrgs(airframe: Airframe): Array<"AMU" | "MXS" | "MUNS"> {
  const orgs = new Set(airframe.roster.map((code) => shopOrg(airframe.category, code)));
  return (["AMU", "MXS", "MUNS"] as const).filter((org) => orgs.has(org));
}
