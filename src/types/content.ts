/**
 * Book content model. See docs/CONTENT_SCHEMA.md.
 * Content is data; it is never generated or paraphrased at runtime.
 */

/** "p009" — permanent page name (the earlier edition's page number), not the current page number. See pageOrder in content/lessons.json. */
export type PageId = `p${string}`;
/** "intro", "lesson-01" … "lesson-12", "salat-duas" — see content/lessons.json. */
export type LessonId = string;
/** "exp.p009", "ar.letter.ba", "ar.harakat.ba.fatha", "ar.drill.1a2b3c4d" … */
export type AudioId = string;

export type ArabicKind = 'letter' | 'harakat' | 'drill' | 'word' | 'verse';

/** One tappable Arabic item, exactly as printed. */
export interface Element {
  /** `<sectionId>/<audioId>` with `~2`, `~3` for repeats in the same section. */
  id: string;
  ar: string;
  kind: ArabicKind;
  audioId: AudioId;
  /** Bengali label printed beside it, if any. */
  bn?: string;
}

/** A piece of a mixed line: Bengali text, or Arabic text (tappable if `el` is set). */
export type Run = { bn: string } | { ar: string; el?: Element };

interface SectionBase {
  /** `pNNN.<slug>` — written by hand, never renumbered. */
  id: string;
}

export interface BannerSection extends SectionBase {
  kind: 'banner';
  bn?: string;
  ar?: string;
}

export interface HeadingSection extends SectionBase {
  kind: 'heading';
  runs: Run[];
}

export interface ParagraphSection extends SectionBase {
  kind: 'paragraph';
  runs: Run[];
  style?: 'bullet' | 'note' | 'plain' | 'numbered';
}

export interface GridSection extends SectionBase {
  kind: 'grid';
  columns: number;
  /** Reading order: right-to-left, top-to-bottom (rendered row-reverse). */
  cells: Element[];
  size?: 'xl' | 'lg' | 'md' | 'sm';
  /** Irregular rows as printed (e.g. [7,7,7,8]); otherwise rows of `columns`. */
  rowLengths?: number[];
  /** Optional Bengali caption under the grid. */
  caption?: string;
}

/** A labelled row of letters, e.g. "১ নাম্বারে ৪ হরফ" → ا م ط ظ. */
export interface GroupRowsSection extends SectionBase {
  kind: 'groups';
  rows: { id: string; label: string; cells: Element[] }[];
}

export interface TableSection extends SectionBase {
  kind: 'table';
  /** Column headers, in visual left-to-right order. */
  header?: Run[][];
  /** `widths` on a row overrides the table's widths for that row (a cell printed across two columns). */
  rows: { id: string; cells: Run[][]; widths?: number[] }[];
  /** Relative column widths, left-to-right. */
  widths?: number[];
}

export interface VerseSection extends SectionBase {
  kind: 'verse';
  /** Each line is split at the printed separators (○ ◆ •) into tappable segments. */
  lines: Element[][];
  separator?: string;
  /**
   * `marks[line][j]` is the printed mark after segment `j` ('' for none), e.g. • ○ or an ayah sign "۝٥ؕ".
   * Absent when every gap shows `separator` and lines end without a mark.
   */
  marks?: string[][];
}

export interface ExerciseSection extends SectionBase {
  kind: 'exercise';
  prompt: Run[];
  body?: Section[];
}

export type Section =
  | BannerSection
  | HeadingSection
  | ParagraphSection
  | GridSection
  | GroupRowsSection
  | TableSection
  | VerseSection
  | ExerciseSection;

export type PageStatus = 'scan-only' | 'draft' | 'verified';

export interface BookPage {
  id: PageId;
  /** Page number in the book: the position of `id` in pageOrder. */
  printedPage: number;
  lessonId: LessonId;
  status: PageStatus;
  explanationAudioId: AudioId;
  /** IDs from docs/UNRESOLVED_CONTENT.md that touch this page. */
  unresolved: string[];
  sections: Section[];
}

/** Supplementary full-lesson lecture recording (not a per-item clip or a page explanation). */
export interface LessonLecture {
  audioId: AudioId;
  title: string;
  credit: string;
  note: string;
}

export interface Lesson {
  id: LessonId;
  number: number | null;
  label: string;
  titleAr: string | null;
  topics: string[];
  startPage: number;
  endPage: number;
  /** Supplementary lectures for this lesson, shown in this order. */
  lectures?: LessonLecture[];
}
