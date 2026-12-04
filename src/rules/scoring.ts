import type { Sortie, SortieNode } from "./types.ts";

export const BLOCKER_POINTS = 1000;
export const PRIMARY_POINTS = 5000;
export const COMPLETION_BONUS = 10000;

export function orderedNodes(sortie: Sortie): SortieNode[] {
  const pending = [...sortie.nodes];
  const done: SortieNode[] = [];
  let spins = 0;
  while (pending.length > 0 && spins <= sortie.nodes.length) {
    spins += 1;
    const ready = pending.filter((node) =>
      node.blockedBy.every((id) => done.some((item) => item.id === id)),
    );
    ready.sort((a, b) => {
      if (a.role !== b.role) return a.role === "blocker" ? -1 : 1;
      return a.id.localeCompare(b.id);
    });
    const next = ready[0];
    if (!next) break;
    done.push(next);
    const index = pending.findIndex((node) => node.id === next.id);
    pending.splice(index, 1);
  }
  return done;
}

export function parallelNote(
  sortie: Sortie,
  dutyTitle: (code: string) => string,
): string | null {
  const blockers = sortie.nodes.filter((node) => node.role === "blocker");
  const groups = new Map<string, SortieNode[]>();
  for (const node of blockers) {
    const key = [...node.blockedBy].sort().join("|");
    const list = groups.get(key) ?? [];
    list.push(node);
    groups.set(key, list);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const names = group.map((node) => dutyTitle(node.afscCode));
    if (names.length === 2) return `${names[0]} and ${names[1]} can go in either order.`;
    const last = names[names.length - 1];
    return `${names.slice(0, -1).join(", ")} and ${last} can go in either order.`;
  }
  return null;
}

export function chainLines(
  sortie: Sortie,
  dutyTitle: (code: string) => string,
): string[] {
  return orderedNodes(sortie).map((node, index) => {
    const role = node.role === "primary" ? "PRIMARY" : "BLOCKER";
    const name = node.label.length > 0 ? node.label : dutyTitle(node.afscCode);
    return `${index + 1}. ${dutyTitle(node.afscCode)} ${name} ${role}`;
  });
}
