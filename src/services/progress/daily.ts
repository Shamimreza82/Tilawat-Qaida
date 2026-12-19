/**
 * Daily goal and streak arithmetic. Pure (no database), so it is unit-tested.
 * Days are the learner's local calendar days, written as `YYYY-MM-DD`.
 */

export const DAILY_GOALS = [1, 2, 3, 5] as const;
export const DEFAULT_DAILY_GOAL = 3;

/** Local calendar day of a moment, e.g. "2026-12-19". */
export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function previousDay(d: Date): Date {
  // Calendar arithmetic (not 24 h steps), so daylight-saving changes cannot skip or repeat a day.
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
}

/**
 * Consecutive active days ending today. A streak is still alive (not yet broken) if the learner was
 * active yesterday but not yet today; it counts up to yesterday then.
 */
export function computeStreak(activeDays: Iterable<string>, today: Date = new Date()): number {
  const days = new Set(activeDays);
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!days.has(dayKey(cursor))) cursor = previousDay(cursor);
  let n = 0;
  while (days.has(dayKey(cursor))) {
    n += 1;
    cursor = previousDay(cursor);
  }
  return n;
}
