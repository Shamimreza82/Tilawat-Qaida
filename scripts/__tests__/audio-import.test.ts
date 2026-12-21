/// <reference types="node" />
/// <reference types="jest" />
import path from 'node:path';

import {
  audioIdFromFileName,
  clearSignoff,
  loadRecordingList,
  parseCsv,
  planImport,
  autoThreshold,
  frameLevels,
  speechSegments,
  type RecordingRow,
  type SourceClip,
} from '../audio-import-lib';

const row = (audioId: string, overrides: Partial<RecordingRow> = {}): RecordingRow => ({
  audioId,
  fileName: `${audioId.replace(/\./g, '__')}.m4a`,
  folder: audioId.startsWith('exp.') ? 'explanations' : 'letters',
  kind: 'letter',
  text: '',
  pages: [],
  status: 'pending',
  recordedBy: '',
  approvedBy: '',
  ...overrides,
});

const clip = (name: string): SourceClip => ({ path: `/in/${name}`, name });

describe('parseCsv / loadRecordingList', () => {
  it('handles BOM, CRLF and quoted fields', () => {
    const rows = parseCsv('\uFEFFa,b\r\n"x, y","he said ""hi"""\r\n');
    expect(rows).toEqual([
      ['a', 'b'],
      ['x, y', 'he said "hi"'],
    ]);
  });

  it('loads curated rows and derives missing explanation folder/pages', () => {
    const curated = loadRecordingList(
      'audio_id,file_name,folder,kind,arabic_text,pages,status,recorded_by,approved_by\n' +
        'ar.letter.ba,ar__letter__ba.m4a,letters,letter,ب,5 6,pending,,,',
    );
    expect(curated[0]).toMatchObject({ audioId: 'ar.letter.ba', folder: 'letters', pages: [5, 6], text: 'ب' });

    const exp = loadRecordingList(
      'audio_id,file_name,printed_page,lesson,script_status,status,recorded_by,approved_by\n' +
        'exp.p009,exp__p009.m4a,9,দ্বিতীয় পাঠ,not written,pending,,',
    );
    expect(exp[0]).toMatchObject({ audioId: 'exp.p009', folder: 'explanations', fileName: 'exp__p009.m4a', pages: [9] });
  });

  it('rejects a mismatched file_name', () => {
    expect(() =>
      loadRecordingList('audio_id,file_name\nar.letter.ba,ar__letter__ta.m4a'),
    ).toThrow(/file_name mismatch/);
  });
});

describe('audioIdFromFileName', () => {
  it('accepts both __ and . ID spellings', () => {
    expect(audioIdFromFileName('/x/ar__harakat__ba__fatha.wav')).toBe('ar.harakat.ba.fatha');
    expect(audioIdFromFileName('/x/ar.harakat.ba.fatha.m4a')).toBe('ar.harakat.ba.fatha');
  });
});

describe('planImport', () => {
  const rows = [
    row('ar.letter.alif'),
    row('ar.letter.ba'),
    row('ar.letter.ta'),
  ];
  const assetsAudioDir = path.resolve('/repo/assets/audio');

  it('matches files named by ID first, then fills remaining rows in CSV order', () => {
    const { entries, warnings } = planImport({
      clips: [clip('clip_2.wav'), clip('clip_10.wav'), clip('ar__letter__ta.wav')],
      selectedRows: rows,
      targetRows: rows,
      assetsAudioDir,
    });
    expect(warnings).toEqual([]);
    expect(entries.map((e) => [e.row.audioId, e.clip.name, e.matchedByName])).toEqual([
      ['ar.letter.ta', 'ar__letter__ta.wav', true],
      ['ar.letter.alif', 'clip_2.wav', false],
      ['ar.letter.ba', 'clip_10.wav', false], // natural sort: 2 before 10
    ]);
    expect(entries[2].output).toBe(path.join(assetsAudioDir, 'letters', 'ar__letter__ba.m4a'));
  });

  it('skips recorded rows unless force includes them, and applies start/limit', () => {
    const targetRows = [
      row('ar.letter.alif', { status: 'recorded' }),
      row('ar.letter.ba'),
      row('ar.letter.ta'),
    ];
    const pending = targetRows.filter((r) => r.status !== 'recorded');
    const limited = planImport({
      clips: [clip('a.wav')],
      selectedRows: targetRows,
      targetRows: pending,
      assetsAudioDir,
      start: 2,
      limit: 1,
    });
    expect(limited.entries[0].row.audioId).toBe('ar.letter.ta');
  });

  it('throws when there are more unnamed clips than target rows', () => {
    expect(() =>
      planImport({
        clips: [clip('a.wav'), clip('b.wav'), clip('c.wav'), clip('d.wav')],
        selectedRows: rows,
        targetRows: rows,
        assetsAudioDir,
      }),
    ).toThrow(/Too many unnamed clips/);
  });

  it('allows partial imports and warns about unfilled rows', () => {
    const { entries, warnings } = planImport({
      clips: [clip('a.wav')],
      selectedRows: rows,
      targetRows: rows,
      assetsAudioDir,
    });
    expect(entries).toHaveLength(1);
    expect(entries[0].row.audioId).toBe('ar.letter.alif');
    expect(warnings.join(' ')).toMatch(/first 1 of 3/);
  });

  it('maps take segments onto rows in order', () => {
    const { entries } = planImport({
      clips: [
        { path: '/in/take.wav', name: 'take [0.5–1.2s]', start: 0.5, end: 1.2 },
        { path: '/in/take.wav', name: 'take [1.8–2.4s]', start: 1.8, end: 2.4 },
      ],
      selectedRows: rows,
      targetRows: rows,
      assetsAudioDir,
    });
    expect(entries.map((e) => [e.row.audioId, e.clip.start, e.clip.end])).toEqual([
      ['ar.letter.alif', 0.5, 1.2],
      ['ar.letter.ba', 1.8, 2.4],
    ]);
  });
});

