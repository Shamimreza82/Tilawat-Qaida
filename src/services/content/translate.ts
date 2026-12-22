/**
 * English view of the book text. The Bengali pages stay the source: content/translations/en.json holds one
 * English line per printed line, with {1}, {2} … standing for that line's Arabic pieces. Arabic items keep
 * their IDs and recordings, and a line without a usable translation keeps its Bengali original.
 *
 * Only drawing uses these views; progress, audio and scan hotspots work on the original pages. Pure: also
 * runs under Node and Jest.
 */
import enJson from '../../../content/translations/en.json';
import type { Language } from '@/i18n/languages';
import type { BookPage, Lesson, LessonId, Run, Section } from '@/types/content';

import { LESSONS } from './pages';
import { isBreak } from './runs';

export interface Entry {
  /** Copy of the Bengali line this was translated from; a different line makes the entry unusable. */
  bn: string;
  en: string;
}

export interface Translations {
  /** Set to true only when the Qari or proofreader has approved the English. */
  reviewed: boolean;
  lines: Record<string, Entry>;
}

export interface SourceLine {
  key: string;
  /** The Bengali line, with {1}, {2} … for its Arabic runs. */
  bn: string;
  arabic: Run[];
}

export const ENGLISH: Translations = enJson;

const BENGALI = /[\u0980-\u09FF]/;
/** Arabic letters and marks, without the punctuation ، ؛ ؟ that English writes its own way. */
const ARABIC_WORD = /(?:(?![\u060C\u061B\u061F])[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF])+/g;
const PLACEHOLDER = /\{(\d+)\}/g;

// ---------------------------------------------------------------------------
// Where text sits on a page

/** Rebuilds a slot's runs; `slot` is the key without its line number. */
type MapRuns = (slot: string, runs: Run[]) => Run[];

function mapText(fn: MapRuns, slot: string, text: string): string {
  return fn(slot, [{ bn: text }])
    .map((r) => ('bn' in r ? r.bn : r.ar))
    .join('');
}

function mapSection(s: Section, fn: MapRuns): Section {
  switch (s.kind) {
    case 'banner':
      return s.bn ? { ...s, bn: mapText(fn, s.id, s.bn) } : s;
    case 'heading':
    case 'paragraph':
      return { ...s, runs: fn(s.id, s.runs) };
    case 'grid':
      return s.caption ? { ...s, caption: mapText(fn, `${s.id}.caption`, s.caption) } : s;
    case 'groups':
      return { ...s, rows: s.rows.map((r) => ({ ...r, label: mapText(fn, r.id, r.label) })) };
    case 'table':
      return {
        ...s,
        ...(s.header ? { header: s.header.map((h, i) => fn(`${s.id}.h${i + 1}`, h)) } : null),
        rows: s.rows.map((r) => ({ ...r, cells: r.cells.map((c, i) => fn(`${r.id}.c${i + 1}`, c)) })),
      };
    case 'exercise':
      return {
        ...s,
        prompt: fn(s.id, s.prompt),
        ...(s.body ? { body: s.body.map((b) => mapSection(b, fn)) } : null),
      };
    case 'verse':
      return s;
  }
}

const mapPage = (page: BookPage, fn: MapRuns): BookPage => ({
  ...page,
  sections: page.sections.map((s) => mapSection(s, fn)),
});

function mapLesson(lesson: Lesson, fn: MapRuns): Lesson {
  const id = `lesson.${lesson.id}`;
  return {
    ...lesson,
    label: mapText(fn, `${id}.label`, lesson.label),
    topics: lesson.topics.map((x, i) => mapText(fn, `${id}.topic${i + 1}`, x)),
    ...(lesson.lectures
      ? {
          lectures: lesson.lectures.map((x, i) => ({
            ...x,
            title: mapText(fn, `${id}.lecture${i + 1}.title`, x.title),
            credit: mapText(fn, `${id}.lecture${i + 1}.credit`, x.credit),
            note: mapText(fn, `${id}.lecture${i + 1}.note`, x.note),
          })),
        }
      : null),
  };
}

// ---------------------------------------------------------------------------
// Lines

/** One printed line of a slot; `source` is null when it has no Bengali to translate. */
interface Line {
  runs: Run[];
  source: SourceLine | null;
}

