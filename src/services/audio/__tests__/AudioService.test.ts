/// <reference types="jest" />
import { AudioService, type PlayerDriver } from '../AudioService';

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
    svc.dispose();
    expect(players.every((p) => p.removed)).toBe(true);
  });
});
