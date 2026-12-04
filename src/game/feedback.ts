/** Local feedback stub. No personal name or network call. */

export type FeedbackNote = {
  jobId: string;
  airframeId?: string;
  baseId?: string;
  note: string;
  createdAt: string;
};

const KEY = "airpower.feedback.v1";

export function feedbackFields(): readonly string[] {
  return ["jobId", "note", "airframeId", "baseId", "createdAt"];
}

/**
 * Saves a note locally. Returns null when browser storage is blocked or full so the
 * caller can say so instead of claiming success.
 * `localStorage` is resolved inside the try: as a default parameter it was evaluated
 * before any guard and threw on storage-blocking browsers.
 */
export function saveFeedback(entry: Omit<FeedbackNote, "createdAt">, storage?: Storage): FeedbackNote | null {
  const record: FeedbackNote = { ...entry, createdAt: new Date().toISOString() };
  try {
    const store = storage ?? localStorage;
    const prior = loadFeedback(store);
    store.setItem(KEY, JSON.stringify([record, ...prior].slice(0, 50)));
    return record;
  } catch {
    return null;
  }
}

export function loadFeedback(storage?: Storage): FeedbackNote[] {
  try {
    const raw = (storage ?? localStorage).getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isNote) : [];
  } catch {
    return [];
  }
}

function isNote(value: unknown): value is FeedbackNote {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return typeof row.jobId === "string" && typeof row.note === "string" && typeof row.createdAt === "string";
}
