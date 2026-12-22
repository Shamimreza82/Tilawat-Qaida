/**
 * Page ১৫ (printed page ১৪ on the scan) — চতুর্থ পাঠ: each letter with its makhraj label and 12 drills (د ت ص س ز ظ).
 * Source: DOCX page 10 / PDF page 10. Status: draft.
 * The book prints two 3×4 blocks side by side; the right block is read first. Each block becomes its
 * label + a 3-column grid, cells in reading order. Drill pairs are one item each (Q-003).
 */
import { labelledGrid } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const BLOCKS: [slug: string, label: string, cells: string[]][] = [
  ['dal', 'মাখরাজ - ১১', [
    'دَ', 'دِ', 'دُ',
    'دَ دَ', 'دَ دُ', 'دَ دِ',
    'دِ دِ', 'دِ دَ', 'دِ دُ',
    'دُ دُ', 'دُ دَ', 'دُ دِ',
  ]],
  ['ta', 'মাখরাজ - ১১', [
    'تَ', 'تِ', 'تُ',
    'تَ تَ', 'تَ تُ', 'تَ تِ',
    'تِـتِ', 'تِـتَ', 'تِـتُ',
    'تُـتُ', 'تُـتَ', 'تُـتِ',
  ]],
  ['sad', 'মাখরাজ - ১২', [
    'صَ', 'صِ', 'صُ',
    'صَ صَ', 'صَ صُ', 'صَ صِ',
    'صِـصِ', 'صِـصَ', 'صِـصُ',
    'صُـصُ', 'صُـصَ', 'صُـصِ',
  ]],
  ['sin', 'মাখরাজ - ১২', [
    'سَ', 'سِ', 'سُ',
    'سَ سَ', 'سَ سُ', 'سَ سِ',
    'سِـسِ', 'سِـسَ', 'سِـسُ',
    'سُـسُ', 'سُـسَ', 'سُـسِ',
  ]],
  ['zay', 'মাখরাজ - ১২', [
    'زَ', 'زِ', 'زُ',
    'زَ زَ', 'زَ زُ', 'زَ زِ',
    'زِ زِ', 'زِ زَ', 'زِ زُ',
    'زُ زُ', 'زُ زَ', 'زُ زِ',
  ]],
  ['zza', 'মাখরাজ - ১৩', [
    'ظَ', 'ظِ', 'ظُ',
    'ظَ ظَ', 'ظَ ظُ', 'ظَ ظِ',
    'ظِـظِ', 'ظِـظَ', 'ظِـظُ',
    'ظُـظُ', 'ظُـظَ', 'ظُـظِ',
  ]],
];

const page: BookPage = {
  id: 'p014',
  printedPage: 15,
  lessonId: 'lesson-03',
  status: 'draft',
  explanationAudioId: 'exp.p014',
  unresolved: ['Q-003'],
  sections: [
    ...BLOCKS.flatMap(([slug, label, cells]) => labelledGrid(`p014.${slug}`, label, 3, cells, { size: 'lg' })),
  ],
};

export default page;
