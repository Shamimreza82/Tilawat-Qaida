import type { Language } from './languages';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Converts ASCII digits to Bengali digits. */
export const bnNum = (n: number | string) => String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
/** Converts Bengali digits in user input back to ASCII digits. */
export const enNum = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

/** Digits in the script of the language: ৭ in Bengali, 7 in English. */
export const formatNumber = (n: number | string, lang: Language): string => (lang === 'bn' ? bnNum(n) : String(n));
