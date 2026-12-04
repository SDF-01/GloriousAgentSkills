import { BLOCKER_POINTS, COMPLETION_BONUS, PRIMARY_POINTS } from "./scoring.ts";
import type { Sortie, SortieState } from "./types.ts";

export function createSortieState(): SortieState {
  return {
    clearedNodeIds: [],
    score: 0,
    ledger: [],
    status: "playing",
    elapsedSeconds: 0,
    lastKind: null,
    lastReply: "",
    zoneKnown: false,
    answeredQuestionIds: [],
    missedPrompt: "",
    completedNodeId: null,
  };
}

function clone(state: SortieState, elapsedSeconds: number): SortieState {
  return {
    ...state,
    elapsedSeconds: Math.floor(elapsedSeconds),
    clearedNodeIds: [...state.clearedNodeIds],
    ledger: [...state.ledger],
    answeredQuestionIds: [...state.answeredQuestionIds],
    completedNodeId: null,
  };
}

export function miss(state: SortieState, reply: string, elapsedSeconds: number): SortieState {
  if (state.status !== "playing") return state;
  return { ...clone(state, elapsedSeconds), lastKind: "wrong", lastReply: reply };
}

export function call(
  sortie: Sortie,
  state: SortieState,
  afscCode: string,
  elapsedSeconds: number,
  dutyTitle: (code: string) => string,
  shopJob: (code: string) => string = dutyTitle,
): SortieState {
  if (state.status !== "playing") return state;
  if (sortie.questions.some((question) => !state.answeredQuestionIds.includes(question.id))) {
    return miss(state, "Let's understand the report first. Answer the reading question, then choose a teammate.", elapsedSeconds);
  }
  const next = clone(state, elapsedSeconds);
  const open = sortie.nodes.filter(
    (node) => node.afscCode === afscCode && !next.clearedNodeIds.includes(node.id),
  );
  const node = open.find((item) => item.blockedBy.every((id) => next.clearedNodeIds.includes(id)));
  if (!node) {
    const blocked = open[0];
    if (blocked) {
      const names = blocked.blockedBy
        .filter((id) => !next.clearedNodeIds.includes(id))
        .map((id) => sortie.nodes.find((item) => item.id === id))
        .filter((item) => item !== undefined)
        .map((item) => `${dutyTitle(item.afscCode)}: ${item.label.toLowerCase()}`);
      return { ...next, lastKind: "early", lastReply: `First, the team needs to finish ${names.join(" and ")}. Then this task can start. No points lost.` };
    }
    return miss(next, `${shopJob(afscCode)} That doesn't match the current task. Try another teammate. No points lost.`, elapsedSeconds);
  }
  const points = node.role === "primary" ? PRIMARY_POINTS : BLOCKER_POINTS;
  next.score += points;
  next.ledger.push({ label: node.label, points });
  next.clearedNodeIds.push(node.id);
  next.completedNodeId = node.id;
  next.lastKind = "cleared";
  next.lastReply = node.clearedReply;
  if (sortie.nodes.every((item) => next.clearedNodeIds.includes(item.id))) {
    next.score += COMPLETION_BONUS;
    next.ledger.push({ label: "Job complete", points: COMPLETION_BONUS });
    next.status = "cleared";
  }
  return next;
}
