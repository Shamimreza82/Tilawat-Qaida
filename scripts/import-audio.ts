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
 *   --force                          Overwrite existing .m4a files (default refuses) and clear
 *                                    their recorded_by/approved_by; with --force every row is a
 *                                    target, so --start counts rows in the whole list
 *   --silence <dB>                   --take: sound louder than this is speech (default: measured from
 *                                    the take, 12 dB above its room noise or 12 dB below its speech,
 *                                    whichever is louder). Raise it (e.g. -18dB) if items run together.
 *   --min-silence <sec>              --take: a pause this long ends an item (default 0.4). Raise it if
 *                                    an item has pauses inside it (letter pairs, spelled syllables).
 *   --min-clip <sec>                 --take: drop sounds shorter than this, e.g. clicks (default 0.15)
 *   --no-build                       Skip running `npm run content:build` afterwards
 *
 * A file whose base name is an audio ID (ar__letter__ba.wav or ar.letter.ba.wav) is matched by ID;
 * all other files (or long-take cuts) fill the remaining pending rows in CSV order.
 * A take is split by loudness, not by absolute silence, so a room with fan or traffic noise still
 * splits at the Qari's pauses; each clip keeps its word's soft ending plus a short margin.
 * Requires ffmpeg for WAV→AAC conversion and for --take; dry-run with --dir needs no ffmpeg.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import {
  clearSignoff,
  loadRecordingList,
  naturalSort,
  planImport,
  autoThreshold,
  frameLevels,
  speechSegments,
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
  /** dB; undefined = measure from the take. */
  silence?: number;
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
    else if (a === '--silence') {
      const v = next();
      const n = Number(v.replace(/\s*db$/i, ''));
      if (!Number.isFinite(n) || n > 0) throw new Error('--silence needs a level in dB, e.g. -30dB');
      args.silence = n;
    }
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

const SPLIT_RATE = 8000; // Hz; plenty to measure loudness
const FRAME_SEC = 0.05;

function splitTake(take: string, args: Args): SourceClip[] {
  if (!fs.existsSync(take)) throw new Error(`Take not found: ${take}`);
  ensureFfmpeg();
  const r = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-loglevel', 'error', '-i', take, '-ac', '1', '-ar', String(SPLIT_RATE), '-f', 's16le', '-'],
    { maxBuffer: 1024 * 1024 * 1024 },
  );
  if (r.status !== 0) throw new Error(`ffmpeg could not read ${path.basename(take)} (exit ${r.status}):\n${String(r.stderr).slice(-2000)}`);
  const pcm = r.stdout as Buffer;
  const samples = new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length - (pcm.length % 2)));
  const levels = frameLevels(samples, SPLIT_RATE, FRAME_SEC);
  const auto = autoThreshold(levels);
  const threshold = args.silence ?? auto.threshold;
  const segments = speechSegments(levels, {
    frameSec: FRAME_SEC,
    threshold,
    floor: auto.floor,
    minGap: args.minSilence,
    minClip: args.minClip,
  });
  const db = (n: number) => `${n.toFixed(1)} dB`;
  console.log(
    `${path.basename(take)}: room noise ${db(auto.floor)}, speech ${db(auto.speech)}, ` +
      `split at ${db(threshold)}${args.silence === undefined ? ' (measured)' : ' (--silence)'}, ` +
      `pauses ≥ ${args.minSilence}s → ${segments.length} clip(s)`,
  );
  if (!segments.length) {
    throw new Error(`No speech found in ${path.basename(take)}. Is it the right file? Try a lower --silence, e.g. -35dB.`);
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

  let plan: ReturnType<typeof planImport>;
  try {
    plan = planImport({
      clips,
      selectedRows,
      targetRows,
      assetsAudioDir: AUDIO_DIR,
      start: args.start,
      limit: args.limit,
    });
  } catch (e) {
    if (args.take && e instanceof Error && e.message.startsWith('Too many unnamed clips')) {
      e.message +=
        '\nThe take split into more clips than the sheet has items. If items have pauses inside them ' +
        '(letter pairs, spelled syllables), raise --min-silence above those pauses (e.g. --min-silence 2); ' +
        'if a click or cough was counted, raise --min-clip or record the sheet again.';
    }
    throw e;
  }
  const { entries, warnings } = plan;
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
  const replaced = new Set(conflicts.map((e) => e.row.audioId));
  for (const e of entries) convertClip(e, args.force);
  console.log(`Wrote ${entries.length} recording(s) under ${path.relative(ROOT, AUDIO_DIR)}.`);
  // A replaced clip is a new recording: drop the old one's credit and the Qari's sign-off.
  if (replaced.size) {
    for (const csv of [CURATED_CSV, EXPLANATIONS_CSV]) {
      const text = fs.readFileSync(csv, 'utf8');
      const next = clearSignoff(text, replaced);
      if (next !== text) fs.writeFileSync(csv, next);
    }
    console.log(`Replaced ${replaced.size} existing recording(s); cleared their recorded_by/approved_by.`);
  }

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
