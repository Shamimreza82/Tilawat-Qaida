/** All reads/writes of learner state. Writes notify subscribers so screens refresh. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { LessonId, PageId } from '@/types/content';

const listeners = new Set<() => void>();
export const onUserStateChange = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const changed = () => listeners.forEach((l) => l());

// ---- settings / kv -------------------------------------------------------
export async function getSetting(db: SQLiteDatabase, key: string): Promise<string | null> {
  const r = await db.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', key);
  return r?.value ?? null;
}

export async function setSetting(db: SQLiteDatabase, key: string, value: string) {
  await db.runAsync('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value);
  changed();
}

// ---- page visits ---------------------------------------------------------
export async function recordVisit(db: SQLiteDatabase, pageId: PageId, now = Date.now()) {
  await db.runAsync(
    `INSERT INTO page_visits (page_id, first_opened_at, last_opened_at, open_count) VALUES (?, ?, ?, 1)
     ON CONFLICT(page_id) DO UPDATE SET last_opened_at = excluded.last_opened_at, open_count = open_count + 1`,
    pageId,
    now,
    now,
  );
  await db.runAsync("INSERT INTO kv (key, value) VALUES ('last_page', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", pageId);
  changed();
}

export async function getLastPage(db: SQLiteDatabase): Promise<PageId | null> {
  return (await getSetting(db, 'last_page')) as PageId | null;
}

export async function getRecentPages(db: SQLiteDatabase, limit = 8) {
  return db.getAllAsync<{ page_id: PageId; last_opened_at: number; open_count: number }>(
    'SELECT page_id, last_opened_at, open_count FROM page_visits ORDER BY last_opened_at DESC LIMIT ?',
    limit,
  );
}

export async function getVisitedPageIds(db: SQLiteDatabase): Promise<Set<PageId>> {
  const rows = await db.getAllAsync<{ page_id: PageId }>('SELECT page_id FROM page_visits');
  return new Set(rows.map((r) => r.page_id));
}

// ---- bookmarks -----------------------------------------------------------
export async function isBookmarked(db: SQLiteDatabase, pageId: PageId) {
  return (await db.getFirstAsync('SELECT 1 FROM bookmarks WHERE page_id = ?', pageId)) !== null;
}

export async function toggleBookmark(db: SQLiteDatabase, pageId: PageId): Promise<boolean> {
  const on = await isBookmarked(db, pageId);
  if (on) await db.runAsync('DELETE FROM bookmarks WHERE page_id = ?', pageId);
  else await db.runAsync('INSERT INTO bookmarks (page_id, created_at) VALUES (?, ?)', pageId, Date.now());
  changed();
  return !on;
}

export async function getBookmarks(db: SQLiteDatabase) {
  return db.getAllAsync<{ page_id: PageId; created_at: number }>('SELECT page_id, created_at FROM bookmarks ORDER BY created_at DESC');
}

// ---- lessons -------------------------------------------------------------
export async function getCompletedLessons(db: SQLiteDatabase): Promise<Set<LessonId>> {
  const rows = await db.getAllAsync<{ lesson_id: LessonId }>('SELECT lesson_id FROM lesson_completion');
  return new Set(rows.map((r) => r.lesson_id));
}

export async function setLessonCompleted(db: SQLiteDatabase, lessonId: LessonId, done: boolean) {
  if (done) {
    await db.runAsync('INSERT OR REPLACE INTO lesson_completion (lesson_id, completed_at) VALUES (?, ?)', lessonId, Date.now());
  } else {
    await db.runAsync('DELETE FROM lesson_completion WHERE lesson_id = ?', lessonId);
  }
  changed();
}

// ---- practice ------------------------------------------------------------
export async function recordPracticeTap(db: SQLiteDatabase, elementId: string, audioId: string) {
  await db.runAsync(
    `INSERT INTO practice (element_id, audio_id, taps, last_at) VALUES (?, ?, 1, ?)
     ON CONFLICT(element_id) DO UPDATE SET taps = taps + 1, last_at = excluded.last_at`,
    elementId,
    audioId,
    Date.now(),
  );
  // No change notification: taps are frequent and no screen shows them live.
}

export async function getPracticeTotals(db: SQLiteDatabase) {
  return (
    (await db.getFirstAsync<{ items: number; taps: number }>('SELECT COUNT(*) AS items, COALESCE(SUM(taps), 0) AS taps FROM practice')) ?? {
      items: 0,
      taps: 0,
    }
  );
}

export async function resetProgress(db: SQLiteDatabase) {
  await db.withTransactionAsync(async () => {
    await db.execAsync("DELETE FROM page_visits; DELETE FROM lesson_completion; DELETE FROM practice; DELETE FROM kv WHERE key = 'last_page';");
  });
  changed();
}
