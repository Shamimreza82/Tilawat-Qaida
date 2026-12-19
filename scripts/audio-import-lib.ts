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

export interface SilenceSegment {
  start: number;
  end: number;
  duration: number;
}

/**
 * Turn ffmpeg `silencedetect` stderr into non-silent clip segments.
 * Boundaries sit at silence_start/silence_end; leading/trailing silence is dropped.
 */
export function segmentsFromSilenceOutput(stderr: string, minClipSeconds = 0.15): SilenceSegment[] {
  let total: number | undefined;
  const dm = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  if (dm) total = Number(dm[1]) * 3600 + Number(dm[2]) * 60 + Number(dm[3]);

  const events: { kind: 'start' | 'end'; time: number }[] = [];
  for (const line of stderr.split(/\r?\n/)) {
    const sm = /silence_start:\s*(-?[\d.]+)/.exec(line);
    if (sm) events.push({ kind: 'start', time: Math.max(0, Number(sm[1])) });
    const em = /silence_end:\s*(-?[\d.]+)/.exec(line);
    if (em) events.push({ kind: 'end', time: Math.max(0, Number(em[1])) });
  }

  const raw: { start: number; end: number }[] = [];
  let cursor = 0;
  let inSilence = false;
  for (const ev of events) {
    if (ev.kind === 'start') {
      if (!inSilence && ev.time > cursor) raw.push({ start: cursor, end: ev.time });
      inSilence = true;
    } else if (inSilence) {
      inSilence = false;
      cursor = Math.max(cursor, ev.time);
    }
  }
  if (!inSilence && total !== undefined && total > cursor) raw.push({ start: cursor, end: total });

  const round = (n: number) => Math.round(n * 1e6) / 1e6;
  return raw
    .map((s) => ({ start: round(s.start), end: round(s.end), duration: round(s.end - s.start) }))
    .filter((s) => s.duration >= minClipSeconds);
}
