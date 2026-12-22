/**
 * Page ১৯ (printed page ২৩ on the scan) — পঞ্চম পাঠ: the 28 letters with ـِىْ; মাদের হরকত (khara zabar, khara zer, ulta pesh).
 * Source: DOCX page 19 / PDF page 19. Status: draft.
 * - The three mark shapes in the definition are display-only; every printed cell is tappable.
 * - دٰ is printed twice in the mark grid (rows 1 and 3); kept as printed (the second gets id ~2).
 */
import { arText, banner, bn, br, grid, heading } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p023',
  printedPage: 19,
  lessonId: 'lesson-05',
  status: 'draft',
  explanationAudioId: 'exp.p023',
  unresolved: ['U-018', 'Q-004'],
  sections: [
    heading('p023.ya-label', arText('ـِىْ')),
    grid(
      'p023.ya',
      5,
      [
        'بِىْ', 'نِىْ', 'يِىْ', 'تِىْ', 'ثِىْ',
        'حِىْ', 'خِىْ', 'جِىْ', 'سِىْ', 'شِىْ',
        'صِىْ', 'ضِىْ', 'طِىْ', 'ظِىْ', 'عِىْ',
        'غِىْ', 'فِىْ', 'قِىْ', 'كِىْ', 'لِىْ',
        'مِىْ', 'هِىْ', 'دِىْ', 'ذِىْ', 'رِىْ',
        'زِىْ', 'وِىْ', 'ئِىْ', 'اِىْ',
      ],
      { size: 'lg', rowLengths: [5, 5, 5, 5, 5, 4] },
    ),
    banner('p023.harakat-title', 'মাদের হরকতের পরিচয়'),
    {
      id: 'p023.harakat-intro',
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('খাড়া যবর ( '), arText('ـٰ'), bn(' ), খাড়া যের ( '), arText('ـٖ'), bn(' ), উল্টা পেশকে ( '), arText('ـٗ'),
        bn(' ) মাদের হরকত বলে।'),
        br, bn('কোন হরফে মাদের হরকত হলে ঐ হরফের উচ্চারণকে ১ আলিফ টেনে পড়তে হয় (মাদের হরফের উচ্চারণের মত)।'),
      ],
    },
    grid(
      'p023.harakat',
      6,
      [
        'بٰ', 'ىٰ', 'دٰ', 'مٰ', 'لٰ', 'وٰ',
        'نٰ', 'ءٰ', 'هٰ', 'عٰ', 'حٰ', 'غٰ',
        'خٰ', 'تٰ', 'ثٰ', 'جٰ', 'دٰ', 'ذٰ',
        'سٰ', 'شٰ', 'صٰ', 'ضٰ', 'طٰ', 'ظٰ',
        'فٰ', 'قٰ', 'كٰ', 'اٰ', 'اٖ', 'هٖ',
        'ءٗ', 'هٗ', 'وٗ', 'ىٖ',
      ],
      { size: 'lg', rowLengths: [6, 6, 6, 6, 6, 4] },
    ),
  ],
};

export default page;
