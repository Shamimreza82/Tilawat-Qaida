/** Bundled binary assets (scans, recordings). App-only: uses Metro require() via generated files. */
import { AUDIO } from '../../../content/generated/audio-registry';
import { SCANS } from '../../../content/generated/scans';
import type { AudioId } from '@/types/content';

export const scanFor = (printed: number): number | undefined => SCANS[printed];

/** The bundled recording for an audio ID, or undefined if it is still pending. Never a substitute. */
export const audioSourceFor = (id: AudioId): number | undefined => AUDIO[id];

export const hasAudio = (id: AudioId) => id in AUDIO;

/** The printed book's covers, compressed from assets/images/cover-photo/. */
export type CoverSide = 'front' | 'back';
export const COVERS: Record<CoverSide, { source: number; label: string }> = {
  front: { source: require('@/assets/images/cover-front.webp'), label: 'সামনের প্রচ্ছদ' },
  back: { source: require('@/assets/images/cover-back.webp'), label: 'পেছনের প্রচ্ছদ' },
};
/** width / height of the cover images (2480 × 3505 originals). */
export const COVER_ASPECT = 2480 / 3505;
