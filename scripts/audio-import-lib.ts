/// <reference types="node" />
/**
 * Pure helpers for scripts/import-audio.ts. No ffmpeg/FS side effects here so they are unit-testable.
 */
import path from 'node:path';

import { audioFileName } from '../src/services/content/audioId';

export interface RecordingRow {
  audioId: string;
  fileName: string;
  folder: string;
  kind: string;
  /** Arabic text, or the explanation's page label. Empty when the CSV has no text column. */
  text: string;
  pages: number[];
  status: string;
  recordedBy: string;
  approvedBy: string;
}

export interface SourceClip {
  /** Absolute path to the input file (a folder file or the long take). */
  path: string;
  /** Display name for logs. */
  name: string;
  /** Long-take cut bounds in seconds; undefined for a whole input file. */
  start?: number;
  end?: number;
}

export interface PlanEntry {
  row: RecordingRow;
  clip: SourceClip;
  /** Absolute destination path under assets/audio. */
  output: string;
  /** True if the clip's file name already carried its audio ID. */
  matchedByName: boolean;
}

/** Minimal CSV parser: quoted fields, doubled quotes, CRLF/LF. Matches the recording lists. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) {
    row.push(field.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows;
}

/**
 * Blank `recorded_by` and `approved_by` for audio IDs whose recording was just replaced, so a new take
 * never inherits the old clip's credit or the Qari's sign-off. Returns the text unchanged if no listed
 * ID has a sign-off to clear; otherwise re-serializes (BOM kept, LF, quotes only where needed).
 */
export function clearSignoff(csvText: string, replaced: ReadonlySet<string>): string {
  const [header, ...rows] = parseCsv(csvText);
  if (!header) return csvText;
  const idI = header.indexOf('audio_id');
  const cols = ['recorded_by', 'approved_by'].map((c) => header.indexOf(c)).filter((i) => i >= 0);
  let changed = false;
  for (const r of rows) {
    if (!replaced.has((r[idI] ?? '').trim())) continue;
    for (const i of cols) {
      if (r[i]) {
        r[i] = '';
        changed = true;
      }
    }
  }
  if (!changed || idI < 0) return csvText;
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const bom = csvText.startsWith('\uFEFF') ? '\uFEFF' : '';
  return bom + [header, ...rows].map((r) => r.map(esc).join(',')).join('\n') + '\n';
}

/** Folder rule from docs/AUDIO_REQUIREMENTS.md §3. */
export function folderFor(audioId: string): string {
  if (audioId.startsWith('exp.')) return 'explanations';
  if (audioId.startsWith('ar.letter.')) return 'letters';
  if (audioId.startsWith('ar.harakat.')) return 'harakat';
  if (audioId.startsWith('ar.drill.')) return 'makharij';
  return 'exercises';
}

export function loadRecordingList(csvText: string): RecordingRow[] {
  const [header, ...rows] = parseCsv(csvText);
  if (!header?.length) throw new Error('Recording list is empty');
  const col = (name: string) => header.indexOf(name);
  const idCol = col('audio_id');
  if (idCol < 0) throw new Error('Recording list has no audio_id column');
  const value = (r: string[], name: string) => {
    const i = col(name);
    return i >= 0 ? (r[i] ?? '') : '';
  };
  return rows
    .filter((r) => r.length > 1 && (r[idCol] ?? '').trim())
    .map((r) => {
      const audioId = r[idCol].trim();
      const expected = audioFileName(audioId);
      const listed = value(r, 'file_name');
      if (listed && listed !== expected) {
        throw new Error(`Recording list file_name mismatch for ${audioId}: "${listed}" ≠ "${expected}"`);
      }
      const pages = value(r, 'pages')
        .split(/\s+/)
        .filter(Boolean)
        .map(Number)
        .filter(Number.isFinite);
      const printedPage = Number(value(r, 'printed_page'));
      if (!pages.length && Number.isFinite(printedPage) && printedPage > 0) pages.push(printedPage);
      return {
        audioId,
        fileName: expected,
        folder: value(r, 'folder') || folderFor(audioId),
        kind: value(r, 'kind'),
        text: value(r, 'arabic_text') || value(r, 'script') || '',
        pages,
        status: value(r, 'status') || 'pending',
        recordedBy: value(r, 'recorded_by'),
        approvedBy: value(r, 'approved_by'),
      };
    });
}

