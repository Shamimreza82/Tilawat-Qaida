/**
 * Page ১৮ (printed page ২২ on the scan) — পঞ্চম পাঠ: মাদের হরফ (madd letters) ا و ى; the 28 letters with ـَا and ـُوْ.
 * Source: DOCX page 18 / PDF page 18. Status: draft.
 * - The mark shapes ـَا ـُوْ ـِىْ are shown as printed but not tappable (they are signs, not sounds);
 * -   the three madd letters in the intro and every syllable in the grids are tappable.
 * - The book prints 9–10 syllables per row; on a phone each printed row is split in two, same reading order.
 */
import { arRuns, arText, banner, bn, br, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const INTRO = 'p022.intro';
const introEl = scope(INTRO);

const page: BookPage = {
  id: 'p022',
  printedPage: 18,
  lessonId: 'lesson-05',
  status: 'draft',
  explanationAudioId: 'exp.p022',
  unresolved: ['Q-004'],
  sections: [
    banner('p022.lesson', 'পঞ্চম পাঠ'),
    banner('p022.title', 'মাদের হরফ, মাদের হরকত ও লীনের হরফের বিবরণ'),
    {
      id: INTRO,
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('✱ মাদ অর্থ টেনে পড়া'),
        br, bn('✱ হরকতের উচ্চারণ টেনে পড়াকে মাদ বলে'),
        br, bn('✱ মাদের হরফ ৩টি  '), ...arRuns(introEl, 'ا و ى'),
        br, bn('➤ যবরের বামপাশে খালি আলিফ মাদের হরফ ( '), arText('ـَا'), bn(' )'),
        br, bn('➤ পেশের বামপাশে জযম ওয়ালা ওয়াও মাদের হরফ ( '), arText('ـُوْ'), bn(' )'),
        br, bn('➤ যেরের বামপাশে জযম ওয়ালা ইয়া মাদের হরফ ( '), arText('ـِىْ'), bn(' )'),
        br, bn('✱ মাদের হরফ হলে ডান দিকের উচ্চারণকে ১ আলিফ টেনে পড়তে হয়'),
      ],
    },
    heading('p022.madd-title', bn('মাদের হরফের পরিচয়')),
    heading('p022.alif-label', arText('ـَا')),
    grid(
      'p022.alif',
      5,
      [
        'بَا', 'نَا', 'يَا', 'تَا', 'ثَا',
        'حَا', 'خَا', 'جَا', 'سَا', 'شَا',
        'صَا', 'ضَا', 'طَا', 'ظَا', 'عَا',
        'غَا', 'فَا', 'قَا', 'مَا', 'كَا',
        'هَا', 'دَا', 'ذَا', 'رَا', 'زَا',
        'وَا', 'لَا',
      ],
      { size: 'lg', rowLengths: [5, 4, 5, 4, 5, 4] },
    ),
    heading('p022.waw-label', arText('ـُوْ')),
    grid(
      'p022.waw',
      5,
      [
        'بُوْ', 'نُوْ', 'يُوْ', 'تُوْ', 'ثُوْ',
        'حُوْ', 'خُوْ', 'جُوْ', 'سُوْ', 'شُوْ',
        'صُوْ', 'ضُوْ', 'طُوْ', 'ظُوْ', 'عُوْ',
        'غُوْ', 'فُوْ', 'قُوْ', 'كُوْ', 'لُوْ',
        'مُوْ', 'هُوْ', 'دُوْ', 'ذُوْ', 'رُوْ',
        'زُوْ', 'وُوْ', 'ئُوْ', 'اُوْ',
      ],
      { size: 'lg', rowLengths: [5, 5, 5, 5, 5, 4] },
    ),
  ],
};

export default page;
