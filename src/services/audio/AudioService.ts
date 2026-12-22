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
 *
 * Clip player (the bar that opens in the reader while an item plays):
 *   - `toggleClip` pauses and resumes; after the end it plays the clip again. Pausing in the gap
 *     before a repetition or the next sequence item holds that step until the learner resumes.
 *   - `seekClip` moves within the clip. It keeps playing if it was playing, otherwise it waits there.
 *   - `skipClip` goes to the nearest recorded item of the page; a running sequence goes on from it.
 *   - `stopClip` forgets the clip (`id: null`), which closes the bar. A clip that merely ended is kept.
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

export type ClipStatus = 'idle' | 'playing' | 'paused' | 'pending';
export type ExplanationStatus = 'none' | 'pending' | 'ready' | 'playing' | 'paused' | 'ended';
export type LectureStatus = ExplanationStatus;

export interface AudioState {
  /**
   * `tap` increases on every tap, so the UI can react to repeated taps on the same item.
   * `elementId` is the exact item that asked for the clip (the same sound can be printed twice on a
   * page); null when the caller did not say.
   */
  clip: { id: AudioId | null; elementId: string | null; status: ClipStatus; tap: number };
  /** Kept apart from `clip` because it changes many times a second and only the clip player needs it. */
  clipProgress: { position: number; duration: number };
  /** "Play all" progress over a page's recorded items. */
  sequence: { active: boolean; index: number; total: number };
  explanation: { id: AudioId | null; status: ExplanationStatus; position: number; duration: number };
  lecture: { id: AudioId | null; status: LectureStatus; position: number; duration: number };
}

export type PlayResult = 'playing' | 'pending';

