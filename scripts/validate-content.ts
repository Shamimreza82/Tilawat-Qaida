/// <reference types="node" />
/**
 * Content checks. Run: npm run content:validate  (after npm run content:build)
 *
 *  1. Every page in pageOrder appears once, has the right number and has a scan.
 *  2. Lessons: ranges valid, every page owned by a lesson, labels printed on their start page.
 *  3. Curated pages: unique element IDs; each audioId matches its text (same algorithm as build_docs.py),
 *     optionally with this page's ID added for a clip recorded for this page alone.
 *  4. NO INVENTED TEXT: every Arabic/Bengali string on a curated page occurs in that page's
 *     extracted DOCX text or in content/new-edition-text.json (NFC, whitespace-collapsed). Arabic may
 *     also match the page's Arabic boxes alone, in order: a dua printed on two lines can have its
 *     Bengali meaning box between them in the extraction (page p050).
 *  5. Reports how many clips are recorded vs pending (pending is allowed, never faked).
 *  6. The curated recording list is in book reading order (the recording sheets and audio:import rely on it).
 *  7. English: every entry of content/translations/en.json fits its Bengali line (see checkEntry).
 */
import fs from 'node:fs';
import path from 'node:path';

import { audioIdFor, nfc, ownClipId } from '../src/services/content/audioId';
import {
  LESSONS,
  PAGE_NUMBERS,
  curatedPageNumbers,
  getPage,
  lessonIdForPage,
  pageId,
} from '../src/services/content/pages';
import { ENGLISH, checkEntry, lessonLines, pageLines } from '../src/services/content/translate';
import { collectElements, collectTexts } from '../src/services/content/walk';
import { loadRecordingList } from './audio-import-lib';

const ROOT = path.resolve(__dirname, '..');
const errors: string[] = [];
const warn: string[] = [];
const fail = (m: string) => errors.push(m);

type Box = { text: string; script: string };
const extracted: { id: string; boxes: Box[] }[] = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'content', '_extracted', 'pages.json'), 'utf8'),
);
const squash = (s: string) => nfc(s).replace(/\s+/g, ' ').trim();
// The extraction is of the earlier edition, so it is matched by page ID, never by page number.
const newEdition: Record<string, string | string[]> = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'content', 'new-edition-text.json'), 'utf8'),
);
const pageText = new Map(
  extracted.map((p) => [p.id, squash([...p.boxes.map((b) => b.text), ...(newEdition[p.id] ?? [])].join(' \n '))]),
);
const pageArabic = new Map(
  extracted.map((p) => [p.id, squash(p.boxes.filter((b) => b.script === 'ar').map((b) => b.text).join(' \n '))]),
);

// 1. Pages + scans
if (new Set(PAGE_NUMBERS.map(pageId)).size !== extracted.length) fail('pageOrder does not list every page exactly once');
for (const n of PAGE_NUMBERS) {
  const p = getPage(n);
  if (p.printedPage !== n) fail(`${p.id}: printedPage ${p.printedPage}, but it is page ${n} in pageOrder`);
  if (p.id !== pageId(n)) fail(`page ${n}: id ${p.id}`);
  if (!fs.existsSync(path.join(ROOT, 'assets', 'book-pages', `${pageId(n)}.webp`))) fail(`page ${n}: scan missing`);
  if (!pageText.has(pageId(n))) fail(`page ${n}: no extracted text`);
}

// 2. Lessons
for (const l of LESSONS) {
  if (l.startPage > l.endPage) fail(`${l.id}: start > end`);
  if (!PAGE_NUMBERS.includes(l.startPage) || !PAGE_NUMBERS.includes(l.endPage)) fail(`${l.id}: out of range`);
  if (!pageText.get(pageId(l.startPage))?.includes(squash(l.label))) fail(`${l.id}: label "${l.label}" not on page ${l.startPage}`);
}
for (const n of PAGE_NUMBERS) lessonIdForPage(n); // throws if a page has no lesson

