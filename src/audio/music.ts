import { musicMuted, setMusicMuted } from "../game/preferences.ts";

export type MusicCue = "loading" | "hangar" | "fight";

const BASE = `${import.meta.env.BASE_URL}audio`;

/** Bed levels (training fiction). Exported for tests and SFX duck timing. */
export const AUDIO_LEVELS = {
  volume: 0.45,
  ducked: 0.18,
  /** Default SFX duck window in ms. */
  duckMs: 240,
} as const;

const VOLUME = AUDIO_LEVELS.volume;
const DUCKED_VOLUME = AUDIO_LEVELS.ducked;

const TRACKS: Record<MusicCue, readonly string[]> = {
  loading: [`${BASE}/loading.mp3`],
  hangar: [`${BASE}/hangar_01.mp3`, `${BASE}/hangar_02.mp3`, `${BASE}/hangar_03.mp3`],
  fight: [`${BASE}/sky_ace.mp3`],
};

let player: HTMLAudioElement | null = null;
let activeCue: MusicCue | null = null;

function pickUrl(cue: MusicCue): string {
  const list = TRACKS[cue];
  if (cue === "hangar") {
    const index = Math.floor(Math.random() * list.length) % list.length;
    return list[index] ?? list[0]!;
  }
  return list[0]!;
}

function ensurePlayer(): HTMLAudioElement {
  if (!player) {
    player = new Audio();
    player.loop = true;
    player.preload = "auto";
    player.volume = VOLUME;
    if (typeof document !== "undefined" && document.body) {
      player.dataset.soundtrack = "airpower";
      document.body.appendChild(player);
    }
  }
  return player;
}

function playUrl(url: string, cue: MusicCue): void {
  const current = ensurePlayer();
  // Keep the current bed when the same cue is already playing (one hangar roll per visit).
  if (activeCue === cue && !current.paused) return;
  current.pause();
  current.src = url;
  current.loop = true;
  current.volume = VOLUME;
  activeCue = cue;
  current.dataset.cue = cue;
  if (!musicMuted()) void current.play().catch(() => undefined);
}

export const music = {
  /** Preload the loading bed so the first gesture can start instantly. */
  prime(): void {
    const current = ensurePlayer();
    if (!current.src) {
      current.src = TRACKS.loading[0]!;
      current.load();
    }
  },
  /** Start or switch beds. Hangar picks a new random track each call. */
  play(cue: MusicCue): void {
    playUrl(pickUrl(cue), cue);
  },
  /** @deprecated Prefer music.play(cue). Kept for older call sites. */
  start(): void {
    music.play("loading");
  },
  stop(): void {
    if (!player) return;
    player.pause();
    player.currentTime = 0;
    activeCue = null;
  },
  muted(): boolean {
    return musicMuted();
  },
  /** Saved between visits. Unmuting resumes the current bed. */
  setMuted(muted: boolean): void {
    setMusicMuted(muted);
    if (!player) return;
    if (muted) player.pause();
    else if (activeCue && player.src) void player.play().catch(() => undefined);
  },
  /** Soften the bed under failure/alert SFX without stopping the loop. */
  duck(on: boolean): void {
    const current = ensurePlayer();
    current.volume = on ? DUCKED_VOLUME : VOLUME;
  },
  cue(): MusicCue | null {
    return activeCue;
  },
};