export function naturalSort<T>(items: T[], key: (item: T) => string): T[] {
  return [...items].sort((a, b) => key(a).localeCompare(key(b), undefined, { numeric: true, sensitivity: 'base' }));
}

export function audioIdFromFileName(filePath: string): string {
  return path.basename(filePath).replace(/\.[^.]+$/, '').replace(/__/g, '.');
}

export interface PlanInput {
  clips: SourceClip[];
  /** Every row in the selected list (used when matching by file name). */
  selectedRows: RecordingRow[];
  /** Rows still needing audio; sequential clips map to these in order. */
  targetRows: RecordingRow[];
  assetsAudioDir: string;
  /** 1-based index into targetRows where sequential mapping starts. */
  start?: number;
  /** Maximum number of sequential rows to map. */
  limit?: number;
}

/**
 * Map input clips to recording-list rows.
 * - Files already named like an audio ID (`ar__letter__ba.wav` or `ar.letter.ba.wav`) match directly.
 * - The remaining clips (sorted naturally) map, in order, to the remaining target rows in CSV order.
 */
export function planImport(input: PlanInput): { entries: PlanEntry[]; warnings: string[] } {
  const byId = new Map(input.selectedRows.map((r) => [r.audioId, r]));
  const warnings: string[] = [];
  const claimed = new Set<string>();
  const direct: { clip: SourceClip; row: RecordingRow }[] = [];
  const unmatched: SourceClip[] = [];

  for (const clip of input.clips) {
    const row = byId.get(audioIdFromFileName(clip.path));
    if (row && !claimed.has(row.audioId)) {
      claimed.add(row.audioId);
      direct.push({ clip, row });
    } else {
      if (row) warnings.push(`${clip.name}: duplicate clip for ${row.audioId}; treating as sequential`);
      unmatched.push(clip);
    }
  }

  const from = Math.max(1, input.start ?? 1);
  const to = input.limit !== undefined ? from - 1 + Math.max(0, input.limit) : undefined;
  const sequentialRows = input.targetRows
    .slice(from - 1, to ?? undefined)
    .filter((r) => !claimed.has(r.audioId));
  const sequentialClips = naturalSort(unmatched, (c) => path.basename(c.path));

  if (sequentialClips.length > sequentialRows.length) {
    throw new Error(
      `Too many unnamed clips: ${sequentialClips.length} clips but only ${sequentialRows.length} matching rows ` +
        `(use --start/--limit or the right --set; named files can be imported together).`,
    );
  }
  if (sequentialClips.length < sequentialRows.length) {
    warnings.push(
      `${sequentialClips.length} unnamed clip(s) will fill the first ${sequentialClips.length} of ${sequentialRows.length} available rows.`,
    );
  }

  const entries: PlanEntry[] = [];
  for (const { clip, row } of direct) {
    entries.push({ row, clip, output: path.join(input.assetsAudioDir, row.folder, row.fileName), matchedByName: true });
  }
  for (let i = 0; i < sequentialClips.length; i++) {
    const row = sequentialRows[i];
    entries.push({
      row,
      clip: sequentialClips[i],
      output: path.join(input.assetsAudioDir, row.folder, row.fileName),
      matchedByName: false,
    });
  }
  return { entries, warnings };
}

export interface ClipSegment {
  start: number;
  end: number;
  duration: number;
}

