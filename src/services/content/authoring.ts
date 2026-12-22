/**
 * Small helpers used by content/pages/pNNN.ts. They only give printed text a structure and
 * stable IDs; they never change the text itself (apart from NFC normalisation).
 */
import type { ArabicKind, BannerSection, Element, GridSection, Run, Section, TableSection, VerseSection } from '@/types/content';

import { audioIdFor, classifyAr, nfc, ownClipId, splitArabic } from './audioId';

/**
 * Element factory scoped to one section: IDs are `<sectionId>/<audioId>`, repeats get `~2`, `~3`.
 * Items whose text is in `ownClips` play a clip recorded for this page alone. Their element ID keeps the
 * shared audio ID, so progress and scan hotspots are not affected.
 */
export function scope(sectionId: string, ownClips: string[] = []) {
  const own = new Set(ownClips.map(nfc));
  const seen = new Map<string, number>();
  return function el(text: string, opts: { kind?: ArabicKind; bn?: string } = {}): Element {
    const ar = nfc(text);
    const kind = opts.kind ?? classifyAr(ar);
    const sharedId = audioIdFor(ar, kind);
    const n = (seen.get(sharedId) ?? 0) + 1;
    seen.set(sharedId, n);
    const id = n === 1 ? `${sectionId}/${sharedId}` : `${sectionId}/${sharedId}~${n}`;
    const audioId = own.has(ar) ? ownClipId(sharedId, sectionId.split('.')[0]) : sharedId;
    return opts.bn ? { id, ar, kind, audioId, bn: nfc(opts.bn) } : { id, ar, kind, audioId };
  };
}

/** Grid of tappable items, given in reading order (right-to-left, top-to-bottom). */
export function grid(
  id: string,
  columns: number,
  items: string[],
  opts: { size?: GridSection['size']; kind?: ArabicKind; caption?: string; rowLengths?: number[] } = {},
): GridSection {
  const el = scope(id);
  const section: GridSection = { id, kind: 'grid', columns, cells: items.map((t) => el(t, { kind: opts.kind })) };
  if (opts.size) section.size = opts.size;
  if (opts.rowLengths) section.rowLengths = opts.rowLengths;
  if (opts.caption) section.caption = nfc(opts.caption);
  return section;
}

/**
 * Arabic text in a mixed line → runs. Isolated letters ("ج ش ي") become one tappable run each,
 * exactly as splitArabic splits them for the recording list.
 */
export function arRuns(el: ReturnType<typeof scope>, text: string): Run[] {
  return splitArabic(text).map((seg) => {
    const e = el(seg);
    return { ar: e.ar, el: e };
  });
}

/**
 * A printed mark between segments: ○ ◆ • ▪ ■, or an ayah-end sign with its number and any pause sign
 * or ruku sign (ع) printed on it ("۝٥ؕ", "۝٧ع"). Marks are shown, never tapped.
 */
const MARK_PIECE = /(\s*(?:[○◆•▪■]|۝[٠-٩]*[ؕۖۗۘۙۚۛ]*(?:ع(?=\s|$))?)\s*)/;
const isMarkPiece = (part: string) => /^\s*(?:[○◆•▪■]|۝[٠-٩]*[ؕۖۗۘۙۚۛ]*(?:ع)?)\s*$/.test(part) && part.trim() !== '';

/**
 * Quranic / dua lines, split at their printed marks (○ ◆ • ▪ ۝) into tappable segments.
 * `marks[line][j]` is the mark printed after segment j ('' if none); it is stored only when it differs
 * from the plain pattern (`separator` between segments, nothing at the end of a line).
 * With `flow`, the printed lines are one running text: a phrase that continues onto the next printed
 * line stays one segment, and the section is a single wrapped line on screen.
 * `ownClips` lists segments that have a recording for this page alone (see `scope`).
 */
