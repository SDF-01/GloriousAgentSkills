export const SELECTION_CARDS = ["f22a", "f15ex", "c17a", "awacs", "kc135r", "c130j", "uh60", "hh60"] as const;

export function selectionCardKey(id: string): string {
  return `card-${id}`;
}
