import { useSettings } from '@/hooks/useSettings';

import { bn, type Dictionary } from './bn';
import { en } from './en';
import type { Language } from './languages';

export { bn, en, type Dictionary };
export { formatNumber } from './format';

const DICTIONARIES: Record<Language, Dictionary> = { bn, en };

/** The chosen language (Bengali until one is chosen). */
export const useLanguage = (): Language => useSettings().language ?? 'bn';

/** Interface text in the chosen language. Usual name: `const tr = useT();` (`t` is the theme). */
export const useT = (): Dictionary => DICTIONARIES[useLanguage()];
