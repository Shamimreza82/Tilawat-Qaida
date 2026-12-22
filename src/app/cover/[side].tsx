import { useLocalSearchParams } from 'expo-router';

import { ZoomViewer } from '@/components/ZoomViewer';
import { COVER_ASPECT, COVERS, type CoverSide } from '@/services/content/assets';

/** The printed book's front or back cover, full screen with pinch-zoom. */
export default function CoverViewer() {
  const { side } = useLocalSearchParams<{ side: string }>();
  const s: CoverSide = side === 'back' ? 'back' : 'front';
  const cover = COVERS[s];
  return <ZoomViewer source={cover.source} aspect={COVER_ASPECT} title={`মূল বই — ${cover.label}`} label={`মূল বইয়ের ${cover.label}`} />;
}
