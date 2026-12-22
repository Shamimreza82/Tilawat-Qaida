import { useLocalSearchParams } from 'expo-router';

import { ZoomViewer } from '@/components/ZoomViewer';
import { SCAN_ASPECT } from '@/components/reader/PageView';
import { useT } from '@/i18n';
import { scanFor } from '@/services/content/assets';
import { FIRST_PAGE, isValidPage, pageId } from '@/services/content/pages';

/** Original book page, full screen, pinch to zoom (1×–5×), drag to move, double-tap to zoom in/out. */
export default function ScanViewer() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const tr = useT();
  const n = isValidPage(Number(page)) ? Number(page) : FIRST_PAGE;
  return (
    <ZoomViewer
      source={scanFor(pageId(n))}
      aspect={SCAN_ASPECT}
      title={tr.viewer.title(n)}
      label={tr.viewer.label(n)}
    />
  );
}
