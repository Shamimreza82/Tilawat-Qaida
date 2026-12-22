/**
 * Page ১৬ (printed page ১৫ on the scan) — চতুর্থ পাঠ: each letter with its makhraj label and 12 drills (ذ ث ف و ب م).
 * Source: DOCX page 11 / PDF page 11. Status: draft.
 * The book prints two 3×4 blocks side by side; the right block is read first. Each block becomes its
 * label + a 3-column grid, cells in reading order. Drill pairs are one item each (Q-003).
 */
import { labelledGrid } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const BLOCKS: [slug: string, label: string, cells: string[]][] = [
  ['dhal', 'মাখরাজ - ১৩', [
    'ذَ', 'ذِ', 'ذُ',
    'ذَ ذَ', 'ذَ ذُ', 'ذَ ذِ',
    'ذِ ذِ', 'ذِ ذَ', 'ذِ ذُ',
    'ذُ ذُ', 'ذُ ذَ', 'ذُ ذِ',
  ]],
  ['tha', 'মাখরাজ - ১৩', [
    'ثَ', 'ثِ', 'ثُ',
    'ثَ ثَ', 'ثَ ثُ', 'ثَ ثِ',
    'ثِـثِ', 'ثِـثَ', 'ثِـثُ',
    'ثُـثُ', 'ثُـثَ', 'ثُـثِ',
  ]],
  ['fa', 'মাখরাজ - ১৪', [
    'فَ', 'فِ', 'فُ',
    'فَ فَ', 'فَ فُ', 'فَ فِ',
    'فِـفِ', 'فِـفَ', 'فِـفُ',
    'فُـفُ', 'فُـفَ', 'فُـفِ',
  ]],
  ['waw', 'মাখরাজ - ১৫', [
    'وَ', 'وِ', 'وُ',
    'وَ وَ', 'وَ وُ', 'وَ وِ',
    'وِ وِ', 'وِ وَ', 'وِ وُ',
    'وُ وُ', 'وُ وَ', 'وُ وِ',
  ]],
  ['ba', 'মাখরাজ - ১৫', [
    'بَ', 'بِ', 'بُ',
    'بَ بَ', 'بَ بُ', 'بَ بِ',
    'بِـبِ', 'بِـبَ', 'بِـبُ',
    'بُـبُ', 'بُـبَ', 'بُـبِ',
  ]],
  ['mim', 'মাখরাজ - ১৫', [
    'مَ', 'مِ', 'مُ',
    'مَ مَ', 'مَ مُ', 'مَ مِ',
    'مِـمِ', 'مِـمَ', 'مِـمُ',
    'مُـمُ', 'مُـمَ', 'مُـمِ',
  ]],
];

const page: BookPage = {
  id: 'p015',
  printedPage: 16,
  lessonId: 'lesson-03',
  status: 'draft',
  explanationAudioId: 'exp.p015',
  unresolved: ['Q-003'],
  sections: [
    ...BLOCKS.flatMap(([slug, label, cells]) => labelledGrid(`p015.${slug}`, label, 3, cells, { size: 'lg' })),
  ],
};

export default page;
