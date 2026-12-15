/**
 * Small helpers used by content/pages/pNNN.ts. They only give printed text a structure and
 * stable IDs; they never change the text itself (apart from NFC normalisation).
 */
import type { ArabicKind, BannerSection, Element, GridSection, Run, Section, VerseSection } from '@/types/content';

import { audioIdFor, classifyAr, nfc, splitArabic } from './audioId';

/** Element factory scoped to one section: IDs are `<sectionId>/<audioId>`, repeats get `~2`, `~3`. */
export function scope(sectionId: string) {
  const seen = new Map<string, number>();
  return function el(text: string, opts: { kind?: ArabicKind; bn?: string } = {}): Element {
    const ar = nfc(text);
    const kind = opts.kind ?? classifyAr(ar);
    const audioId = audioIdFor(ar, kind);
    const n = (seen.get(audioId) ?? 0) + 1;
    seen.set(audioId, n);
    const id = n === 1 ? `${sectionId}/${audioId}` : `${sectionId}/${audioId}~${n}`;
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

/** Quranic / dua lines; each printed line is split at its separators (○ ◆ •) into tappable segments. */
export function verse(id: string, lines: string[], separator = '○'): VerseSection {
  const el = scope(id);
  return { id, kind: 'verse', lines: lines.map((l) => splitArabic(l).map((seg) => el(seg))), separator };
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