/** RMS level in dBFS of each `frameSec` frame of mono 16-bit samples (silence ≈ -100). */
export function frameLevels(samples: Int16Array, sampleRate: number, frameSec = 0.05): number[] {
  const size = Math.max(1, Math.round(sampleRate * frameSec));
  const out: number[] = [];
  for (let i = 0; i + size <= samples.length; i += size) {
    let sum = 0;
    for (let j = i; j < i + size; j++) sum += samples[j] * samples[j];
    const rms = Math.sqrt(sum / size);
    out.push(rms > 0 ? 20 * Math.log10(rms / 32768) : -100);
  }
  return out;
}

/**
 * Pick the speech/pause threshold from a take's own levels: the room noise is the quietest 10 % of
 * frames, the speech the loudest 5 %. Speech must be 12 dB above the noise and within 12 dB of the
 * speech level, so a noisy room (a fan, traffic) does not hide the pauses between items.
 */
export function autoThreshold(levels: number[]): { floor: number; speech: number; threshold: number } {
  if (!levels.length) return { floor: -100, speech: -100, threshold: -40 };
  const sorted = [...levels].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
  const floor = at(0.1);
  const speech = at(0.95);
  return { floor, speech, threshold: Math.max(floor + 12, speech - 12) };
}

export interface SpeechSplitOptions {
  frameSec: number;
  /** Frames louder than this (dB) are speech. */
  threshold: number;
  /** Room-noise level (dB); a clip's soft start/end is kept while it stays 10 dB above this. */
  floor: number;
  /** A pause must last this long (s) to end an item; shorter pauses stay inside the item. */
  minGap: number;
  /** Drop speech shorter than this (s): clicks and taps. */
  minClip: number;
  /** Furthest a clip may reach past its speech, in seconds (default 0.5). */
  maxExtend?: number;
  padStart?: number;
  padEnd?: number;
}

/**
 * Split a take into items by loudness. Speech runs separated by at least `minGap` of quieter sound
 * are items. Each item then keeps its soft start and tail (still 10 dB above the room noise) plus a
 * small margin, up to `maxExtend`, and never past the middle of the pause to its neighbour, so a
 * word's quiet ending is not cut off and no clip takes a piece of the next one.
 */
export function speechSegments(levels: number[], o: SpeechSplitOptions): ClipSegment[] {
  const fr = o.frameSec;
  const maxExtend = o.maxExtend ?? 0.5;
  const padStart = o.padStart ?? 0.15;
  const padEnd = o.padEnd ?? 0.2;
  const total = levels.length * fr;

  const runs: [number, number][] = []; // [first frame, last frame]
  let first = -1;
  let last = -1;
  for (let i = 0; i < levels.length; i++) {
    if (levels[i] <= o.threshold) continue;
    if (first < 0) first = i;
    else if ((i - last - 1) * fr >= o.minGap - 1e-9) {
      runs.push([first, last]);
      first = i;
    }
    last = i;
  }
  if (first >= 0) runs.push([first, last]);
  const speech = runs
    .map(([a, b]) => [a * fr, (b + 1) * fr] as const)
    .filter(([a, b]) => b - a >= o.minClip - 1e-9);

  const soft = o.floor + 10;
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return speech.map(([a, b], k) => {
    const lo = Math.max(k === 0 ? 0 : (speech[k - 1][1] + a) / 2, a - maxExtend);
    const hi = Math.min(k === speech.length - 1 ? total : (b + speech[k + 1][0]) / 2, b + maxExtend);
    let i = Math.round(a / fr);
    while (i > 0 && (i - 1) * fr >= lo - 1e-9 && levels[i - 1] > soft) i--;
    let j = Math.round(b / fr);
    while (j < levels.length && (j + 1) * fr <= hi + 1e-9 && levels[j] > soft) j++;
    const start = round(Math.max(lo, i * fr - padStart));
    const end = round(Math.min(hi, j * fr + padEnd));
    return { start, end, duration: round(end - start) };
  });
}
