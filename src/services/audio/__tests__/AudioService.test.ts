/// <reference types="jest" />
import { AudioService, REPEAT_GAP_MS, SEQUENCE_GAP_MS, type PlayerDriver } from '../AudioService';

type StatusCb = Parameters<PlayerDriver['addListener']>[1];

/** Fake player that records calls. seekTo resolves when `flush()` is called, to simulate slow loads. */
class FakePlayer implements PlayerDriver {
  calls: string[] = [];
  source: number | null = null;
  currentTime = 0;
  duration = 0;
  playing = false;
  private cbs: StatusCb[] = [];
  private pendingSeeks: (() => void)[] = [];
  removed = false;

  replace(source: number) {
    this.calls.push(`replace:${source}`);
    this.source = source;
    this.currentTime = 0;
  }
  play() {
    this.calls.push('play');
    this.playing = true;
  }
  pause() {
    this.calls.push('pause');
    this.playing = false;
  }
  seekTo(s: number) {
    this.calls.push(`seek:${s}`);
    this.currentTime = s;
    return new Promise<void>((r) => this.pendingSeeks.push(r));
  }
  rate = 1;
  setPlaybackRate(rate: number) {
    this.rate = rate; // not logged in `calls`, so call-order assertions stay about playback
  }
  remove() {
    this.removed = true;
  }
  addListener(_e: 'playbackStatusUpdate', cb: StatusCb) {
    this.cbs.push(cb);
    return { remove: () => (this.cbs = this.cbs.filter((c) => c !== cb)) };
  }
  emit(s: Partial<Parameters<StatusCb>[0]>) {
    this.cbs.forEach((cb) =>
      cb({ currentTime: this.currentTime, duration: this.duration, playing: this.playing, didJustFinish: false, isLoaded: true, ...s }),
    );
  }
  async flush() {
    const s = this.pendingSeeks;
    this.pendingSeeks = [];
    s.forEach((r) => r());
    await Promise.resolve();
    await Promise.resolve();
  }
}

const REGISTRY: Record<string, number> = {
  'ar.letter.ba': 101,
  'ar.letter.ta': 102,
  'exp.p009': 900,
  'lecture.lesson-01': 500,
  'lecture.lesson-05': 505,
  'lecture.lesson-05-2': 506,
};

function setup() {
  const players: FakePlayer[] = [];
  const svc = new AudioService({
    createPlayer: () => {
      const p = new FakePlayer();
      players.push(p);
      return p;
    },
    resolve: (id) => REGISTRY[id],
  });
  return { svc, players };
}

describe('AudioService — clips', () => {
  it('reports pending and plays nothing when no recording exists', async () => {
    const { svc, players } = setup();
    await expect(svc.playClip('ar.letter.jim')).resolves.toBe('pending');
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.jim', status: 'pending', tap: 1 });
    expect(players).toHaveLength(0); // never even created a player, so nothing could play
  });

  it('plays a new clip from the start without seeking', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba');
    expect(players[0].calls).toEqual(['pause', 'replace:101', 'play']);
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ba', status: 'playing', tap: 1 });
  });

  it('restarts the same clip from 0 on every tap', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba');
    const p = players[0];
    p.calls = [];
    const again = svc.playClip('ar.letter.ba');
    await p.flush();
    await again;
    expect(p.calls).toEqual(['pause', 'seek:0', 'play']);
  });

  it('switching items replaces the source (previous clip stops)', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba');
    await svc.playClip('ar.letter.ta');
    expect(players).toHaveLength(1);
    expect(players[0].calls).toEqual(['pause', 'replace:101', 'play', 'pause', 'replace:102', 'play']);
    expect(svc.getState().clip.id).toBe('ar.letter.ta');
  });

  it('rapid re-taps: only the latest request starts playback', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba');
    const p = players[0];
    p.calls = [];
    const a = svc.playClip('ar.letter.ba');
    const b = svc.playClip('ar.letter.ba');
    const c = svc.playClip('ar.letter.ba');
    await p.flush();
    await Promise.all([a, b, c]);
    expect(p.calls.filter((x) => x === 'play')).toHaveLength(1);
  });

  it('a stale restart never plays after the learner tapped an item with no recording', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba');
    const p = players[0];
    p.calls = [];
    const restart = svc.playClip('ar.letter.ba');
    await svc.playClip('ar.letter.jim'); // pending
    await p.flush();
    await restart;
    expect(p.calls).not.toContain('play');
    expect(svc.getState().clip.status).toBe('pending');
  });

  it('returns to idle when the clip finishes', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba');
    players[0].emit({ didJustFinish: true });
    expect(svc.getState().clip.status).toBe('idle');
  });
});

