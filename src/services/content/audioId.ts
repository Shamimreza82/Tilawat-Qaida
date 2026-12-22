/**
 * Audio ID algorithm — must give exactly the same IDs as
 * scripts/extract/build_docs.py (`classify_ar`, `audio_id`, `split_arabic`).
 * src/services/content/__tests__/audioId.test.ts checks parity against the CSV that script writes.
 */
import type { ArabicKind, AudioId } from '@/types/content';

const LETTER_IDS: Record<string, string> = {
  'ا': 'alif', 'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jim', 'ح': 'hha',
  'خ': 'kha', 'د': 'dal', 'ذ': 'dhal', 'ر': 'ra', 'ز': 'zay', 'س': 'sin',
  'ش': 'shin', 'ص': 'sad', 'ض': 'dad', 'ط': 'tta', 'ظ': 'zza', 'ع': 'ain',
  'غ': 'ghain', 'ف': 'fa', 'ق': 'qaf', 'ك': 'kaf', 'ل': 'lam', 'م': 'mim',
  'ن': 'nun', 'و': 'waw', 'ه': 'ha', 'ء': 'hamza', 'ي': 'ya', 'ے': 'ya-barree',
};
/** Glyph variants the book uses for the same letter (single letters only; see Q-004). */
const LETTER_VARIANTS: Record<string, string> = {
  'ی': 'ي', 'ى': 'ي', 'ک': 'ك', 'ہ': 'ه', 'ھ': 'ه', 'ۀ': 'ه',
};
const HARAKA_IDS: Record<string, string> = {
  'َ': 'fatha', 'ِ': 'kasra', 'ُ': 'damma', 'ْ': 'sukun',
};

function isMark(c: string): boolean {
  const cp = c.codePointAt(0)!;
  return (cp >= 0x064b && cp <= 0x065f) || cp === 0x0670 || (cp >= 0x06d6 && cp <= 0x06ed);
}
const TATWEEL = 'ـ';
const SEPARATORS_RE = /\s*[○◆•▪■۝]\s*/;
const DIGITS_AR_RE = /[٠-٩]+/g;

export const nfc = (s: string) => s.normalize('NFC');

export function baseLetters(s: string): string[] {
  return Array.from(s).filter((c) => {
    const cp = c.codePointAt(0)!;
    return cp >= 0x0600 && cp <= 0x06ff && !isMark(c) && c !== TATWEEL && !(cp >= 0x0660 && cp <= 0x0669);
  });
}

/** Python str.split() with no arguments: split on whitespace runs, drop empties. */
const words = (s: string) => s.split(/\s+/).filter(Boolean);

export function classifyAr(seg: string): ArabicKind {
  const letters = baseLetters(seg);
  const w = words(seg);
  if (letters.length === 1) {
    return Array.from(seg).some(isMark) ? 'harakat' : 'letter';
  }
  if (w.length >= 4) return 'verse';
  if (letters.length <= 3 && w.length <= 2) return 'drill';
  return 'word';
}

export function audioIdFor(seg: string, kind: ArabicKind = classifyAr(seg)): AudioId {
  const letters = baseLetters(seg);
  if ((kind === 'letter' || kind === 'harakat') && letters.length === 1) {
    const ch = LETTER_VARIANTS[letters[0]] ?? letters[0];
    const name = LETTER_IDS[ch];
    if (name) {
      const chars = Array.from(seg);
      const marks = chars.filter((c) => c in HARAKA_IDS).map((c) => HARAKA_IDS[c]);
      if (kind === 'letter' && marks.length === 0) return `ar.letter.${name}`;
      if (marks.length === 1 && !chars.some((c) => isMark(c) && !(c in HARAKA_IDS))) {
        return `ar.harakat.${name}.${marks[0]}`;
      }
    }
  }
  return `ar.${kind}.${sha1Hex(utf8(nfc(seg))).slice(0, 8)}`;
}

/** Python `strip(chars)`. */
function stripChars(s: string, chars: string): string {
  let a = 0;
  let b = s.length;
  while (a < b && chars.includes(s[a])) a++;
  while (b > a && chars.includes(s[b - 1])) b--;
  return s.slice(a, b);
}

/** Split one printed text block into tappable segments (verse separators, lines, isolated letters). */
export function splitArabic(text: string): string[] {
  const out: string[] = [];
  for (const line of nfc(text).split('\n')) {
    for (const raw of line.split(SEPARATORS_RE)) {
      const part = stripChars(raw.replace(DIGITS_AR_RE, ''), ' -=+()').trim();
      if (!part || baseLetters(part).length === 0) continue;
      const tokens = words(part);
      if (
        tokens.length > 1 &&
        tokens.every((t) => baseLetters(t).length === 1) &&
        tokens.every((t) => !Array.from(t).some(isMark))
      ) {
        out.push(...tokens);
      } else {
        out.push(part);
      }
    }
  }
  return out;
}

/**
 * ID of a clip recorded for one page only, when the same words elsewhere keep the shared clip:
 * `ar.word.95f3c53a` on page p052 → `ar.word.95f3c53a.p052`.
 */
export const ownClipId = (id: AudioId, pageId: string): AudioId => `${id}.${pageId}`;

/** `ar.harakat.ba.fatha` → `ar__harakat__ba__fatha.m4a` */
export const audioFileName = (id: AudioId) => `${id.replace(/\./g, '__')}.m4a`;

// ---------------------------------------------------------------------------
// UTF-8 + SHA-1 (pure JS; no dependency on platform crypto or TextEncoder).

function utf8(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0x80) out.push(cp);
    else if (cp < 0x800) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 63));
    else if (cp < 0x10000) out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    else out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
  }
  return out;
}

export function sha1Hex(bytes: number[]): string {
  const msg = bytes.slice();
  const bitLen = bytes.length * 8;
  msg.push(0x80);
  while (msg.length % 64 !== 56) msg.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  msg.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
  msg.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);

  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  const w = new Array<number>(80);
  const rotl = (x: number, n: number) => (x << n) | (x >>> (32 - n));

  for (let i = 0; i < msg.length; i += 64) {
    for (let t = 0; t < 16; t++) {
      w[t] = (msg[i + 4 * t] << 24) | (msg[i + 4 * t + 1] << 16) | (msg[i + 4 * t + 2] << 8) | msg[i + 4 * t + 3];
    }
    for (let t = 16; t < 80; t++) w[t] = rotl(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1);
    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let t = 0; t < 80; t++) {
      let f: number, k: number;
      if (t < 20) { f = (b & c) | (~b & d); k = 0x5a827999; }
      else if (t < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
      else if (t < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
      else { f = b ^ c ^ d; k = 0xca62c1d6; }
      const tmp = (rotl(a, 5) + f + e + k + w[t]) | 0;
      e = d; d = c; c = rotl(b, 30); b = a; a = tmp;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
  }
  return [h0, h1, h2, h3, h4].map((h) => (h >>> 0).toString(16).padStart(8, '0')).join('');
}
