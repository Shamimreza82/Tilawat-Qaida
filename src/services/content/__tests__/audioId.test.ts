/// <reference types="node" />
/// <reference types="jest" />
/**
 * Parity: the TypeScript audio-ID algorithm must give the same IDs as scripts/extract/build_docs.py,
 * whose output is docs/audio/arabic-recording-list.csv (1,700+ rows from the whole book).
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { audioFileName, audioIdFor, classifyAr, sha1Hex, splitArabic } from '../audioId';

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const ROOT = path.resolve(__dirname, '../../../..');
const csv = parseCsv(fs.readFileSync(path.join(ROOT, 'docs/audio/arabic-recording-list.csv'), 'utf8').replace(/^﻿/, ''));
const [header, ...rows] = csv;
const col = (name: string) => header.indexOf(name);

describe('audioId parity with build_docs.py', () => {
  it('has rows to compare', () => {
    expect(rows.length).toBeGreaterThan(1000);
  });

  it('every CSV row: same kind and same audio ID', () => {
    const mismatches: string[] = [];
    for (const r of rows) {
      const [id, ar, kind] = [r[col('audio_id')], r[col('arabic_text')], r[col('kind')]];
      if (classifyAr(ar) !== kind) mismatches.push(`kind ${ar}: ${classifyAr(ar)} ≠ ${kind}`);
      if (audioIdFor(ar, kind as never) !== id) mismatches.push(`id ${ar}: ${audioIdFor(ar, kind as never)} ≠ ${id}`);
      if (audioFileName(id) !== r[col('file_name')]) mismatches.push(`file ${id}`);
    }
    expect(mismatches.slice(0, 10)).toEqual([]);
  });
});

describe('sha1', () => {
  const enc = (s: string) => Array.from(Buffer.from(s, 'utf8'));
  it.each([
    ['', 'da39a3ee5e6b4b0d3255bfef95601890afd80709'],
    ['abc', 'a9993e364706816aba3e25717850c26c9cd0d89d'],
    ['بَ', createHash('sha1').update('بَ').digest('hex')],
    ['x'.repeat(1000), createHash('sha1').update('x'.repeat(1000)).digest('hex')],
  ])('sha1(%j)', (input, expected) => {
    expect(sha1Hex(enc(input))).toBe(expected);
  });
});

describe('splitArabic', () => {
  it('splits verse separators and isolated letters', () => {
    expect(splitArabic('رَبِّ زِدْنِيْ ○ عِلْمًا')).toEqual(['رَبِّ زِدْنِيْ', 'عِلْمًا']);
    expect(splitArabic('ج ش ي')).toEqual(['ج', 'ش', 'ي']);
    expect(splitArabic('بَا بُوْ بِيْ')).toEqual(['بَا بُوْ بِيْ']);
  });
  it('readable IDs for letters and single harakat', () => {
    expect(audioIdFor('ب')).toBe('ar.letter.ba');
    expect(audioIdFor('قِ')).toBe('ar.harakat.qaf.kasra');
    expect(audioIdFor('ے')).toBe('ar.letter.ya-barree');
  });
});
