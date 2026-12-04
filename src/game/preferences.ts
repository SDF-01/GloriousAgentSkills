/**
 * Player comfort settings that last between visits: reduced motion and music.
 *
 * Reduced motion follows the system's prefers-reduced-motion setting until the player
 * flips it in the hangar menu; after that their choice wins on every scene. Storage can
 * be blocked (Safari "Block all cookies" throws on any access), so every read and write
 * is guarded and the setting still applies for the current visit. Phaser-free for tests.
 */
const KEY = "redx.prefs.v1";

type Stored = { reducedMotion?: boolean; musicMuted?: boolean };
type Store = Pick<Storage, "getItem" | "setItem">;

let session: Stored = {};

function store(storage?: Store): Store | undefined {
  try {
    return storage ?? localStorage;
  } catch {
    return undefined;
  }
}

function read(storage?: Store): Stored {
  try {
    const raw = store(storage)?.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    const row = typeof parsed === "object" && parsed !== null ? parsed as Record<string, unknown> : {};
    const saved: Stored = {};
    if (typeof row.reducedMotion === "boolean") saved.reducedMotion = row.reducedMotion;
    if (typeof row.musicMuted === "boolean") saved.musicMuted = row.musicMuted;
    return { ...saved, ...session };
  } catch {
    return { ...session };
  }
}

function write(change: Stored, storage?: Store): void {
  session = { ...session, ...change };
  try {
    store(storage)?.setItem(KEY, JSON.stringify(read(storage)));
  } catch {
    // Storage blocked: the setting still applies until the page closes.
  }
}

function systemPrefersReduced(): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function reducedMotion(storage?: Store, system = systemPrefersReduced): boolean {
  return read(storage).reducedMotion ?? system();
}

export function setReducedMotion(on: boolean, storage?: Store): void {
  write({ reducedMotion: on }, storage);
}

export function musicMuted(storage?: Store): boolean {
  return read(storage).musicMuted ?? false;
}

export function setMusicMuted(muted: boolean, storage?: Store): void {
  write({ musicMuted: muted }, storage);
}

/** Test hook: forget settings made during this page visit. */
export function resetSessionPreferences(): void {
  session = {};
}
