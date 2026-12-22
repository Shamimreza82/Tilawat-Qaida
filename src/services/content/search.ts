import { enNum } from '@/i18n/format';
import type { Lesson } from '@/types/content';

import { localizeLesson } from './translate';

/**
 * Whether a lesson's name, topics or Arabic title contain the query. Bengali and English are both searched
 * whatever language the app is in, and ৭ finds 7. `lesson` is the original (Bengali) lesson.
 */
export function matchesLesson(lesson: Lesson, query: string): boolean {
  const plain = (s: string) => enNum(s.trim().toLowerCase());
  const en = localizeLesson(lesson, 'en');
  return [lesson.label, en.label, lesson.titleAr ?? '', ...lesson.topics, ...en.topics].some((s) =>
    plain(s).includes(plain(query)),
  );
}