describe('loudness splitting', () => {
  const FR = 0.05; // seconds per level frame
  /** Levels in dB, one per 50 ms frame: [fromSec, toSec, dB] spans over a noise bed. */
  const track = (totalSec: number, noise: number, spans: [number, number, number][]) => {
    const lv = Array.from({ length: Math.round(totalSec / FR) }, () => noise);
    for (const [a, b, db] of spans) for (let i = Math.round(a / FR); i < Math.round(b / FR); i++) lv[i] = db;
    return lv;
  };
  const opts = { frameSec: FR, threshold: -24, floor: -45, minGap: 0.7, minClip: 0.15 };
  const near = (segs: { start: number; end: number }[]) => segs.map((x) => [+x.start.toFixed(2), +x.end.toFixed(2)]);

  it('measures 50 ms frame levels in dBFS', () => {
    const half = new Int16Array(800).fill(16384); // 0.1 s at 8 kHz, half scale
    const lv = frameLevels(half, 8000, FR);
    expect(lv).toHaveLength(2);
    expect(lv[0]).toBeCloseTo(-6.02, 1);
    expect(frameLevels(new Int16Array(400), 8000, FR)[0]).toBeLessThan(-90);
  });

  it('sets the threshold 12 dB above the room noise or 12 dB below the speech, whichever is louder', () => {
    const quietRoom = [...Array(80).fill(-48), ...Array(20).fill(-12)];
    expect(autoThreshold(quietRoom)).toMatchObject({ floor: -48, speech: -12, threshold: -24 });
    const loudRoom = [...Array(80).fill(-30), ...Array(20).fill(-14)];
    expect(autoThreshold(loudRoom).threshold).toBe(-18);
  });

  it('splits at a noisy pause the old silence detector missed, without clipping a quiet word ending', () => {
    // speech 1.0–2.0, room noise at -27 dB in the pause (above -35 dB "silence"), speech 3.0–3.5, soft tail to 3.7
    const lv = track(5, -45, [[1.0, 2.0, -12], [2.0, 3.0, -27], [3.0, 3.5, -12], [3.5, 3.7, -30]]);
    expect(near(speechSegments(lv, opts))).toEqual([
      [0.85, 2.5], // 0.15 s lead-in; stops at the middle of the pause
      [2.5, 3.9], // keeps the -30 dB tail (above noise + 10) and 0.2 s after it
    ]);
  });

  it('keeps a short pause inside an item, and drops a click', () => {
    const lv = track(6, -45, [[1.0, 1.5, -12], [1.9, 2.4, -12], [3.6, 3.65, -10], [4.5, 5.0, -12]]);
    expect(near(speechSegments(lv, opts))).toEqual([[0.85, 2.6], [4.35, 5.2]]);
  });

  it('never reaches more than half a pause or 0.5 s past the speech', () => {
    const lv = track(4, -45, [[0.0, 1.0, -30], [1.0, 1.5, -12], [1.5, 4.0, -30]]);
    expect(near(speechSegments(lv, opts))).toEqual([[0.5, 2.0]]);
  });
});

describe('clearSignoff', () => {
  const csv =
    '\uFEFFaudio_id,arabic_text,status,recorded_by,approved_by\n' +
    'ar.letter.ba,ب,recorded,Qamar Apps - Lesson 01,Qari A\n' +
    'ar.word.x,"a, b",recorded,Qamar Apps,\n' +
    'ar.letter.ta,ت,pending,,\n';

  it('blanks recorded_by and approved_by only for the replaced IDs', () => {
    const out = clearSignoff(csv, new Set(['ar.letter.ba', 'ar.word.x']));
    expect(parseCsv(out)).toEqual([
      ['audio_id', 'arabic_text', 'status', 'recorded_by', 'approved_by'],
      ['ar.letter.ba', 'ب', 'recorded', '', ''],
      ['ar.word.x', 'a, b', 'recorded', '', ''],
      ['ar.letter.ta', 'ت', 'pending', '', ''],
    ]);
    expect(out.startsWith('\uFEFF')).toBe(true);
    expect(out).toContain('"a, b"');
  });

  it('returns the text unchanged when nothing it lists was replaced', () => {
    expect(clearSignoff(csv, new Set(['ar.letter.zz']))).toBe(csv);
  });
});
