/**
 * Page ১৭ (printed page ১৬ on the scan) — চতুর্থ পাঠ: উচ্চারণের পার্থক্য (letters that sound alike) and contrast drills.
 * Source: DOCX page 12 / PDF page 12. Status: draft.
 * The book prints two description columns (right column read first) and then two 3×7 drill blocks
 * (right block first). Each description row is the letter (tappable) and its printed Bengali hint.
 * The joined-yeh drills use ی (U+06CC) as in the source (Q-004).
 */
import { bn, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage, TableSection } from '@/types/content';

/** [letter, printed description], top to bottom. */
const RIGHT_COLUMN: [string, string][] = [
  ['ذ', 'পাতলা আওয়াজে'],
  ['ظ', 'মোটা আওয়াজে'],
  ['ك', 'পাতলা আওয়াজে'],
  ['ق', 'মোটা আওয়াজে'],
  ['و', 'দুই ঠোঁট গোল করে পাতলা আওয়াজে'],
  ['ب', 'দুই ঠোঁটের ভিজা অংশ হতে পাতলা আওয়াজে'],
  ['د', 'শক্ত ও পাতলা আওয়াজে'],
  ['ض', 'মাখরাজে জমিয়ে মোটা আওয়াজে'],
  ['ء', 'শক্ত ও পাতলা আওয়াজে'],
  ['ع', 'নরম ও পাতলা আওয়াজে'],
];
const LEFT_COLUMN: [string, string][] = [
  ['ت', 'পাতলা আওয়াজে'],
  ['ط', 'মোটা আওয়াজে'],
  ['ه', 'হলকের শুরু হতে সহজ আওয়াজে'],
  ['ح', 'হলকের মধ্য হতে আওয়াজকে চাপ দিয়ে'],
  ['ز', 'ঝিরঝির ও নরম আওয়াজে'],
  ['ج', 'শক্ত ও কঠিন আওয়াজে'],
  ['ث', 'নরম আওয়াজে'],
  ['س', 'সিরসির ও পাতলা আওয়াজে'],
  ['ص', 'সিরসির ও মোটা আওয়াজে'],
];

function describe(id: string, rows: [string, string][]): TableSection {
  const el = scope(id);
  return {
    id,
    kind: 'table',
    widths: [1, 6],
    rows: rows.map(([letter, text], i) => {
      const e = el(letter, { kind: 'letter' });
      return { id: `${id}.r${i + 1}`, cells: [[{ ar: e.ar, el: e }], [bn(text)]] };
    }),
  };
}

const page: BookPage = {
  id: 'p016',
  printedPage: 17,
  lessonId: 'lesson-03',
  status: 'draft',
  explanationAudioId: 'exp.p016',
  unresolved: ['Q-003', 'Q-004'],
  sections: [
    heading('p016.title', bn('উচ্চারণের পার্থক্য')),
    describe('p016.diff-right', RIGHT_COLUMN),
    describe('p016.diff-left', LEFT_COLUMN),
    grid(
      'p016.drill-right',
      3,
      [
    'تَ طَ', 'تِ طِ', 'تُ طُ',
    'ءَ عَ', 'ءِ عِ', 'ءُ عُ',
    'زَ جَ', 'زِ جِ', 'زُ جُ',
    'دَ ضَ', 'دِ ضِ', 'دُ ضُ',
    'سَ صَ', 'سِ صِ', 'سُ صُ',
    'ءَ یَ', 'ءِ یِ', 'ءُ یُ',
    'وَ بَ', 'وِ بِ', 'وُ بُ',
      ],
      { size: 'lg' },
    ),
    grid(
      'p016.drill-left',
      3,
      [
    'هَ حَ', 'هِ حِ', 'هُ حُ',
    'ذَ زَ', 'ذِ زِ', 'ذُ زُ',
    'ذَ ظَ', 'ذِ ظِ', 'ذُ ظُ',
    'ثَ سَ', 'ثِ سِ', 'ثُ سُ',
    'سَ شَ', 'سِ شِ', 'سُ شُ',
    'ءَ وَ', 'ءِ وِ', 'ءُ وُ',
    'كَ قَ', 'كِ قِ', 'كُ قُ',
      ],
      { size: 'lg' },
    ),
  ],
};

export default page;
