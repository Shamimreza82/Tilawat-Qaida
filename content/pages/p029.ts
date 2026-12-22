/**
 * Page ২৫ (printed page ২৯ on the scan) — সপ্তম পাঠ: letters before a shadda that are not read; ওয়াজিব গুন্নাহ (نّ مّ) and its words.
 * Source: DOCX page 25 / PDF page 25. Status: draft.
 * - Phrases are printed 4–5 to a row; on a phone 2 to a row (gunnah words 3 to a row), same reading order.
 */
import { banner, bn, br, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const INTRO = 'p029.gunnah-intro';
const introEl = scope(INTRO);
const nun = introEl('نّ');
const mim = introEl('مّ');

const page: BookPage = {
  id: 'p029',
  printedPage: 25,
  lessonId: 'lesson-07',
  status: 'draft',
  explanationAudioId: 'exp.p029',
  unresolved: ['U-020'],
  sections: [
    heading('p029.harakah-title', bn('তাশদীদের ডানে হরকত ছাড়া হরফ পড়া যায় না')),
    grid(
      'p029.harakah',
      2,
      [
        'وَالصَّيْفِ', 'وَالصُّبْحِ',
        'وَالشَّفْعِ', 'وَالتِّيْنِ',
        'بِالصَّبْرِ', 'اِلَّاالَّذِيْنَ',
        'وَالَّيْلِ', 'مَاالطَّارِقُ',
        'بِالشَّرِّ', 'يَعْلَمُ السِّرَّ',
      ],
      { size: 'md' },
    ),
    heading('p029.sukun-title', bn('তাশদীদের ডানে জযম যুক্ত হরফ পড়া যায় না')),
    grid(
      'p029.sukun',
      2,
      [
        'اِذْ ذَّهَبَ', 'اِذْ ظَّلَمْتُمْ',
        'يَلْهَثْ ذّٰلِكَ', 'اَحَطْتُّ',
        'يَجْعَلْ لَّكُمْ', 'مَا عَبَدْتُّمْ',
        'مَاوَعَدْتَّنَا', 'نَجْعَلْ لَّهُ',
        'نَخْلُقْكُّمْ',
      ],
      { size: 'md' },
    ),
    banner('p029.gunnah-title', 'ওয়াজিব গুন্নাহ'),
    {
      id: INTRO,
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('➤ নাকের ভিতর গুন গুন করাকে গুন্নাহ বলে।'),
        br, bn('➤ ওয়াজিব গুন্নাহর হরফ ২টি  '), { ar: nun.ar, el: nun }, { ar: mim.ar, el: mim },
        br, bn('➤ হরকতের বামে নূনে বা মীমে তাশদীদ হলে গুন্নাহ করে পড়াকে ওয়াজিব গুন্নাহ বলে।'),
      ],
    },
    grid(
      'p029.gunnah',
      3,
      [
        'اَنَّ', 'ظَنَّ', 'كُنَّ',
        'هُنَّ', 'ثُمَّ', 'لَمَّ',
        'عَمَّ', 'هُمَّ', 'خُنَّسْ',
        'كُنَّسْ', 'فَلَمَّا', 'ظَنَنَّا',
        'وَالنَّجْمِ', 'وَتَبَّتْ', 'وَاَمَّا مَنْ',
        'ثُمَّ اِنَّهُمْ', 'اِنَّ جَهَنَّمَ', 'مُزَّمِّلُ',
        'لَهَمَّتْ', 'قُلْ اِنِّيْ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
