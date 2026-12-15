/** Bundled binary assets (scans, recordings). App-only: uses Metro require() via generated files. */
import { AUDIO } from '../../../content/generated/audio-registry';
import { SCANS } from '../../../content/generated/scans';
import type { AudioId } from '@/types/content';

export const scanFor = (printed: number): number | undefined => SCANS[printed];

/** The bundled recording for an audio ID, or undefined if it is still pending. Never a substitute. */
export const audioSourceFor = (id: AudioId): number | undefined => AUDIO[id];

export const hasAudio = (id: AudioId) => id in AUDIO;
