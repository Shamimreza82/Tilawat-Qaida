/**
 * Derived views over the bundled content: a lesson's distinct items and which recordings are
 * still missing. Pure — the caller passes `has(audioId)`, so this also runs under Node and Jest.
 */
import type { BookPage, Element, LessonId } from '@/types/content';

import { getPage, isCurated, pagesOfLesson } from './pages';
import { collectElements } from './walk';

/** Every distinct item (by sound) on a lesson's digitized pages, in book order, with its page. */
export function lessonItems(lessonId: LessonId): { el: Element; page: number }[] {
  const seen = new Set<string>();
  const out: { el: Element; page: number }[] = [];
  for (const p of pagesOfLesson(lessonId).filter(isCurated)) {
    for (const el of collectElements(getPage(p))) {
      if (seen.has(el.audioId)) continue;
      seen.add(el.audioId);
      out.push({ el, page: p });
    }
  }
  return out;
}

/** Distinct item recordings on a page that do not exist yet. */
export function pendingClipsOnPage(page: BookPage, has: (id: string) => boolean): number {
  const ids = new Set(collectElements(page).map((e) => e.audioId));
  return [...ids].filter((id) => !has(id)).length;
}

/** Missing recordings for a set of pages: item clips (distinct) and page explanations. */
export function pendingForPages(pages: number[], has: (id: string) => boolean): { clips: number; explanations: number } {
  const clips = new Set<string>();
  let explanations = 0;
  for (const n of pages) {
    const page = getPage(n);
    if (page.status === 'scan-only') continue;
    if (!has(page.explanationAudioId)) explanations += 1;
    for (const e of collectElements(page)) if (!has(e.audioId)) clips.add(e.audioId);
  }
  return { clips: clips.size, explanations };
}