export interface AudioServiceDeps {
  createPlayer: (channel: 'clip' | 'explanation' | 'lecture') => PlayerDriver;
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

/** A seek stops this far (s) before the end, so the clip still finishes the normal way. */
const SEEK_END_MARGIN = 0.1;

const INITIAL: AudioState = {
  clip: { id: null, elementId: null, status: 'idle', tap: 0 },
  clipProgress: { position: 0, duration: 0 },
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
  /** What happens after the current gap. Outlives `gapTimer` while the learner has paused in the gap. */
  private gapAction: (() => void) | null = null;

  constructor(private deps: AudioServiceDeps) {}

  // ---- store -------------------------------------------------------------
  getState = (): AudioState => this.state;

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(patch: {
    clip?: Partial<AudioState['clip']>;
    clipProgress?: Partial<AudioState['clipProgress']>;
    sequence?: Partial<AudioState['sequence']>;
    explanation?: Partial<AudioState['explanation']>;
    lecture?: Partial<AudioState['lecture']>;
  }) {
    this.state = {
      clip: patch.clip ? { ...this.state.clip, ...patch.clip } : this.state.clip,
      clipProgress: patch.clipProgress ? { ...this.state.clipProgress, ...patch.clipProgress } : this.state.clipProgress,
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
      const p = this.deps.createPlayer('clip');
      this.subs.push(
        p.addListener('playbackStatusUpdate', (s) => {
          // In a gap the clip has already ended; some platforms report the same end more than once.
          if (this.state.clip.status !== 'playing' || this.gapAction) return;
          const duration = s.duration || this.state.clipProgress.duration;
          if (s.didJustFinish) {
            this.set({ clipProgress: { position: duration, duration } });
            this.onClipFinished();
          } else if (s.isLoaded) {
            this.set({ clipProgress: { position: s.currentTime, duration } });
          }
        }),
      );
      this.clipPlayer = p;
    }
    return this.clipPlayer;
  }

  private exp(): PlayerDriver {
    if (!this.expPlayer) {
      const p = this.deps.createPlayer('explanation');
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
      const p = this.deps.createPlayer('lecture');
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
    this.set({
      clip: { id, elementId, status: 'playing', tap: this.state.clip.tap + 1 },
      clipProgress: { position: 0, duration: this.clipLoaded === id ? this.state.clipProgress.duration : 0 },
    });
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
    if (this.repeatLeft > 0) {
      this.repeatLeft--;
      this.afterGap(REPEAT_GAP_MS, () => this.restartLoadedClip());
      return;
    }
    const next = this.state.sequence.index + 1;
    if (this.seq && next < this.seq.length) {
      this.set({ clip: { status: 'idle' } });
      this.afterGap(SEQUENCE_GAP_MS, () => this.startSequenceItem(next));
      return;
    }
    this.set({ clip: { status: 'idle' }, clipProgress: { position: 0 } });
    this.endSequence();
  }

  private async restartLoadedClip() {
    const token = ++this.clipToken;
    this.set({ clipProgress: { position: 0 } });
    await this.clipPlayer?.seekTo(0);
    if (token === this.clipToken) this.startPlayer();
  }

  private startPlayer() {
    this.clipPlayer?.setPlaybackRate(this.clipRate, 'high');
    this.clipPlayer?.play();
  }

  private async startSequenceItem(index: number): Promise<PlayResult> {
    const item = this.seq![index];
    this.set({ sequence: { index } });
    return this.startClip(item.audioId, item.elementId);
  }

  // ---- clip player controls ----------------------------------------------
  /** Pause the clip where it is, or hold the step that follows the current gap. */
  pauseClip() {
    if (this.state.clip.status !== 'playing' && !this.gapAction) return;
    this.clipToken++;
    if (this.gapTimer) clearTimeout(this.gapTimer);
    this.gapTimer = null;
    if (!this.gapAction) this.clipPlayer?.pause();
    this.set({ clip: { status: 'paused' } });
  }

  /** The play/pause button: pause, resume, or play a finished clip again. */
  async toggleClip(): Promise<PlayResult | 'paused' | 'none'> {
    const { id, elementId, status } = this.state.clip;
    if (!id || status === 'pending') return 'none';
    if (status === 'paused') {
      this.set({ clip: { status: 'playing' } });
      if (this.gapAction) this.runGapAction();
      else this.startPlayer();
      return 'playing';
    }
    if (status === 'playing' || this.gapAction) {
      this.pauseClip();
      return 'paused';
    }
    return this.startClip(id, elementId);
  }

  /** Move within the current clip. Ignored until its length is known. */
  async seekClip(seconds: number) {
    const { id, status } = this.state.clip;
    const { duration } = this.state.clipProgress;
    if (!id || id !== this.clipLoaded || status === 'pending' || !duration) return;
    const to = Math.max(0, Math.min(seconds, duration - SEEK_END_MARGIN));
    const keepPlaying = status === 'playing' || (status === 'idle' && this.gapAction !== null);
    const token = ++this.clipToken;
    this.clearGap();
    this.set({ clip: { status: keepPlaying ? 'playing' : 'paused' }, clipProgress: { position: to } });
    await this.clipPlayer?.seekTo(to);
    if (keepPlaying && token === this.clipToken) this.startPlayer();
  }

  /** The nearest recorded item before (-1) or after (1) the current one, or null at the end. */
  clipNeighbour(delta: 1 | -1, items: SequenceItem[]): SequenceItem | null {
    const { elementId } = this.state.clip;
    const from = items.findIndex((it) => it.elementId === elementId);
    if (from < 0) return null;
    for (let i = from + delta; i >= 0 && i < items.length; i += delta) {
      if (this.isAvailable(items[i].audioId)) return items[i];
    }
    return null;
  }

  /** Previous / next button. `items` are the page's items in reading order. */
  async skipClip(delta: 1 | -1, items: SequenceItem[]): Promise<PlayResult | 'none'> {
    if (this.seq) {
      const index = this.state.sequence.index + delta;
      return index >= 0 && index < this.seq.length ? this.startSequenceItem(index) : 'none';
    }
    const item = this.clipNeighbour(delta, items);
    return item ? this.startClip(item.audioId, item.elementId) : 'none';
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

  private afterGap(ms: number, action: () => void) {
    this.clearGap();
    this.gapAction = action;
    this.gapTimer = setTimeout(() => this.runGapAction(), ms);
  }

  private runGapAction() {
    const action = this.gapAction;
    this.clearGap();
    action?.();
  }

  private clearGap() {
    if (this.gapTimer) clearTimeout(this.gapTimer);
    this.gapTimer = null;
    this.gapAction = null;
  }

  stopClip() {
    this.clipToken++;
    this.clearGap();
    this.repeatLeft = 0;
    this.endSequence();
    this.clipPlayer?.pause();
    if (this.state.clip.id !== null) {
      this.set({ clip: { id: null, elementId: null, status: 'idle' }, clipProgress: { position: 0, duration: 0 } });
    }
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
