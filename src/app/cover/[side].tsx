import { useLocalSearchParams } from 'expo-router';

import { ZoomViewer } from '@/components/ZoomViewer';
import { useT } from '@/i18n';
import { COVER_ASPECT, COVERS, type CoverSide } from '@/services/content/assets';

/** The printed book's front or back cover, full screen with pinch-zoom. */
export default function CoverViewer() {
  const { side } = useLocalSearchParams<{ side: string }>();
  const s: CoverSide = side === 'back' ? 'back' : 'front';
  const cover = COVERS[s];
  const tr = useT();
  const name = tr.cover.sides[s];
  return <ZoomViewer source={cover.source} aspect={COVER_ASPECT} title={tr.cover.viewerTitle(name)} label={tr.cover.viewerLabel(name)} />;
}