export function verse(id: string, lines: string[], separator = '○', opts: { flow?: boolean; ownClips?: string[] } = {}): VerseSection {
  const el = scope(id, opts.ownClips);
  const src = opts.flow ? [lines.map((l) => nfc(l).trim()).join(' ')] : lines.map(nfc);
  const out: Element[][] = [];
  const marks: string[][] = [];
  let plain = true;
  for (const line of src) {
    const segs: Element[] = [];
    const after: string[] = [];
    for (const part of line.split(MARK_PIECE)) {
      if (isMarkPiece(part)) {
        if (segs.length > 0 && after[after.length - 1] === '') after[after.length - 1] = part.trim();
        continue;
      }
      const pieces = splitArabic(part);
      pieces.forEach((seg, k) => {
        segs.push(el(seg));
        // Isolated letters split out of one printed run are separated like the rest of the section.
        after.push(k < pieces.length - 1 ? separator : '');
      });
    }
    after.forEach((m, j) => {
      if (m !== (j < after.length - 1 ? separator : '')) plain = false;
    });
    out.push(segs);
    marks.push(after);
  }
  for (const t of opts.ownClips ?? []) {
    if (!out.flat().some((e) => e.ar === nfc(t))) throw new Error(`${id}: ownClips text is not an item: "${t}"`);
  }
  const s: VerseSection = { id, kind: 'verse', lines: out, separator };
  if (!plain) s.marks = marks;
  return s;
}

/**
 * Words printed with a trailing stop sign ("نَوْمُ ○"). The word is tappable (its recording is the word
 * alone, as in the book-wide recording list) and the sign is shown beside it, as printed. `items` are in
 * reading order; each table row holds `columns` cells.
 */
export function stopTable(id: string, columns: number, items: string[], mark = '○'): TableSection {
  const el = scope(id);
  const cells: Run[][] = items.map((t) => {
    const s = nfc(t).trim();
    const word = s.endsWith(mark) ? s.slice(0, -mark.length).trim() : s;
    const e = el(word);
    const run: Run = { ar: e.ar, el: e };
    return word === s ? [run] : [run, { ar: mark }];
  });
  const rows: TableSection['rows'] = [];
  for (let i = 0; i < cells.length; i += columns) {
    const row = cells.slice(i, i + columns);
    while (row.length < columns) row.push([]);
    // Tables are laid out left to right; reading order is right to left.
    rows.push({ id: `${id}.r${rows.length + 1}`, cells: row.reverse() });
  }
  return { id, kind: 'table', widths: Array.from({ length: columns }, () => 1), rows };
}

/**
 * A surah's header row as printed: ayah count | name | ruku count (right to left). The name is tappable;
 * the counts are shown only. Tables are laid out left to right, so the cells are reversed.
 */
export function surahHeader(id: string, ayat: string, name: string, ruku: string): TableSection {
  const e = scope(id)(name);
  return {
    id,
    kind: 'table',
    widths: [1, 2, 1],
    rows: [{ id: `${id}.r1`, cells: [[arText(ruku)], [{ ar: e.ar, el: e }], [arText(ayat)]] }],
  };
}

export function banner(id: string, bnText?: string, arTextValue?: string): BannerSection {
  const s: BannerSection = { id, kind: 'banner' };
  if (bnText) s.bn = nfc(bnText);
  if (arTextValue) s.ar = nfc(arTextValue);
  return s;
}

/** Forces a line break inside a table cell or mixed line. */
export const br: Run = { bn: '\n' };

/** Space-separated letters as printed in a row → individual items. */
export const letters = (s: string) => nfc(s).split(/\s+/).filter(Boolean);

export const bn = (text: string): Run => ({ bn: nfc(text) });
/** Arabic shown as text only (a heading, not taught as a sound). */
export const arText = (text: string): Run => ({ ar: nfc(text) });

export function heading(id: string, ...runs: Run[]): Section {
  return { id, kind: 'heading', runs };
}

/**
 * A grid with its printed label above it (e.g. "মাখরাজ - ১" over a 3×4 drill block).
 * Gives the heading `<id>-label` and the grid `<id>`.
 */
export function labelledGrid(
  id: string,
  label: string,
  columns: number,
  items: string[],
  opts: Parameters<typeof grid>[3] = {},
): Section[] {
  return [heading(`${id}-label`, bn(label)), grid(id, columns, items, opts)];
}

export function para(id: string, text: string, style: 'bullet' | 'note' | 'plain' | 'numbered' = 'plain'): Section {
  return { id, kind: 'paragraph', runs: [bn(text)], style };
}
