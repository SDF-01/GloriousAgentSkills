/**
 * The first two questions on every job (what symbol is on the writeup, which finding
 * matches it) are a reading check asked after the player reads the job card.
 * Closing the card used to answer both automatically, so the "comprehend" step the
 * catalog validator requires never reached the player. Phaser-free for tests.
 */
import type { Sortie, SortieState } from "../rules/types.ts";

export const READING_CHECK_ASKS = ["symbol", "finding"] as const;

export type ReadingStage = "card" | "reading" | "board";

/** card: show the job card first; reading: the reading check is pending; board: play. */
export function readingStage(
  sortie: Pick<Sortie, "questions">,
  state: Pick<SortieState, "answeredQuestionIds">,
  cardRead: boolean,
): ReadingStage {
  const pending = sortie.questions.some((question) =>
    (READING_CHECK_ASKS as readonly string[]).includes(question.ask) && !state.answeredQuestionIds.includes(question.id));
  if (!pending) return "board";
  return cardRead ? "reading" : "card";
}
