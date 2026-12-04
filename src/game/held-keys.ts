/**
 * Keys currently held, keyed by physical key (`KeyboardEvent.code`).
 *
 * Tracking by `event.key` alone leaks: press W, press Shift (the missile key), release
 * W, and the keyup reports "W" while the keydown stored "w", so pitch-up stuck on.
 * Each press is stored under its code with the key text it produced, and the matching
 * keyup clears that code whatever the key text is now. Phaser-free for tests.
 */
export class HeldKeys {
  private readonly byCode = new Map<string, string>();

  press(key: string, code: string): void {
    this.byCode.set(slot(key, code), key);
  }

  release(key: string, code: string): void {
    this.byCode.delete(slot(key, code));
  }

  /** Window blur / tab hidden: keyups will never arrive, so drop everything. */
  clear(): void {
    this.byCode.clear();
  }

  /** True when any held key matches one of the names, by code or by key text. */
  has(...names: string[]): boolean {
    for (const [code, key] of this.byCode) {
      if (names.includes(code) || names.includes(key)) return true;
    }
    return false;
  }
}

/** Some virtual keyboards send an empty code; fall back to the case-folded key. */
function slot(key: string, code: string): string {
  return code || `key:${key.toLowerCase()}`;
}