describe('AudioService — explanation', () => {
  it('a page without a recorded explanation is pending and cannot play', async () => {
    const { svc } = setup();
    svc.loadExplanation('exp.p005');
    expect(svc.getState().explanation.status).toBe('pending');
    await expect(svc.playExplanation()).resolves.toBe('pending');
  });

  it('load does not autoplay; play / pause / resume', async () => {
    const { svc, players } = setup();
    svc.loadExplanation('exp.p009');
    const p = players[0];
    expect(p.calls).toEqual(['replace:900']);
    expect(svc.getState().explanation.status).toBe('ready');
    await svc.playExplanation();
    expect(svc.getState().explanation.status).toBe('playing');
    svc.pauseExplanation();
    expect(svc.getState().explanation.status).toBe('paused');
    await svc.toggleExplanation();
    expect(svc.getState().explanation.status).toBe('playing');
    expect(p.calls.filter((c) => c.startsWith('replace'))).toHaveLength(1); // resume, not reload
  });

  it('tapping a letter pauses the explanation and does not resume it', async () => {
    const { svc } = setup();
    svc.loadExplanation('exp.p009');
    await svc.playExplanation();
    await svc.playClip('ar.letter.ba');
    expect(svc.getState().explanation.status).toBe('paused');
    expect(svc.getState().clip.status).toBe('playing');
    // clip finishes — explanation stays paused
    const clipPlayer = (svc as unknown as { clipPlayer: FakePlayer }).clipPlayer;
    clipPlayer.emit({ didJustFinish: true });
    expect(svc.getState().explanation.status).toBe('paused');
  });

  it('starting the explanation stops a playing clip', async () => {
    const { svc } = setup();
    await svc.playClip('ar.letter.ba');
    svc.loadExplanation('exp.p009');
    await svc.playExplanation();
    expect(svc.getState().clip.status).toBe('idle');
  });

  it('tracks progress and the end; play after the end restarts from 0', async () => {
    const { svc, players } = setup();
    svc.loadExplanation('exp.p009');
    const p = players[0];
    await svc.playExplanation();
    p.emit({ currentTime: 12, duration: 60 });
    expect(svc.getState().explanation).toMatchObject({ position: 12, duration: 60 });
    p.emit({ didJustFinish: true, duration: 60 });
    expect(svc.getState().explanation.status).toBe('ended');
    const again = svc.playExplanation();
    await p.flush();
    await again;
    expect(p.calls.slice(-2)).toEqual(['seek:0', 'play']);
    expect(svc.getState().explanation).toMatchObject({ status: 'playing', position: 0 });
  });

  it('seek clamps to the clip length', async () => {
    const { svc, players } = setup();
    svc.loadExplanation('exp.p009');
    const p = players[0];
    p.emit({ duration: 60 });
    await svc.playExplanation();
    p.emit({ currentTime: 1, duration: 60 });
    const s = svc.seekExplanation(500);
    await p.flush();
    await s;
    expect(p.calls).toContain('seek:60');
    expect(svc.getState().explanation.position).toBe(60);
  });

  it('pauseAll (app in background) pauses both channels and resumes nothing', async () => {
    const { svc } = setup();
    svc.loadExplanation('exp.p009');
    await svc.playExplanation();
    svc.pauseAll();
    expect(svc.getState().explanation.status).toBe('paused');
    expect(svc.getState().clip.status).toBe('idle');
  });

  it('dispose releases native players', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba');
    svc.loadExplanation('exp.p009');
    svc.loadLecture('lecture.lesson-01');
    svc.dispose();
    expect(players.every((p) => p.removed)).toBe(true);
  });
});