// 3 + 4. Curated pages
const allIds = new Set<string>();
const audioIds = new Set<string>();
const readingOrder: string[] = []; // curated clip IDs where each first appears in the book
for (const n of curatedPageNumbers()) {
  const page = getPage(n);
  if (page.lessonId !== lessonIdForPage(n)) fail(`${page.id}: lessonId ${page.lessonId} ≠ ${lessonIdForPage(n)}`);
  if (page.explanationAudioId !== `exp.${page.id}`) fail(`${page.id}: explanationAudioId`);
  audioIds.add(page.explanationAudioId);
  const sectionIds = new Set<string>();
  const walkIds = (ss: typeof page.sections) => {
    for (const s of ss) {
      if (!s.id.startsWith(`${page.id}.`)) fail(`${page.id}: section id "${s.id}" must start with "${page.id}."`);
      if (sectionIds.has(s.id)) fail(`${page.id}: duplicate section id ${s.id}`);
      sectionIds.add(s.id);
      if (s.kind === 'exercise' && s.body) walkIds(s.body);
    }
  };
  walkIds(page.sections);

  for (const e of collectElements(page)) {
    if (allIds.has(e.id)) fail(`duplicate element id ${e.id}`);
    allIds.add(e.id);
    if (e.ar !== nfc(e.ar)) fail(`${e.id}: text not NFC`);
    const sharedId = audioIdFor(e.ar, e.kind);
    if (e.audioId !== sharedId && e.audioId !== ownClipId(sharedId, page.id)) fail(`${e.id}: audioId does not match its text`);
    if (!audioIds.has(e.audioId)) readingOrder.push(e.audioId);
    audioIds.add(e.audioId);
  }

  const text = pageText.get(page.id) ?? '';
  const arabic = pageArabic.get(page.id) ?? '';
  for (const t of collectTexts(page)) {
    const s = squash(t.text);
    if (!s || /^[\s\-–—:]+$/.test(s)) continue; // line breaks / printed dashes
    if (!text.includes(s) && !(t.script === 'ar' && arabic.includes(s))) fail(`${page.id} ${t.where}: ${t.script} text not found in source: "${s}"`);
  }
}

// 5. Audio status
const registryFile = path.join(ROOT, 'content', 'generated', 'audio-registry.ts');
const registry = fs.existsSync(registryFile) ? fs.readFileSync(registryFile, 'utf8') : '';
const recorded = [...audioIds].filter((id) => registry.includes(`'${id}':`));
if (recorded.length < audioIds.size) {
  warn.push(`${audioIds.size - recorded.length} of ${audioIds.size} clips for curated pages are pending (no recording yet).`);
}

// 6. Recording list order. A cut-up take fills pending rows in list order and the sheets are printed in
// it, so it must follow the book or a Qari reading in book order lands clips on the wrong lines.
const curatedCsv = path.join(ROOT, 'docs', 'audio', 'curated-arabic-recording-list.csv');
const listed = loadRecordingList(fs.readFileSync(curatedCsv, 'utf8')).map((r) => r.audioId);
const firstOff = listed.findIndex((id, i) => id !== readingOrder[i]);
if (firstOff >= 0 || listed.length !== readingOrder.length) {
  const i = firstOff >= 0 ? firstOff : Math.min(listed.length, readingOrder.length);
  fail(
    `curated-arabic-recording-list.csv is not in book reading order (row ${i + 1}: ` +
      `${listed[i] ?? 'end of list'}, expected ${readingOrder[i] ?? 'end of list'}); run npm run content:build`,
  );
}

// 7. English translation
const lines = [...LESSONS.flatMap(lessonLines), ...PAGE_NUMBERS.flatMap((n) => pageLines(getPage(n)))];
const lineKeys = new Set(lines.map((l) => l.key));
let untranslated = 0;
for (const l of lines) {
  const entry = ENGLISH.lines[l.key];
  if (entry && !entry.en.trim()) untranslated += 1;
  else for (const p of checkEntry(l, entry)) fail(`en.json ${l.key}: ${p}`);
}
for (const k of Object.keys(ENGLISH.lines)) if (!lineKeys.has(k)) fail(`en.json ${k}: no such line in the book`);
if (untranslated) warn.push(`${untranslated} of ${lines.length} lines have no English yet.`);

console.log(`pages: ${PAGE_NUMBERS.length}, curated: ${curatedPageNumbers().join(', ')}, elements: ${allIds.size}, clips: ${audioIds.size}`);
for (const w of warn) console.log(`note: ${w}`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('content OK');
