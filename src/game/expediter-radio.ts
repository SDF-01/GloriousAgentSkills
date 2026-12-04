import { CODE } from "../content/afsc.ts";
import type { Sortie, SortieNode } from "../rules/types.ts";
import { crewLook } from "./crew-look.ts";

/** Compact Expediter radio copy for the hangar strip. Training fiction only. */

export type RadioBeat = {
  title: string;
  line: string;
};

export function idleRadioLine(mds: string): RadioBeat {
  return {
    title: "EXPEDITER NET",
    line: `${mds} bay is open. Call for a shop or a cart. Tap HELP for PRD and symbol words.`,
  };
}

export function generatorDebriefLine(): RadioBeat {
  return {
    title: "TSGT MARTINEZ",
    line: "Code 3 gen. Inspect first, then fix and prep to fly.",
  };
}

export function ageTooEarlyLine(): RadioBeat {
  return {
    title: "TSGT MARTINEZ",
    line: "You might want to at least inspect the jet before you start calling for AGE.",
  };
}

export function electricalFriendlyLine(): RadioBeat {
  return {
    title: "E AND E",
    line: "Okay. Yeah man, let's just look at the generators to start off.",
  };
}

/**
 * Shop voice for radio titles so speakerFor can swap portrait/role.
 * Expediter stays on log / dispatch; shops speak their own clears.
 */
export function shopRadioTitle(afscCode: string): string {
  if (afscCode === "PROSUPER") return "PRO SUPER";
  if (afscCode === "CLEAR") return "7 LVL";
  if (afscCode === "OPS") return "OPS";
  if (afscCode === "EXPEDITER") return "EXPEDITER";
  if (afscCode === CODE.electrical) return "E AND E";
  if (afscCode === CODE.age || afscCode.startsWith("AGE-")) return "AGE";
  const badge = crewLook(afscCode).badge;
  const map: Record<string, string> = {
    AV: "AVIONICS",
    HYD: "HYDRAULICS",
    ENG: "PROPULSION",
    FUEL: "FUELS",
    NDI: "NDI",
    STR: "STR",
    ARM: "ARM",
    MUN: "MUN",
    CREW: "CREW CHIEF",
    EGR: "EGRESS",
    EXP: "EXPEDITER",
    SUPER: "PRO SUPER",
    "7 LVL": "7 LVL",
    "E&E": "E AND E",
    AGE: "AGE",
    OPS: "OPS",
    SHOP: "SHOP",
  };
  return map[badge] ?? badge;
}

export function radioForNode(node: SortieNode): RadioBeat {
  switch (node.kind) {
    // Said as the step finishes, so each line reports what just happened. Several used to
    // describe the step before it ("Open the debrief, find the area" once both were done,
    // "Ops check next" once it had passed), and every repair said "Support inbound".
    case "log":
      return {
        title: "EXPEDITER",
        line: "Copy. Standing by. Tell me who or what you need at the jet.",
      };
    case "equipment":
      return {
        title: "AGE",
        line: node.clearedReply
          || (node.label
            ? `${node.label} is rolling. Hold the bay clear.`
            : "AGE is rolling. Hold the bay clear until they set the gear."),
      };
    case "task":
      return {
        title: shopRadioTitle(node.afscCode),
        line: node.clearedReply || `${node.label}: done.`,
      };
    case "ops":
      return {
        title: "OPS",
        line: "Ops check passed. The system works.",
      };
    case "clear":
      return {
        title: "7 LVL",
        line: "A 7-level signed off the Red X.",
      };
    case "release":
      return {
        title: "PRO SUPER",
        line: "Forms and jet look good. Release signed. You can launch.",
      };
    case "dispatch":
      return {
        title: "EXPEDITER",
        line: "Next call is on the net. Name the shop and the gear.",
      };
    case "check":
      return idleRadioLine("AIRCRAFT");
    default: {
      const unreachable: never = node.kind;
      return { title: "EXPEDITER", line: String(unreachable) };
    }
  }
}

export function erWalkaroundDenyCopy(): RadioBeat {
  return {
    title: "PRO SUPER",
    line: "Hold launch. Film on the canopy. Get it cleaned, then ask me for release again.",
  };
}

export function erApproveCopy(): RadioBeat {
  return {
    title: "PRO SUPER",
    line: "Forms and jet look good. Exceptional release signed. You can launch.",
  };
}

/**
 * Expediter hint for a job's "what should the team check?" step. It points back at the
 * job's own finding and leaves the pick to the player; it used to name the answer
 * ("Pick CHECK THE CANOPY in the BAY").
 */
export function checkHintLine(sortie: Pick<Sortie, "checks" | "correctCheckId" | "questions">): string {
  const finding = sortie.questions.find((question) => question.ask === "finding");
  const said = finding?.choices.find((choice) => choice.id === finding.correctId)?.label;
  const prd = sortie.checks.some((item) => item.id === "prd");
  const lead = said ? `The card says ${said.replace(/\.\s*$/, "").toUpperCase()}. Which check fits that?` : "Read the card again. Which check fits the finding?";
  return `${lead}${prd ? " PRD is only background." : ""}`;
}
