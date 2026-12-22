/**
 * Page ২০ (printed page ২৪ on the scan) — পঞ্চম পাঠ: লীনের হরফ (soft letters) ـَوْ ـَىْ; the 28 letters as lin pairs; the contrast table.
 * Source: DOCX page 20 / PDF page 20. Status: draft.
 * - Each printed lin cell (e.g. بَوْ بَىْ) is one tappable item, like the drill pairs on p016 (Q-003).
 * - The book prints the lin pairs 5 to a row; on a phone they are 3 to a row, same reading order.
 * - Contrast table: each printed row has three groups (harakat · madd letter · lin letter) for fatha,
 * -   kasra and damma; on a phone each group is one row of 3, in reading order.
 */
import { arText, banner, bn, br, grid } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p024',
  printedPage: 20,
  lessonId: 'lesson-05',
  status: 'draft',
  explanationAudioId: 'exp.p024',
  unresolved: ['Q-003', 'Q-004'],
  sections: [
    banner('p024.title', 'লীনের হরফের বিবরণ'),
    {
      id: 'p024.intro',
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('➤ লীন অর্থ নরম'),
        br, bn('➤ লীনের হরফ ২টি। যথা- যবরের বাম পাশে জযম ওয়ালা ওয়াও লীনের হরফ ( '), arText('ـَوْ'),
        bn(' ), যবরের বাম পাশে জযম ওয়ালা ইয়া লীনের হরফ ( '), arText('ـَىْ'),
        bn(' ), লীনের হরফ হলে ডান দিকের উচ্চারণের সঙ্গে নরম করে তাড়াতাড়ি পড়তে হয়।'),
      ],
    },
    grid(
      'p024.lin',
      3,
      [
        'بَوْ بَىْ', 'تَوْ تَىْ', 'ثَوْ ثَىْ',
        'جَوْ جَىْ', 'حَوْ حَىْ', 'خَوْ خَىْ',
        'دَوْ دَىْ', 'ذَوْ ذَىْ', 'رَوْ رَىْ',
        'زَوْ زَىْ', 'سَوْ سَىْ', 'شَوْ شَىْ',
        'صَوْ صَىْ', 'ضَوْ ضَىْ', 'طَوْ طَىْ',
        'ظَوْ ظَىْ', 'عَوْ عَىْ', 'غَوْ غَىْ',
        'فَوْ فَىْ', 'قَوْ قَىْ', 'كَوْ كَىْ',
        'لَوْ لَىْ', 'مَوْ مَىْ', 'نَوْ نَىْ',
        'وَوْ وَىْ', 'هَوْ هَىْ', 'اَوْ اَىْ',
        'يَوْ يَىْ',
      ],
      { size: 'md' },
    ),
    banner('p024.diff-title', 'হরকত, মাদের হরফ ও লীনের হরফের উচ্চারণের পার্থক্য'),
    grid(
      'p024.diff',
      3,
      [
        'بَ', 'بَا', 'بَوْ',
        'بِ', 'بِىْ', 'بَىْ',
        'بُ', 'بُوْ', 'بَوْ',
        'تَ', 'تَا', 'تَوْ',
        'تِ', 'تِىْ', 'تَىْ',
        'تُ', 'تُوْ', 'تَوْ',
        'ثَ', 'ثَا', 'ثَوْ',
        'ثِ', 'ثِىْ', 'ثَىْ',
        'ثُ', 'ثُوْ', 'ثَوْ',
        'جَ', 'جَا', 'جَوْ',
        'جِ', 'جِىْ', 'جَىْ',
        'جُ', 'جُوْ', 'جَوْ',
        'حَ', 'حَا', 'حَوْ',
        'حِ', 'حِىْ', 'حَىْ',
        'حُ', 'حُوْ', 'حَوْ',
        'خَ', 'خَا', 'خَوْ',
        'خِ', 'خِىْ', 'خَىْ',
        'خُ', 'خُوْ', 'خَوْ',
        'دَ', 'دَا', 'دَوْ',
        'دِ', 'دِىْ', 'دَىْ',
        'دُ', 'دُوْ', 'دَوْ',
      ],
      { size: 'lg' },
    ),
  ],
};

export default page;
