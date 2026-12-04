/** Word wrap for the hangar speech bubble and panels. Phaser-free for tests. */

/** Expediter bubble: 27 columns by 6 lines at scale 0.78. At 20 x 4, "...tell me what support you need." lost "need." */
export const SPEECH_COLUMNS = 27;
export const SPEECH_MAX_LINES = 6;

export function speechLines(text: string): string[] {
  return wrapSpeech(text, SPEECH_COLUMNS, SPEECH_MAX_LINES);
}

/** True when the whole line shows in the bubble. */
export function fitsSpeechBubble(text: string): boolean {
  return wrapSpeech(text, SPEECH_COLUMNS, Number.MAX_SAFE_INTEGER).length <= SPEECH_MAX_LINES;
}

export function wrapSpeech(text: string, columns: number, maxLines = 8): string[] {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > columns) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1] ?? "";
  // Show truncation so Expediter speech does not silently drop the verb.
  const ellipsis = "...";
  kept[maxLines - 1] = last.length + ellipsis.length <= columns
    ? `${last}${ellipsis}`
    : `${last.slice(0, Math.max(0, columns - ellipsis.length))}${ellipsis}`;
  return kept;
}
