/**
 * Page ৩০ (printed page ৩৪ on the scan) — অষ্টম পাঠ: মাদ্দে আরেজী, মাদ্দে মুনফাসিল, হরফে মুক্বাত্তিআত and how to read them.
 * Source: DOCX page 30 / PDF page 30. Status: draft.
 * - Words with a printed stop circle are tappable without it; the circle is shown beside them.
 * - Phrases are printed 4 to a row; on a phone 3 to a row, same reading order.
 * - حٰمٓ ۚ ○ عٓسٓقٓ is two tappable items (as in the book-wide recording list) with the circle between.
 */
import { arText, banner, bn, br, grid, heading, scope, stopTable } from '@/services/content/authoring';
import type { BookPage, Run, TableSection } from '@/types/content';

/**
 * হরফে মুক্বাত্তিআত, one printed row per entry, cells in reading order. A cell is a list of items; '○'
 * is the printed stop circle between حٰمٓ and عٓسٓقٓ (shown, not tappable). In rows with 3 cells the first
 * cell spans two columns, as printed (كٓهٰيٰعٓصٓ, حٰمٓ ○ عٓسٓقٓ).
 */
const MUQATTAAT: string[][][] = [
  [['الٓمّٓ'], ['الٓمّٓصٓ'], ['الٓرٰ'], ['الٓمّٓرٰ']],
  [['كٓهٰيٰعٓصٓ'], ['طٰهٰ'], ['طٰسٓمّٓ']],
  [['طٰسٓ'], ['يٰسٓ'], ['صٓ'], ['حٰمٓ']],
  [['حٰمٓ ۚ', '○', 'عٓسٓقٓ'], ['قٓ'], ['نٓ']],
];
const mEl = scope('p034.muqattaat');
const muqattaat: TableSection = {
  id: 'p034.muqattaat',
  kind: 'table',
  widths: [1, 1, 1, 1],
  rows: MUQATTAAT.map((row, i) => {
    const cells: Run[][] = row.map((cell) =>
      cell.map((t): Run => {
        if (t === '○') return arText(t);
        const e = mEl(t);
        return { ar: e.ar, el: e };
      }),
    );
    const wide = cells.length === 3;
    return { id: `p034.muqattaat.r${i + 1}`, cells: cells.reverse(), ...(wide ? { widths: [1, 1, 2] } : {}) };
  }),
};

const page: BookPage = {
  id: 'p034',
  printedPage: 30,
  lessonId: 'lesson-08',
  status: 'draft',
  explanationAudioId: 'exp.p034',
  unresolved: ['U-025'],
  sections: [
    heading('p034.arezi-title', bn('◉ মাদ্দে আরেজী :')),
    {
      id: 'p034.arezi',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('মাদের হরফ ও মাদের হরকতের বামের হরফে ওয়াকফ করলে ৩ আলিফ টেনে পড়াকে মাদ্দে আরেজী বলে। যেমন-')],
    },
    stopTable(
      'p034.arezi-words',
      3,
      [
        'نَاسِ ○', 'رَحِيْمِ ○', 'تَقْوِيْمٍ ○',
        'مُرْسَلُوْنَ ○', 'يَفْقَهُوْنَ ○', 'مُسْلِمِيْنَ ○',
        'خَالِدِيْنَ ○', 'اَلْجَبَّارُ ○', 'حَمِيْدٌ ○',
        'خَبِيْرٌ ○', 'يُشْرِكُوْنَ ○', 'حَكِيْمٍ ○',
      ],
    ),
    heading('p034.munfasil-title', bn('◉ মাদ্দে মুনফাসিল :')),
    {
      id: 'p034.munfasil',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('মাদের হরফ বা মাদের হরকতের উপর চিকন চিহ্ন বামে হামজাহ থাকলে ৩ আলিফ টেনে পড়াকে মাদ্দে মুনফাসিল বলে। যেমন-')],
    },
    grid(
      'p034.munfasil-words',
      3,
      [
        'مَآ اَغْنٰى', 'قَالُوْٓا اٰمَنَّا', 'اِنِّيْٓ اَخَافُ',
        'يٰٓاَبَتِ', 'اِلٰٓى اَبِيْكُمْ', 'كَمَآ اَرْسَلْنَا',
        'اَلَّذِيْٓ اَطْعَمَهُمْ', 'فِيْٓ اَمْرِنَا', 'اِلَّآ اِبْلِيْسَ',
        'وَمَآ اَمْرُنَا', 'فِيْٓ اٰذَانِهِمْ', 'اِنَّمَآ اَمْرُهٗ',
      ],
      { size: 'md' },
    ),
    banner('p034.muqattaat-title', 'হরফে মুক্বাত্তিআত', 'الحروف المقطعات'),
    {
      id: 'p034.muqattaat-note',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('(হরফগুলো ২৯ সূরার শুরুতে আছে)')],
    },
    muqattaat,
    {
      id: 'p034.muqattaat-rules',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('১. যে হরফের উপরে নিচে কিছু নেই সে হরফ তাড়াতাড়ি পড়তে হবে।'), br, bn('২. যে হরফের উপরে খাড়া যবর আছে সে হরফকে এক আলিফ টেনে পড়তে হবে'), br, bn('৩. যে হরফের উপরে মোটা চিহ্ন আছে সে হরফকে চার আলিফ টেনে পড়তে হবে')],
    },
  ],
};

export default page;
