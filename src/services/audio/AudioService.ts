/**
 * The single owner of audio playback. Two channels:
 *   clip         — Arabic pronunciation of a tapped item (short, restartable)
 *   explanation  — the Bengali explanation of the current page (long, seekable)
 *
 * Rules (docs/APP_ARCHITECTURE.md §5):
 *   - Tapping an item always restarts its clip from the start, as many times as the learner taps.
 *   - Tapping a different item stops the previous clip.
 *   - A tap pauses the explanation; the explanation does NOT resume by itself.
 *   - Starting the explanation stops any clip.
 *   - A missing recording is "pending": nothing plays and nothing is substituted.
 *   - Rapid taps: every request takes a token; a stale request never starts playback.
 *   - Going to the background pauses everything.
 */
import type { AudioId } from '@/types/content';

/** Minimal surface of expo-audio's AudioPlayer that the service needs (mockable in tests). */
export interface PlayerDriver {
  replace(source: number): void;
  play(): void;
  pause(): void;
  seekTo(seconds: number): Promise<void>;
  remove(): void;
  readonly currentTime: number;
  readonly duration: number;
  readonly playing: boolean;
  addListener(
    event: 'playbackStatusUpdate',
    cb: (s: { currentTime: number; duration: number; playing: boolean; didJustFinish: boolean; isLoaded: boolean }) => void,
  ): { remove(): void };
}

export type ClipStatus = 'idle' | 'playing' | 'pending';
export type ExplanationStatus = 'none' | 'pending' | 'ready' | 'playing' | 'paused' | 'ended';

export interface AudioState {
  /** `tap` increases on every tap, so the UI can react to repeated taps on the same item. */
  clip: { id: AudioId | null; status: ClipStatus; tap: number };
  explanation: { id: AudioId | null; status: ExplanationStatus; position: number; duration: number };
}

export type PlayResult = 'playing' | 'pending';

export interface AudioServiceDeps {
  createPlayer: () => PlayerDriver;
  resolve: (id: AudioId) => number | undefined;
}

const INITIAL: AudioState = {
  clip: { id: null, status: 'idle', tap: 0 },
  explanation: { id: null, status: 'none', position: 0, duration: 0 },
};

export class AudioService {
  private state: AudioState = INITIAL;
  private listeners = new Set<() => void>();
  private clipPlayer: PlayerDriver | null = null;
  private expPlayer: PlayerDriver | null = null;
  private clipLoaded: AudioId | null = null;
  private clipToken = 0;
  private expToken = 0;
  private subs: { remove(): void }[] = [];

  constructor(private deps: AudioServiceDeps) {}

  // ---- store -------------------------------------------------------------
  getState = (): AudioState => this.state;

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(patch: { clip?: Partial<AudioState['clip']>; explanation?: Partial<AudioState['explanation']> }) {
    this.state = {
      clip: patch.clip ? { ...this.state.clip, ...patch.clip } : this.state.clip,
      explanation: patch.explanation ? { ...this.state.explanation, ...patch.explanation } : this.state.explanation,
    };
    this.listeners.forEach((l) => l());
  }

  isAvailable = (id: AudioId) => this.deps.resolve(id) !== undefined;

  // ---- players -----------------------------------------------------------
  private clip(): PlayerDriver {
    if (!this.clipPlayer) {
      const p = this.deps.createPlayer();
      this.subs.push(
        p.addListener('playbackStatusUpdate', (s) => {
          if (s.didJustFinish && this.state.clip.status === 'playing') this.set({ clip: { status: 'idle' } });
        }),
      );
      this.clipPlayer = p;
    }
    return this.clipPlayer;
  }

  private exp(): PlayerDriver {
    if (!this.expPlayer) {
      const p = this.deps.createPlayer();
      this.subs.push(
        p.addListener('playbackStatusUpdate', (s) => {
          const e = this.state.explanation;
          if (e.status === 'none' || e.status === 'pending') return;
          if (s.didJustFinish) {
            this.set({ explanation: { status: 'ended', position: s.duration || e.duration, duration: s.duration || e.duration } });
          } else if (s.isLoaded) {
            this.set({ explanation: { position: s.currentTime, duration: s.duration || e.duration } });
          }
        }),
      );
      this.expPlayer = p;
    }
    return this.expPlayer;
  }

