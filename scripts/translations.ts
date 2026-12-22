/// <reference types="node" />
/**
 * Keeps content/translations/en.json in step with the book: puts entries in book order (lessons first) and
 * adds a line with empty English for every untranslated one. Never changes or deletes English text.
 *
 * Run: npm run content:translations
 *      npm run content:translations -- --sheet   also writes docs/ENGLISH_TRANSLATION_REVIEW.html for the reviewer
 */
import fs from 'node:fs';
import path from 'node:path';

import { LESSONS, PAGE_NUMBERS, getPage } from '../src/services/content/pages';
import { checkEntry, lessonLines, pageLines, type Translations } from '../src/services/content/translate';
import { reviewRows, reviewSheet } from './review-sheet';

const FILE = path.resolve(__dirname, '..', 'content', 'translations', 'en.json');

const current: Translations = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const source = [...LESSONS.flatMap(lessonLines), ...PAGE_NUMBERS.flatMap((n) => pageLines(getPage(n)))];

const lines: Translations['lines'] = {};
for (const l of source) lines[l.key] = current.lines[l.key] ?? { bn: l.bn, en: '' };
const unused = Object.keys(current.lines).filter((k) => !(k in lines));
for (const k of unused) lines[k] = current.lines[k];
fs.writeFileSync(FILE, `${JSON.stringify({ reviewed: current.reviewed, lines }, null, 2)}\n`);

const missing = source.filter((l) => !lines[l.key].en.trim());
console.log(`${source.length} lines, ${missing.length} without English`);
for (const l of source) {
  const problems = lines[l.key].en.trim() ? checkEntry(l, lines[l.key]) : [];
  for (const p of problems) console.log(`  ✗ ${l.key}: ${p}`);
}
for (const k of unused) console.log(`  ? ${k}: no such line in the book (move its English or remove it by hand)`);

if (process.argv.includes('--sheet')) {
  const rows = reviewRows();
  fs.writeFileSync(path.resolve(__dirname, '..', 'docs', 'ENGLISH_TRANSLATION_REVIEW.html'), reviewSheet(rows));
  console.log(`review sheet: ${rows.length} rows`);
}