describe('AudioService — lecture', () => {
  const lecturePlayer = (svc: AudioService) => (svc as unknown as { lecturePlayer: FakePlayer }).lecturePlayer;

  it('a missing lecture recording is pending and plays nothing', async () => {
    const { svc, players } = setup();
    svc.loadLecture('lecture.missing');
    expect(svc.getState().lecture.status).toBe('pending');
    await expect(svc.playLecture()).resolves.toBe('pending');
    expect(players).toHaveLength(0);
  });

  it('load does not autoplay; play / pause / resume', async () => {
    const { svc, players } = setup();
    svc.loadLecture('lecture.lesson-01');
    const p = players[0];
    expect(p.calls).toEqual(['replace:500']);
    expect(svc.getState().lecture.status).toBe('ready');
    await svc.playLecture();
    expect(svc.getState().lecture.status).toBe('playing');
    svc.pauseLecture();
    expect(svc.getState().lecture.status).toBe('paused');
    await svc.toggleLecture();
    expect(svc.getState().lecture.status).toBe('playing');
    expect(p.calls.filter((c) => c.startsWith('replace'))).toHaveLength(1); // resume, not reload
  });

  it('starting the lecture stops a clip and pauses the explanation', async () => {
    const { svc } = setup();
    await svc.playClip('ar.letter.ba');
    svc.loadExplanation('exp.p009');
    await svc.playExplanation();
    svc.loadLecture('lecture.lesson-01');
    await svc.playLecture();
    expect(svc.getState().clip.status).toBe('idle');
    expect(svc.getState().explanation.status).toBe('paused');
    expect(svc.getState().lecture.status).toBe('playing');
  });

  it('tapping a letter pauses the lecture and does not resume it', async () => {
    const { svc } = setup();
    svc.loadLecture('lecture.lesson-01');
    await svc.playLecture();
    await svc.playClip('ar.letter.ba');
    expect(svc.getState().lecture.status).toBe('paused');
    expect(svc.getState().clip.status).toBe('playing');
    const cp = (svc as unknown as { clipPlayer: FakePlayer }).clipPlayer;
    cp.emit({ didJustFinish: true });
    expect(svc.getState().lecture.status).toBe('paused');
  });

  it('starting the explanation pauses the lecture', async () => {
    const { svc } = setup();
    svc.loadLecture('lecture.lesson-01');
    await svc.playLecture();
    svc.loadExplanation('exp.p009');
    await svc.playExplanation();
    expect(svc.getState().lecture.status).toBe('paused');
    expect(svc.getState().explanation.status).toBe('playing');
  });

  it('tracks progress and the end; play after the end restarts from 0', async () => {
    const { svc } = setup();
    svc.loadLecture('lecture.lesson-01');
    const p = lecturePlayer(svc);
    await svc.playLecture();
    p.emit({ currentTime: 30, duration: 185 });
    expect(svc.getState().lecture).toMatchObject({ position: 30, duration: 185 });
    p.emit({ didJustFinish: true, duration: 185 });
    expect(svc.getState().lecture.status).toBe('ended');
    const again = svc.playLecture();
    await p.flush();
    await again;
    expect(p.calls.slice(-2)).toEqual(['seek:0', 'play']);
    expect(svc.getState().lecture).toMatchObject({ status: 'playing', position: 0 });
  });

  it('seek clamps to the lecture length', async () => {
    const { svc } = setup();
    svc.loadLecture('lecture.lesson-01');
    const p = lecturePlayer(svc);
    p.emit({ duration: 185 });
    await svc.playLecture();
    p.emit({ currentTime: 1, duration: 185 });
    const s = svc.seekLecture(500);
    await p.flush();
    await s;
    expect(p.calls).toContain('seek:185');
    expect(svc.getState().lecture.position).toBe(185);
  });

  it('switching to a lesson\'s second lecture stops the first and starts the second from 0', async () => {
    const { svc } = setup();
    svc.loadLecture('lecture.lesson-05');
    const p = lecturePlayer(svc);
    await svc.playLecture();
    p.emit({ currentTime: 42, duration: 465 });
    svc.loadLecture('lecture.lesson-05-2');
    expect(p.playing).toBe(false);
    expect(svc.getState().lecture).toMatchObject({ id: 'lecture.lesson-05-2', status: 'ready', position: 0, duration: 0 });
    await svc.toggleLecture();
    expect(p.calls.slice(-2)).toEqual(['replace:506', 'play']);
    expect(svc.getState().lecture.status).toBe('playing');
  });

  it('pauseAll pauses the lecture and resumes nothing', async () => {
    const { svc } = setup();
    svc.loadLecture('lecture.lesson-01');
    await svc.playLecture();
    svc.pauseAll();
    expect(svc.getState().lecture.status).toBe('paused');
  });
});

