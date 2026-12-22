/**
 * The app's languages, and the few strings shown in both at once (before a language is chosen, and in
 * Settings, where a learner in the wrong language must still find the way back).
 */
export type Language = 'bn' | 'en';

export const LANGUAGES: { id: Language; name: string }[] = [
  { id: 'bn', name: 'বাংলা' },
  { id: 'en', name: 'English' },
];

export const BILINGUAL = {
  settingsTitle: 'ভাষা / Language',
  chooseBn: 'ভাষা বেছে নিন',
  chooseEn: 'Choose your language',
  enter: 'প্রবেশ করুন / Enter',
} as const;

/** The saved choice; null when nothing usable is saved, so the language screen is shown. */
export const parseLanguage = (v: string | null): Language | null => (v === 'bn' || v === 'en' ? v : null);
