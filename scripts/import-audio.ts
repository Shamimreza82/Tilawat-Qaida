/// <reference types="node" />
/**
 * Import Qari/teacher recordings into assets/audio and rebuild the generated audio registry.
 *
 *   npm run audio:import -- --dir ./recordings                     # folder of WAVs, CSV order
 *   npm run audio:import -- --dir ./recordings --set all --dry-run # preview a named-folder import
 *   npm run audio:import -- --take qari-take.wav --set curated     # one long take split at silences
 *   npm run audio:import -- --take explain.wav --set explanations --start 1 --limit 6
 *
 * Options:
 *   --set curated|explanations|all   Recording list to use (default curated)
 *   --start <n>                      First row to fill, 1-based (default 1)
 *   --limit <n>                      Import at most n rows
 *   --dry-run                        Print the mapping; write nothing
 *   --force                          Overwrite existing .m4a files (default refuses)
 *   --silence <dB>                   Silence threshold for --take (default -40dB)
 *   --min-silence <sec>              Minimum silence gap (default 0.4)
 *   --min-clip <sec>                 Drop cut segments shorter than this (default 0.15)
 *   --no-build                       Skip running `npm run content:build` afterwards
 *
 * A file whose base name is an audio ID (ar__letter__ba.wav or ar.letter.ba.wav) is matched by ID;
 * all other files (or long-take cuts) fill the remaining pending rows in CSV order.
 * Requires ffmpeg for WAV→AAC conversion and for --take; dry-run with --dir needs no ffmpeg.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import {
  loadRecordingList,
  naturalSort,
  planImport,
  segmentsFromSilenceOutput,
  type PlanEntry,
  type RecordingRow,
  type SourceClip,
} from './audio-import-lib';

const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'assets', 'audio');
const CURATED_CSV = path.join(ROOT, 'docs', 'audio', 'curated-arabic-recording-list.csv');
const EXPLANATIONS_CSV = path.join(ROOT, 'docs', 'audio', 'explanation-recording-list.csv');
const AUDIO_EXTS = new Set(['.wav', '.m4a', '.mp3', '.flac', '.ogg', '.aac']);

type AudioSet = 'curated' | 'explanations' | 'all';

interface Args {
  dir?: string;
  take?: string;
  set: AudioSet;
  start: number;
  limit?: number;
  dryRun: boolean;
  force: boolean;
  silence: string;
  minSilence: number;
  minClip: number;
  build: boolean;
}

function usage(): string {
  return fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^\/\*\*?/, '').replace(/^\s*\* ?/gm, '').trim();
}

function parseArgs(argv: string[]): Args {
  const args: Args = {
    set: 'curated',
    start: 1,
    dryRun: false,
    force: false,
    silence: '-40dB',
    minSilence: 0.4,
    minClip: 0.15,
    build: true,
  };
  const num = (flag: string, v: string | undefined) => {
    const n = Number(v);
    if (v === undefined || !Number.isFinite(n) || n < 0) throw new Error(`${flag} needs a non-negative number`);
    return n;
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === '--help' || a === '-h') {
      console.log(usage());
      process.exit(0);
    } else if (a === '--dir') args.dir = path.resolve(next());
    else if (a === '--take') args.take = path.resolve(next());
    else if (a === '--set') {
      const s = next();
      if (s !== 'curated' && s !== 'explanations' && s !== 'all') throw new Error('--set must be curated, explanations, or all');
      args.set = s;
    } else if (a === '--start') args.start = Math.max(1, Math.floor(num(a, next())));
    else if (a === '--limit') args.limit = Math.floor(num(a, next()));
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--force') args.force = true;
    else if (a === '--silence') args.silence = next();
    else if (a === '--min-silence') args.minSilence = num(a, next());
    else if (a === '--min-clip') args.minClip = num(a, next());
    else if (a === '--no-build') args.build = false;
    else throw new Error(`Unknown option: ${a}\n\n${usage()}`);
  }
  if (!!args.dir === !!args.take) throw new Error('Give exactly one of --dir <folder> or --take <file.wav>');
  return args;
}

function readRows(file: string): RecordingRow[] {
  return loadRecordingList(fs.readFileSync(file, 'utf8'));
}

function selectRows(set: AudioSet): RecordingRow[] {
  if (set === 'curated') return readRows(CURATED_CSV);
  if (set === 'explanations') return readRows(EXPLANATIONS_CSV);
  const seen = new Set<string>();
  const all: RecordingRow[] = [];
  for (const row of [...readRows(CURATED_CSV), ...readRows(EXPLANATIONS_CSV)]) {
    if (seen.has(row.audioId)) continue;
    seen.add(row.audioId);
    all.push(row);
  }
  return all;
}

function ensureFfmpeg() {
  const r = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  if (r.error || r.status !== 0) {
    throw new Error(
      'ffmpeg was not found on PATH. Install ffmpeg (with AAC encoder) to convert recordings, ' +
        'or pass --dry-run with --dir to preview a mapping without converting.',
    );
  }
}

function readDirClips(dir: string): SourceClip[] {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error(`Not a folder: ${dir}`);
  const files = naturalSort(
    fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isFile() && !d.name.startsWith('.') && AUDIO_EXTS.has(path.extname(d.name).toLowerCase()))
      .map((d) => path.join(dir, d.name)),
    (p) => path.basename(p),
  );
  if (!files.length) throw new Error(`No audio files (${[...AUDIO_EXTS].join(', ')}) in ${dir}`);
  return files.map((p) => ({ path: p, name: path.basename(p) }));
}

function splitTake(take: string, args: Args): SourceClip[] {
  if (!fs.existsSync(take)) throw new Error(`Take not found: ${take}`);
  ensureFfmpeg();
  const r = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-nostats', '-i', take, '-af', `silencedetect=noise=${args.silence}:d=${args.minSilence}`, '-f', 'null', '-'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  const stderr = r.stderr ?? '';
  if (r.status !== 0) throw new Error(`ffmpeg silencedetect failed (exit ${r.status}):\n${stderr.slice(-2000)}`);
  const segments = segmentsFromSilenceOutput(stderr, args.minClip);
  if (!segments.length) {
    throw new Error(
      `No clips found in ${path.basename(take)}. Check the pauses (try --silence -35dB --min-silence 0.3) ` +
        'or that the take has silence between items.',
    );
  }
  const base = path.basename(take);
  return segments.map((s) => ({
    path: take,
    name: `${base} [${s.start.toFixed(2)}–${s.end.toFixed(2)}s]`,
    start: s.start,
    end: s.end,
  }));
}

function convertClip(entry: PlanEntry, force: boolean) {
  const out = entry.output;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const args = ['-hide_banner', '-loglevel', 'error'];
  if (force) args.push('-y');
  args.push('-i', entry.clip.path);
  if (entry.clip.start !== undefined) args.push('-ss', entry.clip.start.toFixed(3));
  if (entry.clip.end !== undefined && entry.clip.start !== undefined) {
    args.push('-t', (entry.clip.end - entry.clip.start).toFixed(3));
  }
  args.push('-vn', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', out);
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.error || r.status !== 0) {
    throw new Error(`ffmpeg failed for ${entry.row.audioId} (${entry.clip.name}):\n${(r.stderr ?? r.error?.message ?? '').slice(-1500)}`);
  }
  if (!fs.existsSync(out) || fs.statSync(out).size === 0) throw new Error(`ffmpeg produced no file for ${entry.row.audioId}`);
}

function runContentBuild() {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['run', 'content:build'], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (r.status !== 0) throw new Error('npm run content:build failed');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const selectedRows = selectRows(args.set);
  const targetRows = args.force ? selectedRows : selectedRows.filter((r) => r.status !== 'recorded');

  // For a take, dry-run still needs silence detection; for a folder, dry-run needs no ffmpeg.
  let clips: SourceClip[];
  if (args.take) clips = splitTake(args.take, args);
  else clips = readDirClips(args.dir!);

  const { entries, warnings } = planImport({
    clips,
    selectedRows,
    targetRows,
    assetsAudioDir: AUDIO_DIR,
    start: args.start,
    limit: args.limit,
  });
  for (const w of warnings) console.warn(`warning: ${w}`);
  if (!entries.length) {
    console.log('Nothing to import: no matching pending rows.');
    return;
  }

  for (const e of entries) {
    const relOut = path.relative(ROOT, e.output);
    if (path.isAbsolute(relOut) || relOut.startsWith('..')) throw new Error(`Refusing output outside the repo: ${e.output}`);
  }
  const conflicts = entries.filter((e) => fs.existsSync(e.output));
  if (conflicts.length && !args.force) {
    throw new Error(
      `${conflicts.length} destination file(s) already exist (re-run with --force to overwrite):\n` +
        conflicts.slice(0, 10).map((e) => `  ${path.relative(ROOT, e.output)}`).join('\n') +
        (conflicts.length > 10 ? `\n  … and ${conflicts.length - 10} more` : ''),
    );
  }

  console.log(`${args.dryRun ? 'Planned' : 'Importing'} ${entries.length} clip(s):`);
  for (const [i, e] of entries.entries()) {
    const via = e.matchedByName ? 'by name' : args.take ? 'take order' : 'CSV order';
    const text = e.row.text ? `  «${e.row.text}»` : '';
    console.log(
      `  ${String(i + 1).padStart(4)}. ${e.row.audioId}  (${via})  ${e.clip.name} → ${path.relative(ROOT, e.output)}${text}`,
    );
  }
  if (args.dryRun) {
    console.log('Dry run: nothing was written.');
    return;
  }

  ensureFfmpeg();
  for (const e of entries) convertClip(e, args.force);
  console.log(`Wrote ${entries.length} recording(s) under ${path.relative(ROOT, AUDIO_DIR)}.`);

  if (args.build) {
    runContentBuild();
    console.log('Next: listen through every clip once, mark recorded_by/approved_by, then run npm run content:validate.');
  }
}

try {
  main();
} catch (e) {
  console.error(`\nError: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