describe('AudioService — listening aids', () => {
  afterEach(() => jest.useRealTimers());

  it('remembers which element asked for the clip', async () => {
    const { svc } = setup();
    await svc.playClip('ar.letter.ba', 'p009.grid/ar.letter.ba~2');
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ba', elementId: 'p009.grid/ar.letter.ba~2' });
  });

  it('applies the clip speed to the playing clip and to later clips', async () => {
    const { svc, players } = setup();
    svc.setClipRate(0.75);
    await svc.playClip('ar.letter.ba');
    expect(players[0].rate).toBe(0.75);
    svc.setClipRate(1);
    expect(players[0].rate).toBe(1);
  });

  it('repeat plays a clip n times, then goes idle', async () => {
    jest.useFakeTimers();
    const { svc, players } = setup();
    svc.setClipRepeat(2);
    await svc.playClip('ar.letter.ba');
    const p = players[0];
    p.calls = [];
    p.emit({ didJustFinish: true });
    expect(svc.getState().clip.status).toBe('playing'); // still repeating
    jest.advanceTimersByTime(REPEAT_GAP_MS);
    await p.flush();
    expect(p.calls).toEqual(['seek:0', 'play']);
    p.emit({ didJustFinish: true });
    expect(svc.getState().clip.status).toBe('idle');
  });

  it('a tap during the repeat gap cancels the pending repetition', async () => {
    jest.useFakeTimers();
    const { svc, players } = setup();
    svc.setClipRepeat(3);
    await svc.playClip('ar.letter.ba');
    players[0].emit({ didJustFinish: true });
    await svc.playClip('ar.letter.ta');
    const p = players[0];
    p.calls = [];
    jest.advanceTimersByTime(REPEAT_GAP_MS * 2);
    await p.flush();
    expect(p.calls).toEqual([]);
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ta', status: 'playing' });
  });

  it('play all skips items without a recording and plays the rest in order', async () => {
    jest.useFakeTimers();
    const { svc, players } = setup();
    await svc.playSequence([
      { audioId: 'ar.letter.ba', elementId: 'a' },
      { audioId: 'ar.letter.jim', elementId: 'b' }, // pending: skipped, never substituted
      { audioId: 'ar.letter.ta', elementId: 'c' },
    ]);
    expect(svc.getState().sequence).toEqual({ active: true, index: 0, total: 2 });
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ba', elementId: 'a', status: 'playing' });
    const p = players[0];
    p.emit({ didJustFinish: true });
    expect(svc.getState().clip.status).toBe('idle');
    jest.advanceTimersByTime(SEQUENCE_GAP_MS);
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ta', elementId: 'c', status: 'playing' });
    expect(svc.getState().sequence.index).toBe(1);
    p.emit({ didJustFinish: true });
    expect(svc.getState().sequence.active).toBe(false);
  });

  it('play all with nothing recorded is pending and plays nothing', async () => {
    const { svc, players } = setup();
    await expect(svc.playSequence([{ audioId: 'ar.letter.jim', elementId: 'b' }])).resolves.toBe('pending');
    expect(svc.getState().sequence.active).toBe(false);
    expect(players).toHaveLength(0);
  });

  it('a tap, stopClip or the explanation ends play all', async () => {
    jest.useFakeTimers();
    const items = [
      { audioId: 'ar.letter.ba', elementId: 'a' },
      { audioId: 'ar.letter.ta', elementId: 'c' },
    ];
    const { svc, players } = setup();

    // Restarting a loaded clip waits for its seek, so flush the fake player before awaiting.
    const start = async () => {
      const r = svc.playSequence(items);
      await players[0]?.flush();
      await r;
    };

    await start();
    const tap = svc.playClip('ar.letter.ta', 'x');
    await players[0].flush();
    await tap;
    expect(svc.getState().sequence.active).toBe(false);

    await start();
    players[0].emit({ didJustFinish: true });
    svc.stopClip();
    jest.advanceTimersByTime(SEQUENCE_GAP_MS);
    expect(svc.getState().clip.status).toBe('idle');
    expect(svc.getState().sequence.active).toBe(false);

    svc.loadExplanation('exp.p009');
    await start();
    await svc.playExplanation();
    expect(svc.getState().sequence.active).toBe(false);
  });

  it('pauseAll (background) ends play all', async () => {
    const { svc } = setup();
    await svc.playSequence([{ audioId: 'ar.letter.ba', elementId: 'a' }]);
    svc.pauseAll();
    expect(svc.getState().sequence.active).toBe(false);
    expect(svc.getState().clip.status).toBe('idle');
  });
});

