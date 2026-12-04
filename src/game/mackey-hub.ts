/**
 * Mackey hangar hub fork (inspect / troubleshoot / prepare).
 * Pure decision helper extracted from SortieScene.applyHubAction.
 */

export type MackeyHubAction = "inspect" | "troubleshoot" | "prepare";

/** True while the F-15EX generator job is still on the Mackey inspect/troubleshoot/prepare fork. */
export function isMackeyHubMode(args: {
  useMackeyHud: boolean;
  sortieId: string;
  answeredQuestionCount: number;
  busy: boolean;
}): boolean {
  return (
    args.useMackeyHud
    && args.sortieId === "f15ex-generator"
    && args.answeredQuestionCount < 2
    && !args.busy
  );
}

export type MackeyHubResult =
  | { kind: "openReport" }
  | { kind: "prdBackground"; reply: string; radio: { title: string; line: string } }
  | { kind: "prepareBlocked"; radio: { title: string; line: string } };

export function resolveMackeyHubAction(action: MackeyHubAction): MackeyHubResult {
  switch (action) {
    case "inspect":
      return { kind: "openReport" };
    case "troubleshoot":
      return {
        kind: "prdBackground",
        reply: "PRD confirms the writeup and pilot reset. You still need to inspect the aircraft.",
        radio: {
          title: "TSGT. MARTINEZ",
          line: "PRD is background. Open the job card, then pick INSPECT THE AIRCRAFT in the BAY.",
        },
      };
    case "prepare":
      return {
        kind: "prepareBlocked",
        radio: {
          title: "TSGT. MARTINEZ",
          line: "Finish the writeup and inspection first. Then we talk prepare for the next sortie.",
        },
      };
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}
