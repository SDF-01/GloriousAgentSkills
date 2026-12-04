export type SavedScore = {
  initials: string;
  score: number;
  mds: string;
  rank?: string;
  scoringVersion?: "learning-v1";
};

const KEY = "redx.scores.v1";

function isScore(value: unknown): value is SavedScore {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.initials === "string" &&
    typeof row.score === "number" && Number.isFinite(row.score) && row.score >= 0 &&
    typeof row.mds === "string" &&
    (row.rank === undefined || typeof row.rank === "string") &&
    (row.scoringVersion === undefined || row.scoringVersion === "learning-v1")
  );
}

export function loadScores(): SavedScore[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every(isScore)) {
    throw new Error("Saved scores have an invalid format. Existing data has not been changed.");
  }
  return [...parsed].sort((a, b) => b.score - a.score).slice(0, 10);
}

export function scoreLabel(score: SavedScore): string {
  return score.scoringVersion === "learning-v1" ? "Learning points" : "Legacy arcade scoring";
}

/**
 * Whether a finished run may enter initials. A run with no maintenance points (the
 * opening teaser flight records score 0 and offers HIGH SCORES) never qualifies;
 * it used to take a board slot whenever fewer than ten scores were saved.
 */
export function qualifies(score: number, scores: readonly SavedScore[]): boolean {
  if (!Number.isFinite(score) || score <= 0) return false;
  return scores.length < 10 || score >= (scores[9]?.score ?? 0);
}

export function saveScore(entry: SavedScore): SavedScore[] {
  if (!isScore(entry) || !/^[A-Z]{3}$/.test(entry.initials)) throw new Error("Enter three letters for your initials.");
  const next = [entry, ...loadScores()].sort((a, b) => b.score - a.score).slice(0, 10);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

/**
 * Erase every saved score (HIGH SCORES > RESET SCORES, after a confirmation step).
 * Also the way out when the saved list is unreadable. False when storage is blocked.
 */
export function clearScores(storage?: Pick<Storage, "removeItem">): boolean {
  try {
    (storage ?? localStorage).removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

const SCAN_KEY = "redx.scanlines";

/**
 * Read on most scenes' create(); it must never throw. Safari with "Block all cookies"
 * throws a SecurityError on any localStorage access, which aborted create() before
 * bindKeys() on the base and aircraft screens and left keyboard players stuck.
 */
export function scanlinesEnabled(): boolean {
  try {
    return localStorage.getItem(SCAN_KEY) !== "off";
  } catch {
    return true;
  }
}

export function toggleScanlines(): boolean {
  const enabled = !scanlinesEnabled();
  try {
    localStorage.setItem(SCAN_KEY, enabled ? "on" : "off");
  } catch {
    // Storage blocked: the toggle still applies for this session.
  }
  return enabled;
}
