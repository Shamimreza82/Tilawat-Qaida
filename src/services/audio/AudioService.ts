/**
 * The single owner of audio playback. Three channels:
 *   clip         — Arabic pronunciation of a tapped item (short, restartable)
 *   explanation  — the Bengali explanation of the current page (long, seekable)
 *   lecture      — a supplementary full-lesson lecture recording (long, seekable)
 *
 * Rules (docs/APP_ARCHITECTURE.md §6):
 *   - Tapping an item always restarts its clip from the start, as many times as the learner taps.
 *   - Tapping a different item stops the previous clip.
 *   - A tap pauses the explanation and the lecture; neither resumes by itself.
 *   - Starting the explanation stops any clip and pauses the lecture.
 *   - Starting the lecture stops any clip and pauses the explanation.
 *   - A missing recording is "pending": nothing plays and nothing is substituted.
 *   - Rapid taps: every request takes a token; a stale request never starts playback.
 *   - Going to the background pauses everything.
 *
 * Listening aids on the clip channel (all foreground-only, all honest — nothing is synthesized):
 *   - Speed: `setClipRate` (e.g. 0.75×) applies to every clip that starts.
 *   - Repeat: `setClipRepeat(n)` plays each clip n times, with a short gap between repetitions.
 *   - Sequence ("play all"): `playSequence` plays a page's recorded items in reading order, one
 *     after another. Items without a recording are skipped, never substituted. Any tap, page change,
 *     explanation/lecture start or `stopClip` ends the sequence.
 */
import type { AudioId } from '@/types/content';

/** Minimal surface of expo-audio's AudioPlayer that the service needs (mockable in tests). */
export interface PlayerDriver {
  replace(source: number): void;
  play(): void;
  pause(): void;
  seekTo(seconds: number): Promise<void>;
  setPlaybackRate(rate: number, pitchCorrectionQuality?: 'low' | 'medium' | 'high'): void;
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
export type LectureStatus = ExplanationStatus;

export interface AudioState {
  /**
   * `tap` increases on every tap, so the UI can react to repeated taps on the same item.
   * `elementId` is the exact item that asked for the clip (the same sound can be printed twice on a
   * page); null when the caller did not say.
   */
  clip: { id: AudioId | null; elementId: string | null; status: ClipStatus; tap: number };
  /** "Play all" progress over a page's recorded items. */
  sequence: { active: boolean; index: number; total: number };
  explanation: { id: AudioId | null; status: ExplanationStatus; position: number; duration: number };
  lecture: { id: AudioId | null; status: LectureStatus; position: number; duration: number };
}

export type PlayResult = 'playing' | 'pending';

export interface AudioServiceDeps {
  createPlayer: () => PlayerDriver;
  resolve: (id: AudioId) => number | undefined;
}

/** One item of a "play all" sequence. */
export interface SequenceItem {
  audioId: AudioId;
  elementId: string;
}

/** Pause between repetitions of one clip, and between items of a sequence (ms). */
export const REPEAT_GAP_MS = 450;
export const SEQUENCE_GAP_MS = 900;

const INITIAL: AudioState = {
  clip: { id: null, elementId: null, status: 'idle', tap: 0 },
  sequence: { active: false, index: 0, total: 0 },
  explanation: { id: null, status: 'none', position: 0, duration: 0 },
  lecture: { id: null, status: 'none', position: 0, duration: 0 },
};

export class AudioService {
  private state: AudioState = INITIAL;
  private listeners = new Set<() => void>();
  private clipPlayer: PlayerDriver | null = null;
  private expPlayer: PlayerDriver | null = null;
  private lecturePlayer: PlayerDriver | null = null;
  private clipLoaded: AudioId | null = null;
  private clipToken = 0;
  private expToken = 0;
  private lectureToken = 0;
  private subs: { remove(): void }[] = [];
  private clipRate = 1;
  private clipRepeat = 1;
  private repeatLeft = 0;
  private seq: SequenceItem[] | null = null;
  private gapTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private deps: AudioServiceDeps) {}

