/**
 * Page ১২ (printed page ১১ on the scan) — চতুর্থ পাঠ: each letter with its makhraj label and 12 drills (ء ه ع ح).
 * Source: DOCX page 7 / PDF page 7. Status: draft.
 * The book prints two 3×4 blocks side by side; the right block is read first. Each block becomes its
 * label + a 3-column grid, cells in reading order. Drill pairs are one item each (Q-003).
 * Heh is kept as U+0647 (U-009).
 */
import { banner, labelledGrid, para } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const BLOCKS: [slug: string, label: string, cells: string[]][] = [
  ['hamza', 'মাখরাজ - ১', [
    'ءَ', 'ءِ', 'ءُ',
    'ءَ اَ', 'ءَ اُ', 'ءَ اِ',
    'ءِ اِ', 'ءِ اَ', 'ءِ اُ',
    'ءُ اُ', 'ءُ اَ', 'ءُ اِ',
  ]],
  ['ha', 'মাখরাজ - ১', [
    'هَ', 'هِ', 'هُ',
    'هَ هَ', 'هَ هُ', 'هَ هِ',
    'هِهِ', 'هِهَ', 'هِهُ',
    'هُهُ', 'هُهَ', 'هُهِ',
  ]],
  ['ain', 'মাখরাজ-২', [
    'عَ', 'عِ', 'عُ',
    'عَ عَ', 'عَ عُ', 'عَ عِ',
    'عِعِ', 'عِعَ', 'عِعُ',
    'عُعُ', 'عُعَ', 'عُعِ',
  ]],
  ['hha', 'মাখরাজ-২', [
    'حَ', 'حِ', 'حُ',
    'حَ حَ', 'حَ حُ', 'حَ حِ',
    'حِحِ', 'حِحَ', 'حِحُ',
    'حُحُ', 'حُحَ', 'حُحِ',
  ]],
];

const page: BookPage = {
  id: 'p011',
  printedPage: 12,
  lessonId: 'lesson-03',
  status: 'draft',
  explanationAudioId: 'exp.p011',
  unresolved: ['U-009', 'Q-003'],
  sections: [
    banner('p011.lesson', 'চতুর্থ পাঠ'),
    banner('p011.title', 'মাখরাজের নিয়মে আরবী ২৯ হরফের উচ্চারণ'),
    para('p011.subtitle', '(প্রতিটি হরফ দিয়ে ১২ উচ্চারণ)'),
    ...BLOCKS.flatMap(([slug, label, cells]) => labelledGrid(`p011.${slug}`, label, 3, cells, { size: 'lg' })),
  ],
};

export default page;
