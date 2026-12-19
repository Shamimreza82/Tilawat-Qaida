/**
 * Learner state only (progress, bookmarks, settings, quiz results, daily activity). Book content is never stored here.
 * Migrations are tracked with PRAGMA user_version.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'tilawat-qaida.db';

const MIGRATIONS: string[] = [
  // v1
  `
  CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS page_visits (
    page_id TEXT PRIMARY KEY NOT NULL,
    first_opened_at INTEGER NOT NULL,
    last_opened_at INTEGER NOT NULL,
    open_count INTEGER NOT NULL DEFAULT 1
  );
  CREATE INDEX IF NOT EXISTS page_visits_last ON page_visits(last_opened_at DESC);
  CREATE TABLE IF NOT EXISTS bookmarks (page_id TEXT PRIMARY KEY NOT NULL, created_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS lesson_completion (lesson_id TEXT PRIMARY KEY NOT NULL, completed_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS practice (
    element_id TEXT PRIMARY KEY NOT NULL,
    audio_id TEXT NOT NULL,
    taps INTEGER NOT NULL DEFAULT 0,
    last_at INTEGER NOT NULL
  );
  `,
  // v2 — daily activity (goal / streak), listening-quiz results, bookmark notes
  `
  CREATE TABLE IF NOT EXISTS daily_pages (
    day TEXT NOT NULL,
    page_id TEXT NOT NULL,
    PRIMARY KEY (day, page_id)
  );
  CREATE TABLE IF NOT EXISTS daily_quiz (day TEXT PRIMARY KEY NOT NULL, answers INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS quiz_stats (
    audio_id TEXT PRIMARY KEY NOT NULL,
    correct INTEGER NOT NULL DEFAULT 0,
    wrong INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    last_at INTEGER NOT NULL
  );
  ALTER TABLE bookmarks ADD COLUMN note TEXT NOT NULL DEFAULT '';
  `,
];

export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version];
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
    });
    version += 1;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}