describe('clip player controls', () => {
  afterEach(() => jest.useRealTimers());

  const PAGE = [
    { audioId: 'ar.letter.ba', elementId: 'a' },
    { audioId: 'ar.letter.jim', elementId: 'b' }, // no recording
    { audioId: 'ar.letter.ta', elementId: 'c' },
  ];

  it('pauses and resumes from the same place, without a seek', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    p.emit({ currentTime: 1, duration: 4 });
    expect(svc.getState().clipProgress).toEqual({ position: 1, duration: 4 });
    p.calls = [];
    await svc.toggleClip();
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ba', elementId: 'a', status: 'paused' });
    await svc.toggleClip();
    expect(svc.getState().clip.status).toBe('playing');
    expect(p.calls).toEqual(['pause', 'play']);
  });

  it('progress ticks leave the clip object alone, so items do not redraw', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    const before = svc.getState().clip;
    players[0].emit({ currentTime: 1, duration: 4 });
    expect(svc.getState().clip).toBe(before);
  });

  it('play after the end plays the clip again; the position goes back to 0', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    p.emit({ currentTime: 4, duration: 4, didJustFinish: true });
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ba', status: 'idle' });
    expect(svc.getState().clipProgress).toEqual({ position: 0, duration: 4 });
    p.calls = [];
    const again = svc.toggleClip();
    await p.flush();
    await again;
    expect(p.calls).toEqual(['pause', 'seek:0', 'play']);
  });

  it('a pause during a slow restart wins over the restart', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    const tap = svc.playClip('ar.letter.ba', 'a');
    p.calls = [];
    svc.pauseClip();
    await p.flush();
    await tap;
    expect(p.calls).toEqual(['pause']);
    expect(svc.getState().clip.status).toBe('paused');
  });

  it('tapping while paused plays the tapped item from the start', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    players[0].emit({ currentTime: 1, duration: 4 });
    svc.pauseClip();
    await svc.playClip('ar.letter.ta', 'c');
    expect(svc.getState().clip).toMatchObject({ id: 'ar.letter.ta', elementId: 'c', status: 'playing' });
    expect(svc.getState().clipProgress).toEqual({ position: 0, duration: 0 });
  });

  it('pausing in the repeat gap holds the next repetition until resume', async () => {
    jest.useFakeTimers();
    const { svc, players } = setup();
    svc.setClipRepeat(2);
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    p.emit({ didJustFinish: true });
    p.calls = [];
    svc.pauseClip();
    jest.advanceTimersByTime(REPEAT_GAP_MS * 3);
    expect(p.calls).toEqual([]);
    svc.toggleClip();
    await p.flush();
    expect(p.calls).toEqual(['seek:0', 'play']);
    p.emit({ didJustFinish: true });
    expect(svc.getState().clip.status).toBe('idle');
  });

  it('a doubled end event counts as one repetition', async () => {
    jest.useFakeTimers();
    const { svc, players } = setup();
    svc.setClipRepeat(3);
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    p.calls = [];
    for (let i = 0; i < 2; i++) {
      p.emit({ didJustFinish: true });
      p.emit({ didJustFinish: true });
      jest.advanceTimersByTime(REPEAT_GAP_MS);
      await p.flush();
    }
    expect(p.calls).toEqual(['seek:0', 'play', 'seek:0', 'play']);
  });

  it('pausing in the gap of "play all" holds the next item until resume', async () => {
    jest.useFakeTimers();
    const { svc, players } = setup();
    await svc.playSequence(PAGE);
    players[0].emit({ didJustFinish: true });
    await svc.toggleClip();
    expect(svc.getState().clip).toMatchObject({ elementId: 'a', status: 'paused' });
    jest.advanceTimersByTime(SEQUENCE_GAP_MS * 3);
    expect(svc.getState().clip.elementId).toBe('a');
    await svc.toggleClip();
    expect(svc.getState().clip).toMatchObject({ elementId: 'c', status: 'playing' });
    expect(svc.getState().sequence).toEqual({ active: true, index: 1, total: 2 });
  });

  it('seek keeps playing, stays paused when paused, and is clamped to the clip', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    await svc.seekClip(1); // length not known yet: ignored
    p.emit({ currentTime: 0, duration: 4 });
    p.calls = [];
    let seek = svc.seekClip(2);
    expect(svc.getState().clipProgress.position).toBe(2);
    await p.flush();
    await seek;
    expect(p.calls).toEqual(['seek:2', 'play']);

    svc.pauseClip();
    p.calls = [];
    seek = svc.seekClip(99);
    await p.flush();
    await seek;
    expect(p.calls).toEqual(['seek:3.9']); // just before the end, so it still finishes normally
    expect(svc.getState().clip.status).toBe('paused');
  });

  it('seeking after the end waits, paused, at the chosen place', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    p.emit({ currentTime: 4, duration: 4, didJustFinish: true });
    p.calls = [];
    const seek = svc.seekClip(2);
    await p.flush();
    await seek;
    expect(p.calls).toEqual(['seek:2']);
    expect(svc.getState().clip.status).toBe('paused');
  });

  it('skips to the nearest recorded item and stops at the ends of the page', async () => {
    const { svc, players } = setup();
    await svc.playClip('ar.letter.ba', 'a');
    expect(svc.clipNeighbour(-1, PAGE)).toBeNull();
    await expect(svc.skipClip(1, PAGE)).resolves.toBe('playing');
    expect(svc.getState().clip).toMatchObject({ elementId: 'c', status: 'playing' });
    expect(svc.clipNeighbour(1, PAGE)).toBeNull();
    players[0].calls = [];
    await expect(svc.skipClip(1, PAGE)).resolves.toBe('none');
    expect(players[0].calls).toEqual([]);
  });

  it('quick repeated skips: only the last one plays', async () => {
    const { svc, players } = setup();
    // The same sound printed three times, so each skip has to wait for a seek.
    const same = ['a', 'b', 'c'].map((elementId) => ({ audioId: 'ar.letter.ba', elementId }));
    await svc.playClip('ar.letter.ba', 'a');
    const p = players[0];
    p.calls = [];
    const skips = [svc.skipClip(1, same), svc.skipClip(1, same)];
    await p.flush();
    await Promise.all(skips);
    expect(svc.getState().clip.elementId).toBe('c');
    expect(p.calls.filter((c) => c === 'play')).toHaveLength(1);
  });

  it('a skip during "play all" continues the sequence from there', async () => {
    jest.useFakeTimers();
    const { svc, players } = setup();
    await svc.playSequence(PAGE);
    await svc.skipClip(1, PAGE);
    expect(svc.getState().sequence).toEqual({ active: true, index: 1, total: 2 });
    await svc.skipClip(-1, PAGE);
    expect(svc.getState().sequence.index).toBe(0);
    players[0].emit({ didJustFinish: true });
    jest.advanceTimersByTime(SEQUENCE_GAP_MS);
    expect(svc.getState().clip).toMatchObject({ elementId: 'c', status: 'playing' });
  });

  it('stop and background forget the clip, even when it is paused or finished', async () => {
    const { svc, players } = setup();
    const gone = { id: null, elementId: null, status: 'idle' };
    await svc.playClip('ar.letter.ba', 'a');
    svc.pauseClip();
    svc.pauseAll();
    expect(svc.getState().clip).toMatchObject(gone);
    await svc.playClip('ar.letter.ta', 'c');
    players[0].emit({ didJustFinish: true });
    svc.stopClip();
    expect(svc.getState().clip).toMatchObject(gone);
    players[0].calls = [];
    await svc.toggleClip();
    expect(players[0].calls).toEqual([]);
  });
});
