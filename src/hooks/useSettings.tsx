import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { getSetting, setSetting } from '@/database/queries';

export type ViewMode = 'native' | 'scan';

export interface Settings {
  /** Multiplies Arabic and Bengali sizes in the reader. */
  fontScale: number;
  /** Default view for digitized pages. Scan-only pages always show the scan. */
  viewMode: ViewMode;
}

export const FONT_SCALES = [0.85, 1, 1.15, 1.3, 1.5] as const;
const DEFAULTS: Settings = { fontScale: 1, viewMode: 'native' };

interface Ctx extends Settings {
  ready: boolean;
  setFontScale: (v: number) => void;
  setViewMode: (v: ViewMode) => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const [fs, vm] = await Promise.all([getSetting(db, 'font_scale'), getSetting(db, 'view_mode')]);
      setS({
        fontScale: fs ? Number(fs) || 1 : 1,
        viewMode: vm === 'scan' ? 'scan' : 'native',
      });
      setReady(true);
    })();
  }, [db]);

  const setFontScale = useCallback(
    (v: number) => {
      setS((p) => ({ ...p, fontScale: v }));
      setSetting(db, 'font_scale', String(v));
    },
    [db],
  );
  const setViewMode = useCallback(
    (v: ViewMode) => {
      setS((p) => ({ ...p, viewMode: v }));
      setSetting(db, 'view_mode', v);
    },
    [db],
  );

  const value = useMemo(() => ({ ...s, ready, setFontScale, setViewMode }), [s, ready, setFontScale, setViewMode]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const c = useContext(SettingsContext);
  if (!c) throw new Error('useSettings outside SettingsProvider');
  return c;
}
