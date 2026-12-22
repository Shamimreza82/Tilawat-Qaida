/**
 * Page ৭ (printed page ১৭ on the scan) — তৃতীয় পাঠ: মুরাক্কাব (joined letters); letter heads; the 22 letters joined with alif.
 * Source: DOCX page 13 / PDF page 13. Status: draft.
 * - The 11 letter heads and the 11 alif shapes are display-only (shapes, not sounds); the letters named
 *   in the head labels and the 22 joined forms are tappable. What a joined form plays is open (Q-002).
 * - The book prints the head table and the shape table as 11 columns; on a phone they are one row per
 *   head/shape, in reading order (right-to-left → top-to-bottom).
 * - The 7 letters that do not join are one tappable item each.
 */
import { arRuns, arText, banner, bn, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage, Run, TableSection } from '@/types/content';

const HEADS = 'p017.heads';
const headEl = scope(HEADS);
const letter = (t: string): Run => {
  const e = headEl(t, { kind: 'letter' });
  return { ar: e.ar, el: e };
};

/** [head as printed, label under it], right-to-left. */
const HEAD_ROWS: [string, Run[]][] = [
  ['ٮـ', [bn('এক দাঁত')]],
  ['حـ', [letter('ح'), bn(' এর মাথা')]],
  ['سـ', [bn('৩ দাঁত')]],
  ['صـ', [letter('ص'), bn(' এর মাথা')]],
  ['طـ', [bn('ত্ব')]],
  ['عـ', [letter('ع'), bn(' এর মাথা')]],
  ['ڡـ', [bn('গোল মাথা')]],
  ['كـ', [letter('ك'), bn(' এর মাথা')]],
  ['لـ', [letter('ل'), bn(' এর মাথা')]],
  ['مـ', [letter('م'), bn(' এর মাথা')]],
  ['هـ', [bn('গোল '), letter('ه')]],
];

/** [alif shape as printed, how many letters share it], right-to-left. */
const SHAPES: [string, string][] = [
  ['ٮا', '৫ হরফ'],
  ['حا', '৩ হরফ'],
  ['سا', '২ হরফ'],
  ['صا', '২ হরফ'],
  ['طا', '২ হরফ'],
  ['عا', '২ হরফ'],
  ['ڡا', '২ হরফ'],
  ['كا', '১ হরফ'],
  ['لا', '১ হরফ'],
  ['ما', '১ হরফ'],
  ['ها', '১ হরফ'],
];

function shapeTable(id: string, rows: [string, Run[]][]): TableSection {
  return {
    id,
    kind: 'table',
    widths: [1, 3],
    rows: rows.map(([shape, label], i) => ({ id: `${id}.r${i + 1}`, cells: [[arText(shape)], label] })),
  };
}

const EXAMPLE = 'p017.example';
const exampleEl = scope(EXAMPLE);

const page: BookPage = {
  id: 'p017',
  printedPage: 7,
  lessonId: 'lesson-04',
  status: 'draft',
  explanationAudioId: 'exp.p017',
  unresolved: ['Q-002'],
  sections: [
    banner('p017.lesson', 'তৃতীয় পাঠ'),
    banner('p017.title', 'মুরাক্কাব (যুক্তাক্ষর)', 'حروف الهجاء المركبة'),
    {
      id: 'p017.intro',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◐ মুরাক্কাব অর্থ মিলানো, সংযুক্ত বা একত্রিত করা\n◐ ডানের হরফকে বামের হরফের সঙ্গে মিলিয়ে লেখাকে মুরাক্কাব বলে\n◐ আরবী হরফগুলো মিলিত অবস্থায় তার ডান মাথা দেখে চিনতে হয়।\n    যেমন :'), ...arRuns(exampleEl, 'ب + ا = با')],
    },
    heading('p017.heads-title', bn('হরফের মাথার পরিচয়')),
    shapeTable(HEADS, HEAD_ROWS),
    heading('p017.alif-title', bn('আলিফ এর সঙ্গে ১১ অবস্থায় ২২ হরফ মুরাক্কাব হয়')),
    shapeTable(
      'p017.alif-shapes',
      SHAPES.map(([s, c]) => [s, [bn(c)]]),
    ),
    grid(
      'p017.alif',
      8,
      [
        'با', 'نا', 'يا', 'تا', 'ثا', 'خا', 'جا', 'حا',
        'شا', 'سا', 'ضا', 'صا', 'ظا', 'طا', 'غا', 'عا',
        'فا', 'قا', 'كا', 'لا', 'ما', 'ها',
      ],
      { size: 'md', rowLengths: [8, 8, 6] },
    ),
    grid('p017.alif-rest', 7, 'دا ذا را زا وا ءا اا'.split(' '), { size: 'md', caption: 'অবশিষ্ট ৭ হরফ আলিফের সঙ্গে মুরাক্কাব হয় না' }),
  ],
};

export default page;
