/// <reference types="node" />
/// <reference types="jest" />
import path from 'node:path';

import {
  audioIdFromFileName,
  loadRecordingList,
  parseCsv,
  planImport,
  segmentsFromSilenceOutput,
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

describe('segmentsFromSilenceOutput', () => {
  it('cuts leading, middle and trailing silence into clips', () => {
    const stderr = [
      '  Duration: 00:00:10.00, start: 0.000000, bitrate: 1536 kb/s',
      '[silencedetect @ 0x1] silence_start: 0',
      '[silencedetect @ 0x1] silence_end: 0.5 | silence_duration: 0.5',
      '[silencedetect @ 0x1] silence_start: 2.0',
      '[silencedetect @ 0x1] silence_end: 2.4 | silence_duration: 0.4',
      '[silencedetect @ 0x1] silence_start: 3.0',
      '[silencedetect @ 0x1] silence_end: 10.0 | silence_duration: 7.0',
    ].join('\n');
    expect(segmentsFromSilenceOutput(stderr, 0.15)).toEqual([
      { start: 0.5, end: 2.0, duration: 1.5 },
      { start: 2.4, end: 3.0, duration: 0.6 },
    ]);
  });

  it('closes a quiet tail at the reported duration and drops tiny blips', () => {
    const stderr = [
      '  Duration: 00:00:05.00, start: 0.000000, bitrate: 1536 kb/s',
      '[silencedetect @ 0x1] silence_start: 1.0',
      '[silencedetect @ 0x1] silence_end: 1.1 | silence_duration: 0.1',
      '[silencedetect @ 0x1] silence_start: 4.0',
    ].join('\n');
    expect(segmentsFromSilenceOutput(stderr, 0.2)).toEqual([{ start: 0, end: 1.0, duration: 1.0 }, { start: 1.1, end: 4.0, duration: 2.9 }]);
  });
});
