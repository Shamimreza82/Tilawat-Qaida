/// <reference types="jest" />
import {
  FIRST_PAGE,
  LAST_PAGE,
  LESSONS,
  PAGE_NUMBERS,
  curatedPageNumbers,
  getPage,
  isCurated,
  lessonIdForPage,
  pageId,
  pagesOfLesson,
  printedFromId,
} from '../pages';

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const ids = (a: number, b: number) => range(a, b).map((n) => `p${String(n).padStart(3, '0')}`);

describe('page sequence (new edition)', () => {
  it('numbers the pages 1–50 with Murakkab before the makhraj drills', () => {
    expect([FIRST_PAGE, LAST_PAGE]).toEqual([1, 50]);
    expect(PAGE_NUMBERS.map(pageId)).toEqual([...ids(5, 10), ...ids(17, 21), ...ids(11, 16), ...ids(22, 54)]);
  });

  it('converts between number and ID both ways, and every page knows its number', () => {
    for (const n of PAGE_NUMBERS) {
      expect(printedFromId(pageId(n))).toBe(n);
      expect(getPage(n)).toMatchObject({ id: pageId(n), printedPage: n, lessonId: lessonIdForPage(n) });
    }
    expect(curatedPageNumbers()).toEqual(PAGE_NUMBERS);
    expect(isCurated(51)).toBe(false);
    expect(() => pageId(51)).toThrow();
    expect(() => printedFromId('p001')).toThrow();
  });

  it('opens the same content for a bookmark saved before the change', () => {
    expect(printedFromId('p017')).toBe(7);
    expect(getPage(printedFromId('p017')).sections[0].id).toBe('p017.lesson');
    expect(printedFromId('p011')).toBe(12);
  });

  it('lists the lessons in number order, with lessons 3 and 4 swapped', () => {
    expect(LESSONS.map((l) => l.number).filter(Boolean)).toEqual(range(1, 12));
    expect(LESSONS.filter((l) => l.number === 3 || l.number === 4)).toMatchObject([
      { id: 'lesson-04', label: 'তৃতীয় পাঠ' },
      { id: 'lesson-03', label: 'চতুর্থ পাঠ' },
    ]);
    expect(pagesOfLesson('lesson-04')).toEqual(range(7, 11));
    expect(pagesOfLesson('lesson-03')).toEqual(range(12, 17));
  });

  it('gives a shared page to the lesson at its top', () => {
    expect([21, 33, 39].map(lessonIdForPage)).toEqual(['lesson-05', 'lesson-08', 'lesson-10']);
  });
});
