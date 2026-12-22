/**
 * Page ১৪ (printed page ১৩ on the scan) — চতুর্থ পাঠ: each letter with its makhraj label and 12 drills (ي ض ل ن ر ط).
 * Source: DOCX page 9 / PDF page 9. Status: draft.
 * The book prints two 3×4 blocks side by side; the right block is read first. Each block becomes its
 * label + a 3-column grid, cells in reading order. Drill pairs are one item each (Q-003).
 * Joined yeh drills use ی (U+06CC) after the tatweel, exactly as in the source (U-010).
 */
import { labelledGrid } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const BLOCKS: [slug: string, label: string, cells: string[]][] = [
  ['ya', 'মাখরাজ - ৬', [
    'يَ', 'يِ', 'يُ',
    'يَ يَ', 'يَ يُ', 'يَ يِ',
    'يِـیِ', 'يِـیَ', 'يِـیُ',
    'يُـیُ', 'يُـیَ', 'يُـیِ',
  ]],
  ['dad', 'মাখরাজ - ৭', [
    'ضَ', 'ضِ', 'ضُ',
    'ضَ ضَ', 'ضَ ضُ', 'ضَ ضِ',
    'ضِـضِ', 'ضِـضَ', 'ضِـضُ',
    'ضُـضُ', 'ضُـضَ', 'ضُـضِ',
  ]],
  ['lam', 'মাখরাজ - ৮', [
    'لَ', 'لِ', 'لُ',
    'لَ لَ', 'لَ لُ', 'لَ لِ',
    'لِـلِ', 'لِـلَ', 'لِـلُ',
    'لُـلُ', 'لُـلَ', 'لُـلِ',
  ]],
  ['nun', 'মাখরাজ - ৯', [
    'نَ', 'نِ', 'نُ',
    'نَ نَ', 'نَ نُ', 'نَ نِ',
    'نِـنِ', 'نِـنَ', 'نِـنُ',
    'نُـنُ', 'نُـنَ', 'نُـنِ',
  ]],
  ['ra', 'মাখরাজ - ১০', [
    'رَ', 'رِ', 'رُ',
    'رَ رَ', 'رَ رُ', 'رَ رِ',
    'رِ رِ', 'رِ رَ', 'رِ رُ',
    'رُ رُ', 'رُ رَ', 'رُ رِ',
  ]],
  ['tta', 'মাখরাজ - ১১', [
    'طَ', 'طِ', 'طُ',
    'طَ طَ', 'طَ طُ', 'طَ طِ',
    'طِـطِ', 'طِـطَ', 'طِـطُ',
    'طُـطُ', 'طُـطَ', 'طُـطِ',
  ]],
];

const page: BookPage = {
  id: 'p013',
  printedPage: 14,
  lessonId: 'lesson-03',
  status: 'draft',
  explanationAudioId: 'exp.p013',
  unresolved: ['U-010', 'Q-003'],
  sections: [
    ...BLOCKS.flatMap(([slug, label, cells]) => labelledGrid(`p013.${slug}`, label, 3, cells, { size: 'lg' })),
  ],
};

export default page;
