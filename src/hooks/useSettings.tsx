import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { PALETTES, type Palette, type ThemeName } from '@/constants/theme';
import { getSetting, setSetting } from '@/database/queries';
import { parseLanguage, type Language } from '@/i18n/languages';
import { DAILY_GOALS, DEFAULT_DAILY_GOAL } from '@/services/progress/daily';

export type ViewMode = 'native' | 'scan';

export interface Settings {
  /** Language of the interface and book text; null until the learner has chosen one. */
  language: Language | null;
  /** Multiplies Arabic and Bengali sizes in the reader. */
  fontScale: number;
  /** Default view for digitized pages. Scan-only pages always show the scan. */
  viewMode: ViewMode;
  /** Reading comfort palette. */
  theme: ThemeName;
  /** Short vibration when an Arabic item is tapped. */
  haptic: boolean;
  /** Tapping an Arabic item immediately plays its clip (turn off for silent reading). */
  autoPlay: boolean;
  /** Playback speed of Arabic clips (1 = as recorded). */
  clipRate: number;
  /** How many times each Arabic clip plays per tap. */
  clipRepeat: number;
  /** Pages per day for the "আজকের লক্ষ্য" goal on Home. */
  dailyGoal: number;
  /** The first-run introduction has been seen (or skipped). */
  onboarded: boolean;
}

export const FONT_SCALES = [0.85, 1, 1.15, 1.3, 1.5] as const;
export const THEMES: ThemeName[] = ['light', 'sepia', 'dark'];
export const CLIP_RATES = [1, 0.75] as const;
export const CLIP_REPEATS = [1, 2, 3] as const;

const DEFAULTS: Settings = {
  language: null,
  fontScale: 1,
  viewMode: 'native',
  theme: 'light',
  haptic: true,
  autoPlay: true,
  clipRate: 1,
  clipRepeat: 1,
  dailyGoal: DEFAULT_DAILY_GOAL,
  onboarded: false,
};

/** kv key and (de)serialisation of each setting. */
const KEYS: { [K in keyof Settings]: { key: string; parse: (v: string | null) => Settings[K]; write: (v: Settings[K]) => string } } = {
  language: { key: 'language', parse: parseLanguage, write: (v) => v ?? '' },
  fontScale: { key: 'font_scale', parse: (v) => (v ? Number(v) || 1 : 1), write: String },
  viewMode: { key: 'view_mode', parse: (v) => (v === 'scan' ? 'scan' : 'native'), write: (v) => v },
  theme: { key: 'theme', parse: (v) => (THEMES.includes(v as ThemeName) ? (v as ThemeName) : 'light'), write: (v) => v },
  haptic: { key: 'haptic', parse: (v) => v !== '0', write: (v) => (v ? '1' : '0') },
  autoPlay: { key: 'auto_play', parse: (v) => v !== '0', write: (v) => (v ? '1' : '0') },
  clipRate: {
    key: 'clip_rate',
    parse: (v) => (CLIP_RATES as readonly number[]).find((r) => r === Number(v)) ?? 1,
    write: String,
  },
  clipRepeat: {
    key: 'clip_repeat',
    parse: (v) => (CLIP_REPEATS as readonly number[]).find((r) => r === Number(v)) ?? 1,
    write: String,
  },
  dailyGoal: {
    key: 'daily_goal',
    parse: (v) => (DAILY_GOALS as readonly number[]).find((g) => g === Number(v)) ?? DEFAULT_DAILY_GOAL,
    write: String,
  },
  onboarded: { key: 'onboarded', parse: (v) => v === '1', write: (v) => (v ? '1' : '0') },
};

/** Reads every setting. If the database cannot be read, the app still starts, with the defaults. */
export async function loadSettings(get: (key: string) => Promise<string | null>): Promise<Settings> {
  try {
    const names = Object.keys(KEYS) as (keyof Settings)[];
    const values = await Promise.all(names.map((n) => get(KEYS[n].key)));
    const next = { ...DEFAULTS } as Record<keyof Settings, unknown>;
    names.forEach((n, i) => {
      next[n] = KEYS[n].parse(values[i]);
    });
    return next as unknown as Settings;
  } catch {
    return DEFAULTS;
  }
}

interface Ctx extends Settings {
  ready: boolean;
  setLanguage: (v: Language) => void;
  setFontScale: (v: number) => void;
  setViewMode: (v: ViewMode) => void;
  setTheme: (v: ThemeName) => void;
  setHaptic: (v: boolean) => void;
  setAutoPlay: (v: boolean) => void;
  setClipRate: (v: number) => void;
  setClipRepeat: (v: number) => void;
  setDailyGoal: (v: number) => void;
  setOnboarded: (v: boolean) => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadSettings((key) => getSetting(db, key)).then((loaded) => {
      setS(loaded);
      setReady(true);
    });
  }, [db]);

  const update = useCallback(
    <K extends keyof Settings>(name: K, v: Settings[K]) => {
      setS((p) => ({ ...p, [name]: v }));
      setSetting(db, KEYS[name].key, KEYS[name].write(v));
    },
    [db],
  );

  const value = useMemo<Ctx>(
    () => ({
      ...s,
      ready,
      setLanguage: (v) => update('language', v),
      setFontScale: (v) => update('fontScale', v),
      setViewMode: (v) => update('viewMode', v),
      setTheme: (v) => update('theme', v),
      setHaptic: (v) => update('haptic', v),
      setAutoPlay: (v) => update('autoPlay', v),
      setClipRate: (v) => update('clipRate', v),
      setClipRepeat: (v) => update('clipRepeat', v),
      setDailyGoal: (v) => update('dailyGoal', v),
      setOnboarded: (v) => update('onboarded', v),
    }),
    [s, ready, update],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const c = useContext(SettingsContext);
  if (!c) throw new Error('useSettings outside SettingsProvider');
  return c;
}

/** Active colour palette for the learner's chosen reading theme. */
export function useTheme(): Palette {
  return PALETTES[useSettings().theme];
}