/** Splits a slot at its forced breaks. */
function linesOf(slot: string, runs: Run[]): Line[] {
  const lines: Run[][] = [[]];
  for (const r of runs) {
    if (isBreak(r)) lines.push([]);
    else lines[lines.length - 1].push(r);
  }
  return lines.map((line, i) => {
    const arabic = line.filter((r) => 'ar' in r);
    let n = 0;
    const bn = line.map((r) => ('bn' in r ? r.bn : `{${++n}}`)).join('');
    return { runs: line, source: BENGALI.test(bn) ? { key: `${slot}#${i + 1}`, bn, arabic } : null };
  });
}

/** Every line to translate, in the order `map` visits them. */
function collect(map: (fn: MapRuns) => unknown): SourceLine[] {
  const out: SourceLine[] = [];
  map((slot, runs) => {
    for (const l of linesOf(slot, runs)) if (l.source) out.push(l.source);
    return runs;
  });
  return out;
}

export const pageLines = (page: BookPage): SourceLine[] => collect((fn) => mapPage(page, fn));
export const lessonLines = (lesson: Lesson): SourceLine[] => collect((fn) => mapLesson(lesson, fn));

/** What is wrong with a translation; an empty list means it can be shown. */
export function checkEntry(line: SourceLine, entry: Entry | undefined): string[] {
  if (!entry || !entry.en.trim()) return ['no English yet'];
  const problems: string[] = [];
  if (entry.bn !== line.bn) problems.push('the Bengali line has changed since it was translated');
  const used = [...entry.en.matchAll(PLACEHOLDER)].map((m) => Number(m[1])).sort((a, b) => a - b);
  if (used.join() !== line.arabic.map((_, i) => i + 1).join()) {
    problems.push(`needs each of its ${line.arabic.length} Arabic placeholders exactly once`);
  }
  const arabicIn = (s: string) => (s.match(ARABIC_WORD) ?? []).sort().join(' ');
  if (arabicIn(entry.en) !== arabicIn(line.bn)) problems.push('the Arabic inside the line is not the same');
  if (BENGALI.test(entry.en)) problems.push('the English contains Bengali');
  return problems;
}

/** An English line with its original Arabic runs back in place. */
function fill(en: string, arabic: Run[]): Run[] {
  // split() with a group gives text, number, text, number, …, text.
  const parts = en.split(/\{(\d+)\}/);
  return parts.flatMap((part, i): Run[] => {
    if (i % 2 === 1) return [arabic[Number(part) - 1]];
    // Spaces between two Arabic items are left out, as in the Bengali pages: each item has its own margin.
    const between = i > 0 && i < parts.length - 1;
    return part === '' || (between && !part.trim()) ? [] : [{ bn: part }];
  });
}

const translator =
  (tx: Translations): MapRuns =>
  (slot, runs) =>
    linesOf(slot, runs).flatMap((l, i): Run[] => {
      const entry = l.source ? tx.lines[l.source.key] : undefined;
      const line = l.source && entry && checkEntry(l.source, entry).length === 0 ? fill(entry.en, l.source.arabic) : l.runs;
      return i === 0 ? line : [{ bn: '\n' }, ...line];
    });

// ---------------------------------------------------------------------------
// Views

const pageCache = new Map<string, BookPage>();

/** The page to draw in a language. Bengali is the original object. */
export function localizePage(page: BookPage, lang: Language, tx: Translations = ENGLISH): BookPage {
  if (lang === 'bn') return page;
  if (tx !== ENGLISH) return mapPage(page, translator(tx));
  let view = pageCache.get(page.id);
  if (!view) {
    view = mapPage(page, translator(tx));
    pageCache.set(page.id, view);
  }
  return view;
}

export const localizeLesson = (lesson: Lesson, lang: Language, tx: Translations = ENGLISH): Lesson =>
  lang === 'bn' ? lesson : mapLesson(lesson, translator(tx));

let englishLessons: Lesson[] | null = null;

/** All lessons with their names in a language, in book order. */
export function lessonsIn(lang: Language): Lesson[] {
  if (lang === 'bn') return LESSONS;
  englishLessons ??= LESSONS.map((l) => localizeLesson(l, lang));
  return englishLessons;
}

export const lessonIn = (id: LessonId, lang: Language): Lesson | undefined => lessonsIn(lang).find((l) => l.id === id);
