/**
 * Page ২৩ (printed page ২৭ on the scan) — ষষ্ঠ পাঠ: ক্বলক্বলাহ (qalqala) ق ط ب ج د; drills with the printed ↑/↓ marks; words; reading lines.
 * Source: DOCX page 23 / PDF page 23. Status: draft.
 * - The ↑/↓ marks are kept beside each syllable as printed (they are not explained in the text).
 * - Words are printed 5 to a row; on a phone 3 to a row, same reading order.
 * - The reading lines keep the printed • separators; each segment is one tappable item.
 */
import { arRuns, banner, bn, br, grid, scope, verse } from '@/services/content/authoring';
import type { BookPage, Run, TableSection } from '@/types/content';

const INTRO = 'p027.intro';
const introEl = scope(INTRO);

/**
 * Qalqala drill: [arrow, syllable] per cell in reading order (right → left), one printed row per entry.
 * The book marks ق ط with ↑ and ب ج د with ↓ at the corner of each cell.
 */
const QALQALA: [string, string][][] = [
  [['↑', 'اَقْ'], ['↑', 'اَطْ'], ['↓', 'اَبْ'], ['↓', 'اَجْ'], ['↓', 'اَدْ']],
  [['↑', 'اِقْ'], ['↑', 'اِطْ'], ['↓', 'اِبْ'], ['↓', 'اِجْ'], ['↓', 'اِدْ']],
  [['↑', 'اُقْ'], ['↑', 'اُطْ'], ['↓', 'اُبْ'], ['↓', 'اُجْ'], ['↓', 'اُدْ']],
];
const qEl = scope('p027.qalqala');
const qalqala: TableSection = {
  id: 'p027.qalqala',
  kind: 'table',
  widths: [1, 1, 1, 1, 1],
  // Tables are laid out left to right, so each row is reversed from reading order. A cell reads
  // right to left (no Bengali in it), so the arrow listed after the syllable shows at its left, as printed.
  rows: QALQALA.map((row, i) => ({
    id: `p027.qalqala.r${i + 1}`,
    cells: row
      .map(([arrow, t]): Run[] => {
        const e = qEl(t);
        return [{ ar: e.ar, el: e }, bn(' ' + arrow)];
      })
      .reverse(),
  })),
};

const page: BookPage = {
  id: 'p027',
  printedPage: 23,
  lessonId: 'lesson-06',
  status: 'draft',
  explanationAudioId: 'exp.p027',
  unresolved: [],
  sections: [
    banner('p027.title', 'ক্বলক্বলার বিবরণ'),
    {
      id: INTRO,
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('ক্বলক্বলাহ অর্থ পাল্টা আওয়াজ বা প্রতিধ্বনি।'),
        br, bn('ক্বলক্বলার হরফ ৫টি -  '), ...arRuns(introEl, 'ق ط ب ج د'),
        br, bn('এই ৫ হরফে জযম হলে ক্বলক্বলাহ করে পড়তে হয়। যেমন-'),
      ],
    },
    qalqala,
    grid(
      'p027.words',
      3,
      [
        'فَاَقْبَلَ', 'اَطْعَمَهُمْ', 'مَبْثُوْثِ',
        'يَجْرِىْ', 'يَدْخُلُوْنَ', 'فَلَقْ',
        'اُقْسِمُ', 'يَجْعَلْ', 'قَدْرِهٖ',
        'اَدْرٰكَ', 'اَبْتَرُ', 'عَبْدَهٗ',
        'وَقَدْ خَابَ', 'اِقْرَاْ', 'اَبْصَارُهُمْ',
      ],
      { size: 'md' },
    ),
    banner('p027.practice-title', 'পাঠ অনুশীলনী'),
    verse(
      'p027.lines',
      [
        'مِنَ الْمُعْصِرٰتِ • وَاِذَا الْمَوْءُوْدَةُ • كَالْفَرَاشِ الْمَبْثُوْثِ •',
        'مِنْ اَهْلِ الْكِتٰبِ • وَاَخْرَجَتِ الْاَرْضُ • لَيْلَةُ الْقَدْرِ •',
        'مَطْلَعِ الْفَجْرِ • وَالْمُشْرِكِيْنَ • وَالْعٰدِيٰتِ • فَالْمُوْرِيٰتِ •',
        'فَالْمُغِيْرٰتِ • فَاَثَرْنَ بِهٖ • فَوَسَطْنَ بِهٖ • اَفَلَا يَعْلَمُ اِذَا بُعْثِرَ •',
        'مَا فِى الْقُبُوْرِ • مَا الْقَارِعَةُ • وَتَكُوْنُ الْجِبَالُ • عِلْمَ الْيَقِيْنِ •',
        'اِقْرَاْ بِاسْمِ • ثُمَّ رَدَدْنٰهُ • فَاِذَا فَرَغْتَ • اَلَمْ يَجِدْكَ •',
      ],
      '•',
    ),
  ],
};

export default page;
