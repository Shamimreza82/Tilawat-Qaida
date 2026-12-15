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

/** Status of one tappable item: is it the clip playing now, pending, or idle. */
export function useClipStatus(audioId: AudioId): 'playing' | 'pending' | 'idle' {
  return useAudioState((s) => (s.clip.id === audioId ? (s.clip.status === 'idle' ? 'idle' : s.clip.status) : 'idle'));
}
