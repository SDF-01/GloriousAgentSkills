import { wrapText } from "./font.ts";

export function choiceSlots(count: number): { x: number; y: number; width: number; height: number }[] {
  if (!Number.isInteger(count) || count < 1 || count > 4) throw new Error("The cabinet supports one to four choices");
  const gap = 8;
  const width = Math.floor((464 - gap * (count - 1)) / count);
  return Array.from({ length: count }, (_, index) => ({ x: 8 + index * (width + gap), y: 202, width, height: 44 }));
}

export function compactLines(text: string, columns = 76, rows = 2): string[] {
  const lines = wrapText(text, columns);
  if (lines.length <= rows) return lines;
  return [...lines.slice(0, rows - 1), `${lines[rows - 1]!.slice(0, columns - 3).trimEnd()}...`];
}

export function textPages(text: string, columns = 60, rows = 6): string[][] {
  if (!Number.isInteger(columns) || !Number.isInteger(rows) || columns < 1 || rows < 1) throw new Error("Text pages require positive integer dimensions");
  const lines = text.replace(/;/g, ".").split("\n").flatMap((paragraph) => wrapText(paragraph, columns));
  const pages: string[][] = [];
  for (let index = 0; index < lines.length; index += rows) pages.push(lines.slice(index, index + rows));
  return pages;
}
