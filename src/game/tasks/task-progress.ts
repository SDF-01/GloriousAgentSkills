/**
 * F-15EX task board progress: which badge tier each quick task has reached and the best
 * clear time per tier. Practice only, kept in this browser like the high scores. It never
 * changes maintenance (learning-v1) points. Phaser-free for tests.
 */
export const TIERS = ["bronze", "silver", "gold"] as const;
export type Tier = (typeof TIERS)[number];

export type TaskId = "generator" | "fuel" | "seat" | "avionics";

export type TaskInfo = {
  id: TaskId;
  title: string;
  /** One line under the title on the board. */
  blurb: string;
  /** False until the minigame is built; the board shows it as coming soon. */
  ready: boolean;
};

export const TASKS: readonly TaskInfo[] = [
  { id: "generator", title: "GENERATOR", blurb: "BRING GROUND POWER TO THE JET", ready: true },
  { id: "fuel", title: "FUEL PUMPS", blurb: "FIND THE PUMP THAT STUTTERS", ready: true },
  { id: "seat", title: "EJECTION SEAT", blurb: "MAKE IT SAFE, CALL EGRESS", ready: true },
  { id: "avionics", title: "AVIONICS", blurb: "FIND AND SWAP THE FAULTY BOX", ready: true },
];

export type TaskRecord = { tier: Tier | null; best: Partial<Record<Tier, number>> };
export type TaskProgress = Record<TaskId, TaskRecord>;

const KEY = "redx.tasks.v1";
type Store = Pick<Storage, "getItem" | "setItem">;

export function emptyProgress(): TaskProgress {
  return {
    generator: { tier: null, best: {} },
    fuel: { tier: null, best: {} },
    seat: { tier: null, best: {} },
    avionics: { tier: null, best: {} },
  };
}

function tierRank(tier: Tier | null): number {
  return tier === null ? -1 : TIERS.indexOf(tier);
}

/** Bronze is always open; each later tier opens once the one before it is earned. */
export function unlockedTiers(record: TaskRecord): Tier[] {
  return TIERS.filter((_, index) => index <= tierRank(record.tier) + 1);
}

/** The tier the board offers next: the first not yet earned, or gold to beat a time. */
export function nextTier(record: TaskRecord): Tier {
  return TIERS[Math.min(tierRank(record.tier) + 1, TIERS.length - 1)]!;
}

/**
 * Record a clear. Tiers open in order, so a clear of a tier that isn't open is ignored,
 * unless `anyTier` is set: the dev test launcher jumps straight to any tier and records
 * it in its own test progress.
 */
export function recordClear(progress: TaskProgress, id: TaskId, tier: Tier, ms: number, anyTier = false): TaskProgress {
  const record = progress[id];
  if (!anyTier && !unlockedTiers(record).includes(tier)) return progress;
  // 0 is a real time: the clock starts at the first tap, so a one-tap clear scores 0.0 s.
  if (!Number.isFinite(ms) || ms < 0) return progress;
  const best = record.best[tier];
  return {
    ...progress,
    [id]: {
      tier: tierRank(tier) > tierRank(record.tier) ? tier : record.tier,
      best: { ...record.best, [tier]: best === undefined ? ms : Math.min(best, ms) },
    },
  };
}

function isTier(value: unknown): value is Tier {
  return typeof value === "string" && (TIERS as readonly string[]).includes(value);
}

/** Saved progress, with anything unreadable or out of shape dropped instead of thrown. */
export function loadProgress(storage?: Store, key = KEY): TaskProgress {
  const progress = emptyProgress();
  try {
    const raw = (storage ?? localStorage).getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (typeof parsed !== "object" || parsed === null) return progress;
    for (const task of TASKS) {
      const row = (parsed as Record<string, unknown>)[task.id];
      if (typeof row !== "object" || row === null) continue;
      const { tier, best } = row as { tier?: unknown; best?: unknown };
      const record: TaskRecord = { tier: isTier(tier) ? tier : null, best: {} };
      if (typeof best === "object" && best !== null) {
        for (const [key, value] of Object.entries(best)) {
          if (isTier(key) && typeof value === "number" && Number.isFinite(value) && value > 0) record.best[key] = value;
        }
      }
      progress[task.id] = record;
    }
  } catch {
    // Blocked or corrupt storage: start fresh for this visit.
  }
  return progress;
}

export function saveProgress(progress: TaskProgress, storage?: Store, key = KEY): boolean {
  try {
    (storage ?? localStorage).setItem(key, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

/** "4.2S" style time for the pixel font. */
export function formatTime(ms: number): string {
  return `${(ms / 1000).toFixed(1)}S`;
}