  // ---- store -------------------------------------------------------------
  getState = (): AudioState => this.state;

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(patch: {
    clip?: Partial<AudioState['clip']>;
    sequence?: Partial<AudioState['sequence']>;
    explanation?: Partial<AudioState['explanation']>;
    lecture?: Partial<AudioState['lecture']>;
  }) {
    this.state = {
      clip: patch.clip ? { ...this.state.clip, ...patch.clip } : this.state.clip,
      sequence: patch.sequence ? { ...this.state.sequence, ...patch.sequence } : this.state.sequence,
      explanation: patch.explanation ? { ...this.state.explanation, ...patch.explanation } : this.state.explanation,
      lecture: patch.lecture ? { ...this.state.lecture, ...patch.lecture } : this.state.lecture,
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
          if (s.didJustFinish && this.state.clip.status === 'playing') this.onClipFinished();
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

  private lecture(): PlayerDriver {
    if (!this.lecturePlayer) {
      const p = this.deps.createPlayer();
      this.subs.push(
        p.addListener('playbackStatusUpdate', (s) => {
          const l = this.state.lecture;
          if (l.status === 'none' || l.status === 'pending') return;
          if (s.didJustFinish) {
            this.set({ lecture: { status: 'ended', position: s.duration || l.duration, duration: s.duration || l.duration } });
          } else if (s.isLoaded) {
            this.set({ lecture: { position: s.currentTime, duration: s.duration || l.duration } });
          }
        }),
      );
      this.lecturePlayer = p;
    }
    return this.lecturePlayer;
  }

  // ---- clip channel ------------------------------------------------------
  /** Play (or restart) the clip for a tapped item. A tap always ends a running "play all". */
  async playClip(id: AudioId, elementId: string | null = null): Promise<PlayResult> {
    this.endSequence();
    return this.startClip(id, elementId);
  }

  private async startClip(id: AudioId, elementId: string | null): Promise<PlayResult> {
    const token = ++this.clipToken;
    this.clearGap();
    if (this.state.explanation.status === 'playing') this.pauseExplanation();
    if (this.state.lecture.status === 'playing') this.pauseLecture();

    const source = this.deps.resolve(id);
    const player = this.clipPlayer;
    if (source === undefined) {
      player?.pause();
      this.repeatLeft = 0;
      this.set({ clip: { id, elementId, status: 'pending', tap: this.state.clip.tap + 1 } });
      return 'pending';
    }

    const p = this.clip();
    p.pause();
    this.repeatLeft = this.clipRepeat - 1;
    this.set({ clip: { id, elementId, status: 'playing', tap: this.state.clip.tap + 1 } });
    if (this.clipLoaded !== id) {
      // A new source starts from 0; no seek needed (and seeking before load is unreliable).
      p.replace(source);
      this.clipLoaded = id;
      p.setPlaybackRate(this.clipRate, 'high');
      p.play();
      return 'playing';
    }
    // Same item tapped again: restart it.
    await p.seekTo(0);
    if (token !== this.clipToken) return 'playing'; // a newer tap took over
    p.setPlaybackRate(this.clipRate, 'high');
    p.play();
    return 'playing';
  }

  /** The clip reached its end: repeat it, move the sequence on, or go idle. */
  private onClipFinished() {
    const token = this.clipToken;
    if (this.repeatLeft > 0) {
      this.repeatLeft--;
      this.gapTimer = setTimeout(async () => {
        this.gapTimer = null;
        if (token !== this.clipToken || !this.clipPlayer) return;
        await this.clipPlayer.seekTo(0);
        if (token !== this.clipToken) return;
        this.clipPlayer.setPlaybackRate(this.clipRate, 'high');
        this.clipPlayer.play();
      }, REPEAT_GAP_MS);
      return;
    }
    this.set({ clip: { status: 'idle' } });
    if (!this.seq) return;
    const next = this.state.sequence.index + 1;
    if (next >= this.seq.length) {
      this.endSequence();
      return;
    }
    this.gapTimer = setTimeout(() => {
      this.gapTimer = null;
      if (token !== this.clipToken || !this.seq) return;
      const item = this.seq[next];
      this.set({ sequence: { index: next } });
      this.startClip(item.audioId, item.elementId);
    }, SEQUENCE_GAP_MS);
  }

  /**
   * "Play all": plays the recorded items in order. Items without a recording are skipped (they stay
   * pending in the UI); returns 'pending' when none of them is recorded.
   */
  async playSequence(items: SequenceItem[]): Promise<PlayResult> {
    const playable = items.filter((it) => this.isAvailable(it.audioId));
    this.stopClip();
    if (playable.length === 0) return 'pending';
    this.seq = playable;
    this.set({ sequence: { active: true, index: 0, total: playable.length } });
    return this.startClip(playable[0].audioId, playable[0].elementId);
  }

  private endSequence() {
    if (!this.seq && !this.state.sequence.active) return;
    this.seq = null;
    this.set({ sequence: { active: false, index: 0, total: 0 } });
  }

  private clearGap() {
    if (this.gapTimer) clearTimeout(this.gapTimer);
    this.gapTimer = null;
  }

  stopClip() {
    this.clipToken++;
    this.clearGap();
    this.repeatLeft = 0;
    this.endSequence();
    this.clipPlayer?.pause();
    if (this.state.clip.status !== 'idle') this.set({ clip: { status: 'idle' } });
  }

  /** Playback speed for clips (1 = as recorded). Takes effect immediately and for later clips. */
  setClipRate(rate: number) {
    this.clipRate = rate;
    this.clipPlayer?.setPlaybackRate(rate, 'high');
  }

  /** How many times each clip plays (1 = once). Takes effect from the next clip. */
  setClipRepeat(times: number) {
    this.clipRepeat = Math.max(1, Math.floor(times));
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
    this.pauseLecture();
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

  // ---- lecture channel ---------------------------------------------------
  /** Point the lecture channel at a lesson's supplementary recording (does not autoplay). */
  loadLecture(id: AudioId) {
    if (this.state.lecture.id === id) return;
    this.lectureToken++;
    this.lecturePlayer?.pause();
    const source = this.deps.resolve(id);
    if (source === undefined) {
      this.set({ lecture: { id, status: 'pending', position: 0, duration: 0 } });
      return;
    }
    this.lecture().replace(source);
    this.set({ lecture: { id, status: 'ready', position: 0, duration: 0 } });
  }

  async playLecture(): Promise<PlayResult> {
    const l = this.state.lecture;
    if (!l.id || l.status === 'pending' || l.status === 'none') return 'pending';
    const token = ++this.lectureToken;
    this.stopClip();
    this.pauseExplanation();
    const p = this.lecture();
    if (l.status === 'ended') await p.seekTo(0);
    if (token !== this.lectureToken) return 'playing';
    p.play();
    this.set({ lecture: { status: 'playing', position: l.status === 'ended' ? 0 : l.position } });
    return 'playing';
  }

  pauseLecture() {
    if (this.state.lecture.status !== 'playing') return;
    this.lectureToken++;
    this.lecturePlayer?.pause();
    this.set({ lecture: { status: 'paused', position: this.lecturePlayer?.currentTime ?? this.state.lecture.position } });
  }

  async toggleLecture(): Promise<PlayResult | 'paused'> {
    if (this.state.lecture.status === 'playing') {
      this.pauseLecture();
      return 'paused';
    }
    return this.playLecture();
  }

  async replayLecture(): Promise<PlayResult> {
    const l = this.state.lecture;
    if (!l.id || l.status === 'pending' || l.status === 'none') return 'pending';
    await this.lecture().seekTo(0);
    this.set({ lecture: { position: 0, status: l.status === 'playing' ? 'playing' : 'ready' } });
    return this.playLecture();
  }

  async seekLecture(seconds: number) {
    const l = this.state.lecture;
    if (!l.id || l.status === 'pending' || l.status === 'none') return;
    const to = Math.max(0, l.duration ? Math.min(seconds, l.duration) : seconds);
    await this.lecture().seekTo(to);
    this.set({ lecture: { position: to, status: l.status === 'ended' ? 'paused' : l.status } });
  }

  // ---- lifecycle ---------------------------------------------------------
  /** App went to the background (or a call came in): pause everything, resume nothing. */
  pauseAll() {
    this.stopClip();
    this.pauseExplanation();
    this.pauseLecture();
  }

  dispose() {
    this.clearGap();
    this.seq = null;
    this.subs.forEach((s) => s.remove());
    this.subs = [];
    this.clipPlayer?.remove();
    this.expPlayer?.remove();
    this.lecturePlayer?.remove();
    this.clipPlayer = this.expPlayer = this.lecturePlayer = null;
    this.clipLoaded = null;
    this.state = INITIAL;
  }
}
