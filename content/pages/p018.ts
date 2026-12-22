/**
 * Page ৮ (printed page ১৮ on the scan) — তৃতীয় পাঠ: the 22 letters joined with و and with ى.
 * Source: DOCX page 14 / PDF page 14. Status: draft.
 * Same layout as page ১৭: the 10 shapes are display-only, one row each; the joined forms are tappable
 * (what they play is open, Q-002). ى is kept as U+0649 as printed (U-011, Q-004).
 */
import { arText, bn, grid, heading } from '@/services/content/authoring';
import type { BookPage, TableSection } from '@/types/content';

/** [shape as printed, how many letters share it], right-to-left. */
function shapeTable(id: string, rows: [string, string][]): TableSection {
  return {
    id,
    kind: 'table',
    widths: [1, 3],
    rows: rows.map(([shape, count], i) => ({ id: `${id}.r${i + 1}`, cells: [[arText(shape)], [bn(count)]] })),
  };
}

const page: BookPage = {
  id: 'p018',
  printedPage: 8,
  lessonId: 'lesson-04',
  status: 'draft',
  explanationAudioId: 'exp.p018',
  unresolved: ['U-011', 'Q-002'],
  sections: [
    heading('p018.waw-title', arText('و'), bn(' এর সঙ্গে ১০ অবস্থায় ২২ হরফ মুরাক্কাব হয়')),
    shapeTable('p018.waw-shapes', [
      ['ٮو', '৫ হরফ'],
      ['حو', '৩ হরফ'],
      ['سو', '২ হরফ'],
      ['صو', '২ হরফ'],
      ['طو', '২ হরফ'],
      ['عو', '২ হরফ'],
      ['فو', '২ হরফ'],
      ['لو', '২ হরফ'],
      ['مو', '১ হরফ'],
      ['هو', '১ হরফ'],
    ]),
    grid(
      'p018.waw',
      8,
      [
        'بو', 'نو', 'يو', 'تو', 'ثو', 'خو', 'جو', 'حو',
        'سو', 'شو', 'صو', 'ضو', 'طو', 'ظو', 'عو', 'غو',
        'فو', 'قو', 'كو', 'لو', 'مو', 'هو',
      ],
      { size: 'md', rowLengths: [8, 8, 6] },
    ),
    grid('p018.waw-rest', 7, 'دو ذو رو زو وو ءو او'.split(' '), { size: 'md', caption: 'অবশিষ্ট ৭ হরফ و এর সঙ্গে মুরাক্কাব হয় না' }),
    heading('p018.ya-title', arText('ى'), bn(' এর সঙ্গে ১০ অবস্থায় ২২ হরফ মুরাক্কাব হয়')),
    shapeTable('p018.ya-shapes', [
      ['ٮى', '৫ হরফ'],
      ['حى', '৩ হরফ'],
      ['سى', '২ হরফ'],
      ['صى', '২ হরফ'],
      ['طى', '২ হরফ'],
      ['عى', '২ হরফ'],
      ['فى', '২ হরফ'],
      ['لى', '২ হরফ'],
      ['مى', '১ হরফ'],
      ['هى', '১ হরফ'],
    ]),
    grid(
      'p018.ya',
      8,
      [
        'بى', 'نى', 'يى', 'تى', 'ثى', 'حى', 'خى', 'جى',
        'سى', 'شى', 'صى', 'ضى', 'طى', 'ظى', 'عى', 'غى',
        'فى', 'قى', 'كى', 'لى', 'مى', 'هى',
      ],
      { size: 'md', rowLengths: [8, 8, 6] },
    ),
    grid('p018.ya-rest', 7, 'دى ذى رى زى وى ءى اى'.split(' '), { size: 'md', caption: 'অবশিষ্ট ৭ হরফ ى এর সঙ্গে মুরাক্কাব হয় না' }),
  ],
};

export default page;
