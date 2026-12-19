/// <reference types="jest" />
import type { Element } from '@/types/content';

import { buildQuestion, canQuiz, pickTargets, quizPool, shuffle } from '../quiz';

const el = (ar: string, kind: Element['kind'] = 'harakat', audioId = `ar.${kind}.${ar}`): Element => ({
  id: `p009.grid/${audioId}`,
  ar,
  kind,
  audioId,
});

/** Deterministic pseudo-random source. */
function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('quiz', () => {
  const items = [el('بَ'), el('تَ'), el('ثَ'), el('جَ'), el('حَ'), el('ب', 'letter'), el('خَ', 'harakat', 'ar.harakat.missing')];
  const recorded = new Set(items.filter((i) => i.audioId !== 'ar.harakat.missing').map((i) => i.audioId));
  const has = (id: string) => recorded.has(id);

  it('only recorded items are ever asked', () => {
    const pool = quizPool(items, has);
    expect(pool.map((p) => p.ar)).not.toContain('خَ');
    expect(pool).toHaveLength(6);
  });

  it('drops a second item with the same written form', () => {
    expect(quizPool([el('بَ'), el('بَ', 'drill', 'ar.drill.x')], () => true)).toHaveLength(1);
  });

  it('needs at least two recorded items', () => {
    expect(canQuiz(quizPool([el('بَ')], () => true))).toBe(false);
    expect(canQuiz(quizPool([el('بَ'), el('تَ')], () => true))).toBe(true);
  });

  it('builds four distinct options that include the target, same kind first', () => {
    const pool = quizPool(items, has);
    for (let seed = 1; seed < 30; seed++) {
      const q = buildQuestion(pool[0], pool, seeded(seed));
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.target);
      expect(new Set(q.options.map((o) => o.ar)).size).toBe(4);
      // Four harakat are available besides the target, so the letter is never needed.
      expect(q.options.every((o) => o.kind === 'harakat')).toBe(true);
    }
  });

  it('uses fewer options when the pool is small', () => {
    const pool = quizPool([el('بَ'), el('تَ')], () => true);
    expect(buildQuestion(pool[0], pool, seeded()).options).toHaveLength(2);
  });

  it('asks unmastered items first and each item once', () => {
    const pool = quizPool(items, has);
    const stats = Object.fromEntries(pool.slice(0, 4).map((p) => [p.audioId, { streak: 3 }]));
    const picked = pickTargets(pool, stats, 2, seeded(7));
    expect(picked).toHaveLength(2);
    expect(picked.every((p) => !stats[p.audioId])).toBe(true);
    expect(new Set(pickTargets(pool, {}, 10, seeded(3)).map((p) => p.audioId)).size).toBe(pool.length);
  });

  it('shuffle keeps every element', () => {
    expect(shuffle([1, 2, 3, 4], seeded(5)).sort()).toEqual([1, 2, 3, 4]);
  });
});
