/// <reference types="jest" />
import { LESSONS } from '../pages';
import { matchesLesson } from '../search';

it('finds a lesson in either language, with either digits', () => {
  const l = LESSONS.find((x) => x.id === 'lesson-10')!;
  for (const q of ['দশম', 'Lesson 10', 'lesson ১০', ' LESSON 10 ']) expect(matchesLesson(l, q)).toBe(true);
  expect(matchesLesson(l, 'zzz')).toBe(false);
});

it('finds a lesson by its Arabic title', () => {
  const l = LESSONS.find((x) => x.titleAr)!;
  expect(matchesLesson(l, l.titleAr!)).toBe(true);
});
