import { AUDIO_LEVELS, music } from "./music.ts";

let context: AudioContext | null = null;

function duckBriefly(ms = AUDIO_LEVELS.duckMs): void {
  music.duck(true);
  globalThis.setTimeout(() => music.duck(false), ms);
}

function audio(): AudioContext {
  if (!context) context = new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

function tone(frequency: number, duration: number, when: number, gainValue = 0.04): void {
  const current = audio();
  const oscillator = current.createOscillator();
  const gain = current.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, current.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.0001, current.currentTime + when + duration);
  oscillator.connect(gain);
  gain.connect(current.destination);
  oscillator.start(current.currentTime + when);
  oscillator.stop(current.currentTime + when + duration);
}

export const sfx = {
  unlock(): void {
    audio();
  },
  move(): void {
    tone(440, 0.04, 0, 0.03);
  },
  confirm(): void {
    tone(660, 0.07, 0, 0.04);
  },
  wrong(): void {
    duckBriefly();
    tone(150, 0.16, 0, 0.05);
  },
  blocked(): void {
    duckBriefly();
    tone(220, 0.12, 0, 0.04);
  },
  clear(): void {
    tone(523, 0.07, 0, 0.04);
    tone(784, 0.1, 0.08, 0.04);
  },
  warning(): void {
    duckBriefly();
    tone(880, 0.05, 0, 0.03);
    tone(660, 0.05, 0.08, 0.03);
  },
  /** FUEL PUMPS: a steady pump's short hum. */
  hum(): void {
    tone(98, 0.3, 0, 0.025);
  },
  /** FUEL PUMPS: the stuttering pump, broken into uneven blips. */
  stutter(): void {
    tone(98, 0.06, 0, 0.03);
    tone(98, 0.05, 0.1, 0.03);
    tone(98, 0.08, 0.22, 0.03);
  },
  saved(): void {
    tone(523, 0.08, 0, 0.04);
    tone(659, 0.08, 0.1, 0.04);
    tone(784, 0.14, 0.2, 0.05);
  },
  start(): void {
    tone(330, 0.06, 0, 0.04);
    tone(494, 0.08, 0.07, 0.04);
  },
  launch(): void {
    tone(180, 0.12, 0, 0.05);
    tone(280, 0.14, 0.08, 0.05);
    tone(420, 0.18, 0.16, 0.06);
    tone(640, 0.22, 0.28, 0.05);
  },
};
