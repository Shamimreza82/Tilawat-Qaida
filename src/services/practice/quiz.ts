/**
 * "শুনে চিনুন" listening quiz: play a recorded item, the learner picks it from 2–4 written options.
 * Pure (random source injected) and unit-tested. Only items WITH a recording can be asked — a
 * question is never built on a missing or substitute clip.
 */
import type { Element } from '@/types/content';

export interface QuizStatLike {
  streak: number;
}

export interface Question {
  target: Element;
  /** Includes the target, in shuffled order. */
  options: Element[];
}

export const MAX_OPTIONS = 4;
export const SESSION_LENGTH = 10;

type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Distinct written forms only: two options must never look the same. */
function uniqueByText(items: Element[]): Element[] {
  const seen = new Set<string>();
  return items.filter((e) => (seen.has(e.ar) ? false : (seen.add(e.ar), true)));
}

/** Recorded items that can be asked, one per written form. */
export function quizPool(items: Element[], has: (audioId: string) => boolean): Element[] {
  return uniqueByText(items.filter((e) => has(e.audioId)));
}

export const canQuiz = (pool: Element[]) => pool.length >= 2;

/**
 * Picks the session's targets: items not yet mastered first (lowest streak first), random within
 * equal streaks. Each item is asked at most once per session.
 */
export function pickTargets(
  pool: Element[],
  stats: Record<string, QuizStatLike | undefined>,
  count = SESSION_LENGTH,
  rng: Rng = Math.random,
): Element[] {
  const ranked = shuffle(pool, rng)
    .map((el, order) => ({ el, order, streak: stats[el.audioId]?.streak ?? 0 }))
    .sort((a, b) => a.streak - b.streak || a.order - b.order);
  return shuffle(
    ranked.slice(0, Math.min(count, pool.length)).map((r) => r.el),
    rng,
  );
}

/** The target plus up to three distractors, preferring items of the same kind (letter, harakat …). */
export function buildQuestion(target: Element, pool: Element[], rng: Rng = Math.random): Question {
  const others = pool.filter((e) => e.audioId !== target.audioId && e.ar !== target.ar);
  const same = shuffle(
    others.filter((e) => e.kind === target.kind),
    rng,
  );
  const rest = shuffle(
    others.filter((e) => e.kind !== target.kind),
    rng,
  );
  const distractors = [...same, ...rest].slice(0, MAX_OPTIONS - 1);
  return { target, options: shuffle([target, ...distractors], rng) };
}
