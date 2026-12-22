/// <reference types="jest" />
import type { BookPage, HeadingSection } from '@/types/content';

import { LESSONS, PAGE_NUMBERS, getPage, printedFromId } from '../pages';
import { checkEntry, lessonIn, lessonLines, localizePage, pageLines } from '../translate';
import { collectElements } from '../walk';

const page = getPage(printedFromId('p018'));
const key = 'p018.waw-title#1';
const source = '{1} এর সঙ্গে ১০ অবস্থায় ২২ হরফ মুরাক্কাব হয়';
const tx = (en: string, bn = source) => ({ reviewed: false, lines: { [key]: { bn, en } } });
const title = (p: BookPage) => p.sections.find((s) => s.id === 'p018.waw-title') as HeadingSection;

describe('localizePage', () => {
  it('moves the Arabic inside the English sentence', () => {
    expect(title(localizePage(page, 'en', tx('22 letters join with {1} in 10 forms'))).runs).toEqual([
      { bn: '22 letters join with ' },
      { ar: 'و' },
      { bn: ' in 10 forms' },
    ]);
  });

  it.each([['no placeholder'], ['{1} and {1}'], ['{1} and {2}'], ['২২ letters {1}'], ['']])(
    'keeps the Bengali for "%s"',
    (en) => {
      expect(title(localizePage(page, 'en', tx(en)))).toEqual(title(page));
    },
  );

  it('keeps the Bengali when the source line has changed', () => {
    expect(title(localizePage(page, 'en', tx('{1} x', 'পুরনো')))).toEqual(title(page));
  });

  it('returns the original object for Bengali', () => expect(localizePage(page, 'bn')).toBe(page));

  it('keeps every element and recording on all 50 pages', () => {
    const ids = (p: BookPage) =>
      collectElements(p)
        .map((e) => `${e.id}|${e.audioId}|${e.ar}`)
        .sort();
    for (const n of PAGE_NUMBERS) expect(ids(localizePage(getPage(n), 'en'))).toEqual(ids(getPage(n)));
  });
});

describe('line keys', () => {
  const lines = [...LESSONS.flatMap(lessonLines), ...PAGE_NUMBERS.flatMap((n) => pageLines(getPage(n)))];

  it('gives every line a unique key', () => {
    expect(new Set(lines.map((l) => l.key)).size).toBe(lines.length);
  });

  it('numbers the lines of a paragraph and the cells of a table', () => {
    const text = (k: string) => lines.find((l) => l.key === k)?.bn;
    expect(text('p042.intro#2')).toBe('✹ মীম সাকিন ৩ প্রকারে পড়তে হয়');
    expect(text('p042.letters.r3.c3#1')).toBe('{1}{2}{3} ব্যতীত অবশিষ্ট ২৬ হরফ');
    expect(text('p018.waw-rest.caption#1')).toBe('অবশিষ্ট ৭ হরফ و এর সঙ্গে মুরাক্কাব হয় না');
    expect(text('p006.groups.g1#1')).toBe('১ নাম্বারে ৪ হরফ');
  });
});

it('reports Arabic inside a line that is missing in the English', () => {
  const line = { key: 'k', bn: 'অবশিষ্ট ৭ হরফ و এর সঙ্গে', arabic: [] };
  expect(checkEntry(line, { bn: line.bn, en: 'The other 7 letters with و' })).toEqual([]);
  expect(checkEntry(line, { bn: line.bn, en: 'The other 7 letters' })).toHaveLength(1);
});

it('names a lesson in the chosen language', () => {
  expect(lessonIn('lesson-10', 'en')?.label).toBe('Lesson 10');
  expect(lessonIn('lesson-10', 'bn')?.label).toBe('দশম পাঠ');
  expect(lessonIn('nope', 'en')).toBeUndefined();
});
