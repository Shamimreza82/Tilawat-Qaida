/** Bundled binary assets (scans, recordings). App-only: uses Metro require() via generated files. */
import { AUDIO } from '../../../content/generated/audio-registry';
import { SCANS } from '../../../content/generated/scans';
import type { Language } from '@/i18n/languages';
import type { AudioId, PageId } from '@/types/content';

export const scanFor = (id: PageId): number | undefined => SCANS[id];

/** The bundled recording for an audio ID, or undefined if it is still pending. Never a substitute. */
export const audioSourceFor = (id: AudioId): number | undefined => AUDIO[id];

export const hasAudio = (id: AudioId) => id in AUDIO;

/**
 * The book's covers in each app language. Bengali is the print, compressed from assets/images/cover-photo/;
 * English is the same artwork with translated text (scripts/build_english_covers.py).
 */
export type CoverSide = 'front' | 'back';
export const COVERS: Record<Language, Record<CoverSide, { source: number }>> = {
  bn: {
    front: { source: require('@/assets/images/cover-front.webp') },
    back: { source: require('@/assets/images/cover-back.webp') },
  },
  en: {
    front: { source: require('@/assets/images/cover-front-en.webp') },
    back: { source: require('@/assets/images/cover-back-en.webp') },
  },
};
/** width / height of the cover images (2480 × 3505 originals). */
export const COVER_ASPECT = 2480 / 3505;
