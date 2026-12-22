/**
 * Column widths for tables with English text. The printed proportions suit short Bengali words; an English
 * word such as "Makhraj" can be wider than its column and would be cut off or broken. Pure.
 */
import type { Run } from '@/types/content';

/** Left + right padding of a table cell. */
export const CELL_PADDING = 12;
/** Average letter width of Noto Serif as a share of the text size, on the wide side. */
const LETTER = 0.64;
/** One tappable Arabic item (the 48 dp touch size). */
const ARABIC_ITEM = 48;

const WORD = /[^\s-]*[A-Za-z][^\s-]*/g;
const longestWord = (cell: Run[]) =>
  Math.max(0, ...cell.flatMap((r) => ('bn' in r ? (r.bn.match(WORD) ?? []).map((w) => w.length) : [])));

export interface TableFit {
  /** Text scale to draw the table with; never larger than asked for. */
  scale: number;
  minWidths: number[];
}

/** null when the table has no English words, so Bengali tables keep the printed proportions. */
export function fitTable(rows: Run[][][], size: number, scale: number, width: number): TableFit | null {
  const columns = Math.max(0, ...rows.map((r) => r.length));
  const letters: number[] = [];
  const fixed: number[] = [];
  for (let c = 0; c < columns; c++) {
    const cells = rows.map((r) => r[c] ?? []);
    letters.push(Math.max(...cells.map(longestWord)));
    fixed.push(cells.some((cell) => cell.some((r) => 'ar' in r)) ? ARABIC_ITEM : 0);
  }
  if (letters.every((n) => n === 0)) return null;

  const minWidths = (s: number) => letters.map((n, c) => Math.max(n * LETTER * size * s, fixed[c]) + CELL_PADDING);
  const total = (s: number) => minWidths(s).reduce((a, b) => a + b, 0);
  let fitted = scale;
  while (total(fitted) > width && fitted > 0.7) fitted = Math.round((fitted - 0.05) * 100) / 100;
  return { scale: fitted, minWidths: minWidths(fitted) };
}
