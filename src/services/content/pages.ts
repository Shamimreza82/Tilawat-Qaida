/**
 * Content repository: pages and lessons. Pure data access, no assets (see assets.ts),
 * so it can also run under Node (validation scripts) and Jest.
 */
import lessonsJson from '../../../content/lessons.json';
import { CURATED_PAGES } from '../../../content/generated/curated-pages';
import type { BookPage, Lesson, LessonId, PageId } from '@/types/content';

export const FIRST_PAGE: number = lessonsJson.firstPage;
export const LAST_PAGE: number = lessonsJson.lastPage;
export const PAGE_COUNT = LAST_PAGE - FIRST_PAGE + 1;
export const MISSING_FRONT_PAGES: number[] = lessonsJson.missingFrontPages;

export const LESSONS: Lesson[] = lessonsJson.lessons;
const PAGE_OWNER: Record<string, string> = lessonsJson.pageOwner;

export const PAGE_NUMBERS: number[] = Array.from({ length: PAGE_COUNT }, (_, i) => FIRST_PAGE + i);

export const pageId = (printed: number): PageId => `p${String(printed).padStart(3, '0')}`;
export const printedFromId = (id: string): number => Number(id.slice(1));

export const isValidPage = (n: number) => Number.isInteger(n) && n >= FIRST_PAGE && n <= LAST_PAGE;

/** The lesson a page belongs to. Shared pages (25, 37, 43) go to the lesson at the top of the page. */
export function lessonIdForPage(printed: number): LessonId {
  const owner = PAGE_OWNER[String(printed)];
  if (owner) return owner;
  const l = LESSONS.find((x) => printed >= x.startPage && printed <= x.endPage);
  if (!l) throw new Error(`No lesson for page ${printed}`);
  return l.id;
}

export const getLesson = (id: LessonId) => LESSONS.find((l) => l.id === id);

/** Lessons that appear on a page (a shared page lists both). */
export const lessonsOnPage = (printed: number) =>
  LESSONS.filter((l) => printed >= l.startPage && printed <= l.endPage);

const scanOnlyCache = new Map<number, BookPage>();

/** Curated page if digitized; otherwise a scan-only page (shows the original scan). */
export function getPage(printed: number): BookPage {
  const curated = CURATED_PAGES[printed];
  if (curated) return curated;
  let p = scanOnlyCache.get(printed);
  if (!p) {
    p = {
      id: pageId(printed),
      printedPage: printed,
      lessonId: lessonIdForPage(printed),
      status: 'scan-only',
      explanationAudioId: `exp.${pageId(printed)}`,
      unresolved: [],
      sections: [],
    };
    scanOnlyCache.set(printed, p);
  }
  return p;
}

export const isCurated = (printed: number) => printed in CURATED_PAGES;
export const curatedPageNumbers = () => Object.keys(CURATED_PAGES).map(Number).sort((a, b) => a - b);

/** Pages of a lesson (inclusive range). */
export function pagesOfLesson(id: LessonId): number[] {
  const l = getLesson(id);
  if (!l) return [];
  return PAGE_NUMBERS.filter((n) => n >= l.startPage && n <= l.endPage);
}
