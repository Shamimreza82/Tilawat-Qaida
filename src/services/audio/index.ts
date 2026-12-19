/** App-wide AudioService backed by expo-audio. */
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useSyncExternalStore } from 'react';

import { audioSourceFor } from '@/services/content/assets';
import type { AudioId } from '@/types/content';

import { AudioService, type AudioState, type PlayerDriver } from './AudioService';

export const audio = new AudioService({
  createPlayer: () => createAudioPlayer(null, { updateInterval: 250 }) as unknown as PlayerDriver,
  resolve: audioSourceFor,
});

let configured = false;
export async function configureAudio() {
  if (configured) return;
  configured = true;
  await setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: false,
    interruptionMode: 'doNotMix',
  });
}

export function useAudioState<T>(select: (s: AudioState) => T): T {
  return useSyncExternalStore(audio.subscribe, () => select(audio.getState()));
}

/**
 * Status of one tappable item: is it the clip playing now, pending, or idle. When the clip was
 * started for a specific element, only that element lights up (the same sound may be printed twice).
 */
export function useClipStatus(audioId: AudioId, elementId?: string): 'playing' | 'pending' | 'idle' {
  return useAudioState((s) => {
    const c = s.clip;
    if (c.id !== audioId || c.status === 'idle') return 'idle';
    if (c.elementId && elementId && c.elementId !== elementId) return 'idle';
    return c.status;
  });
}