  // ---- clip channel ------------------------------------------------------
  /** Play (or restart) the clip for a tapped item. */
  async playClip(id: AudioId): Promise<PlayResult> {
    const token = ++this.clipToken;
    if (this.state.explanation.status === 'playing') this.pauseExplanation();

    const source = this.deps.resolve(id);
    const player = this.clipPlayer;
    if (source === undefined) {
      player?.pause();
      this.set({ clip: { id, status: 'pending', tap: this.state.clip.tap + 1 } });
      return 'pending';
    }

    const p = this.clip();
    p.pause();
    this.set({ clip: { id, status: 'playing', tap: this.state.clip.tap + 1 } });
    if (this.clipLoaded !== id) {
      // A new source starts from 0; no seek needed (and seeking before load is unreliable).
      p.replace(source);
      this.clipLoaded = id;
      p.play();
      return 'playing';
    }
    // Same item tapped again: restart it.
    await p.seekTo(0);
    if (token !== this.clipToken) return 'playing'; // a newer tap took over
    p.play();
    return 'playing';
  }

  stopClip() {
    this.clipToken++;
    this.clipPlayer?.pause();
    if (this.state.clip.status !== 'idle') this.set({ clip: { status: 'idle' } });
  }

  // ---- explanation channel -----------------------------------------------
  /** Point the explanation channel at a page's clip (does not autoplay). */
  loadExplanation(id: AudioId) {
    if (this.state.explanation.id === id) return;
    this.expToken++;
    this.expPlayer?.pause();
    const source = this.deps.resolve(id);
    if (source === undefined) {
      this.set({ explanation: { id, status: 'pending', position: 0, duration: 0 } });
      return;
    }
    this.exp().replace(source);
    this.set({ explanation: { id, status: 'ready', position: 0, duration: 0 } });
  }

  async playExplanation(): Promise<PlayResult> {
    const e = this.state.explanation;
    if (!e.id || e.status === 'pending' || e.status === 'none') return 'pending';
    const token = ++this.expToken;
    this.stopClip();
    const p = this.exp();
    if (e.status === 'ended') await p.seekTo(0);
    if (token !== this.expToken) return 'playing';
    p.play();
    this.set({ explanation: { status: 'playing', position: e.status === 'ended' ? 0 : e.position } });
    return 'playing';
  }

  pauseExplanation() {
    if (this.state.explanation.status !== 'playing') return;
    this.expToken++;
    this.expPlayer?.pause();
    this.set({ explanation: { status: 'paused', position: this.expPlayer?.currentTime ?? this.state.explanation.position } });
  }

  async toggleExplanation(): Promise<PlayResult | 'paused'> {
    if (this.state.explanation.status === 'playing') {
      this.pauseExplanation();
      return 'paused';
    }
    return this.playExplanation();
  }

  async replayExplanation(): Promise<PlayResult> {
    const e = this.state.explanation;
    if (!e.id || e.status === 'pending' || e.status === 'none') return 'pending';
    await this.exp().seekTo(0);
    this.set({ explanation: { position: 0, status: e.status === 'playing' ? 'playing' : 'ready' } });
    return this.playExplanation();
  }

  async seekExplanation(seconds: number) {
    const e = this.state.explanation;
    if (!e.id || e.status === 'pending' || e.status === 'none') return;
    const to = Math.max(0, e.duration ? Math.min(seconds, e.duration) : seconds);
    await this.exp().seekTo(to);
    this.set({ explanation: { position: to, status: e.status === 'ended' ? 'paused' : e.status } });
  }

  // ---- lifecycle ---------------------------------------------------------
  /** App went to the background (or a call came in): pause everything, resume nothing. */
  pauseAll() {
    this.stopClip();
    this.pauseExplanation();
  }

  dispose() {
    this.subs.forEach((s) => s.remove());
    this.subs = [];
    this.clipPlayer?.remove();
    this.expPlayer?.remove();
    this.clipPlayer = this.expPlayer = null;
    this.clipLoaded = null;
    this.state = INITIAL;
  }
}
