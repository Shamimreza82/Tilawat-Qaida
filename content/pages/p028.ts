/**
 * Page ২৪ (printed page ২৮ on the scan) — সপ্তম পাঠ: তাশদীদ (shadda); shadda drills; words.
 * Source: DOCX page 24 / PDF page 24. Status: draft.
 * - Drills are printed 9 to a row (3 letters × اَ اِ اُ); on a phone one letter per row. The vowel on the
 * -   shadda letter differs between printed rows (e.g. اَخَّ اِخِّ اُخُّ, اَصِّ); kept exactly as printed.
 * - Words are printed 8 to a row; on a phone 4 to a row; the last printed row (4 phrases) is 2 to a row.
 */
import { arRuns, arText, banner, bn, br, grid, scope } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const INTRO = 'p028.intro';
const introEl = scope(INTRO);

const page: BookPage = {
  id: 'p028',
  printedPage: 24,
  lessonId: 'lesson-07',
  status: 'draft',
  explanationAudioId: 'exp.p028',
  unresolved: [],
  sections: [
    banner('p028.lesson', 'সপ্তম পাঠ'),
    banner('p028.title', 'তাশদীদ', 'الشّدة ( ـّ )'),
    {
      id: INTRO,
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('( '), arText('ـّ'), bn(' ) উপরে ৩ দাঁত ওয়ালা চিহ্নটির নাম তাশদীদ।'),
        br, bn('তাশদীদ ওয়ালা হরফ ২ বার পড়তে হয়।'),
        br, bn('প্রথমবার ডান দিকের উচ্চারণের সঙ্গে জযমের মত '), ...arRuns(introEl, 'اَتْ'),
        bn(' দ্বিতীয়বার নিজ হরকতের সঙ্গে '), ...arRuns(introEl, 'تَ'),
        br, bn('যেমন  =  '), ...arRuns(introEl, 'اَتَّ'),
      ],
    },
    grid(
      'p028.shadda',
      3,
      [
        'اَتَّ', 'اِتَّ', 'اُتَّ',
        'اَثَّ', 'اِثَّ', 'اُثَّ',
        'اَحَّ', 'اِحَّ', 'اُحَّ',
        'اَخَّ', 'اِخِّ', 'اُخُّ',
        'اَذَّ', 'اِذِّ', 'اُذُّ',
        'اَرَّ', 'اِرِّ', 'اُرُّ',
        'اَزَّ', 'اِزَّ', 'اُزَّ',
        'اَسَّ', 'اِسَّ', 'اُسَّ',
        'اَشَّ', 'اِشَّ', 'اُشَّ',
        'اَصِّ', 'اِصِّ', 'اُصِّ',
        'اَضِّ', 'اِضِّ', 'اُضِّ',
        'اَظِّ', 'اِظِّ', 'اُظِّ',
      ],
      { size: 'lg' },
    ),
    grid(
      'p028.words',
      4,
      [
        'اِلَّا', 'شَرِّ', 'جَدُّ', 'رَبِّ',
        'جَلَّ', 'حَيِّ', 'مَيِّ', 'كَذَّ',
        'نَفَّ', 'اِيَّاكَ', 'تَبَّتْ', 'سَبَّحَ',
        'عَجَّلَ', 'بُرِّزَ', 'حُصِّلَ', 'صَدَّقَ',
        'عَدَّدَ', 'قَدَّرَ', 'كَذَّبَ', 'نَعَّمَ',
        'سُعِّرَتْ', 'مُدَّتْ', 'كُوِّرَتْ', 'اَلَّذِىْ',
      ],
      { size: 'md' },
    ),
    grid(
      'p028.phrases',
      2,
      [
        'نُسَبِّحُكَ', 'فَكَذَّبَ وَعَصٰى',
        'سَيَذَّكَّرُ', 'لِيَدَّبَّرُ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
