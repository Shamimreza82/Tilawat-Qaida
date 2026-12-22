/**
 * Page ১৩ (printed page ১২ on the scan) — চতুর্থ পাঠ: each letter with its makhraj label and 12 drills (غ خ ق ك ج ش).
 * Source: DOCX page 8 / PDF page 8. Status: draft.
 * The book prints two 3×4 blocks side by side; the right block is read first. Each block becomes its
 * label + a 3-column grid, cells in reading order. Drill pairs are one item each (Q-003).
 */
import { labelledGrid } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const BLOCKS: [slug: string, label: string, cells: string[]][] = [
  ['ghain', 'মাখরাজ - ৩', [
    'غَ', 'غِ', 'غُ',
    'غَ غَ', 'غَ غُ', 'غَ غِ',
    'غِغِ', 'غِغَ', 'غِغُ',
    'غُغُ', 'غُغَ', 'غُغِ',
  ]],
  ['kha', 'মাখরাজ - ৩', [
    'خَ', 'خِ', 'خُ',
    'خَ خَ', 'خَ خُ', 'خَ خِ',
    'خِخِ', 'خِخَ', 'خِخُ',
    'خُخُ', 'خُخَ', 'خُخِ',
  ]],
  ['qaf', 'মাখরাজ - ৪', [
    'قَ', 'قِ', 'قُ',
    'قَ قَ', 'قَ قُ', 'قَ قِ',
    'قِقِ', 'قِقَ', 'قِقُ',
    'قُقُ', 'قُقَ', 'قُقِ',
  ]],
  ['kaf', 'মাখরাজ - ৫', [
    'كَ', 'كِ', 'كُ',
    'كَ كَ', 'كَ كُ', 'كَ كِ',
    'كِكِ', 'كِكَ', 'كِكُ',
    'كُكُ', 'كُكَ', 'كُكِ',
  ]],
  ['jim', 'মাখরাজ - ৬', [
    'جَ', 'جِ', 'جُ',
    'جَ جَ', 'جَ جُ', 'جَ جِ',
    'جِجِ', 'جِجَ', 'جِجُ',
    'جُجُ', 'جُجَ', 'جُجِ',
  ]],
  ['shin', 'মাখরাজ - ৬', [
    'شَ', 'شِ', 'شُ',
    'شَ شَ', 'شَ شُ', 'شَ شِ',
    'شِشِ', 'شِشَ', 'شِشُ',
    'شُشُ', 'شُشَ', 'شُشِ',
  ]],
];

const page: BookPage = {
  id: 'p012',
  printedPage: 13,
  lessonId: 'lesson-03',
  status: 'draft',
  explanationAudioId: 'exp.p012',
  unresolved: ['Q-003'],
  sections: [
    ...BLOCKS.flatMap(([slug, label, cells]) => labelledGrid(`p012.${slug}`, label, 3, cells, { size: 'lg' })),
  ],
};

export default page;
