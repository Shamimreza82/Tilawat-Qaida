/**
 * Page ৯ (printed page ১৯ on the scan) — তৃতীয় পাঠ: নকশার মাধ্যমে মুরাক্কাব (the 13- and 9-letter patterns).
 * Source: DOCX page 15 / PDF page 15. Status: draft.
 * The book draws each head with a pointer line to its label; here each head and its label share a
 * table row (top to bottom as the labels are printed). The heads are display-only shapes; the three
 * joined chains are tappable (what they play is open, Q-002). The 9-letter pattern's first label,
 * উল্টা দাঁত, points at a stroke that has no separate character in the source, so its row has no head.
 */
import { arText, banner, bn, br, grid, heading, para } from '@/services/content/authoring';
import type { BookPage, Run, TableSection } from '@/types/content';

function heads(id: string, rows: [head: string | null, label: Run[]][]): TableSection {
  return {
    id,
    kind: 'table',
    widths: [1, 3],
    rows: rows.map(([head, label], i) => ({
      id: `${id}.r${i + 1}`,
      cells: [head ? [arText(head)] : [], label],
    })),
  };
}

const page: BookPage = {
  id: 'p019',
  printedPage: 9,
  lessonId: 'lesson-04',
  status: 'draft',
  explanationAudioId: 'exp.p019',
  unresolved: ['U-012', 'Q-002'],
  sections: [
    banner('p019.title', 'নকশার মাধ্যমে মুরাক্কাব'),
    heading('p019.p13-title', bn('১৩ হরফের নকশা')),
    heads('p019.p13-heads', [
      ['ٮـ', [bn('এক দাঁত,')]],
      ['ڡـ', [bn('গোল মাথা')]],
      ['سـ', [bn('তিন দাঁত')]],
      ['صـ', [bn('ছদের মাথা')]],
      ['طـ', [bn('ত্বা')]],
    ]),
    grid('p019.p13', 1, ['بـنـيـتـثـفـقـسـشـصـضـطـظ'], { size: 'md' }),
    heading('p019.p9-title', bn('৯ হরফের নকশা-')),
    heads('p019.p9-heads', [
      [null, [bn('উল্টা দাঁত'), br, bn('(উল্টা দাঁতের ব্যবহার ১ দাঁতের মতই হয়)')]],
      ['حـ', [bn('হার মাথা')]],
      ['ـعـ', [bn('আইনের মাথা')]],
      ['ـلـ', [bn('লামের মাথা')]],
      ['ـهـ', [bn('গোল হা')]],
      ['ـم', [bn('মীম')]],
    ]),
    grid('p019.p9', 1, ['حـخـجـعـغـلـكـهـم'], { size: 'md' }),
    para('p019.both', '১৩ ও ৯ হরফের নকশা এক সাথে ২টি নকশার মধ্যে মোট ২২টি হরফ রয়েছে'),
    grid('p019.p22', 1, ['بـنـيـتـثـفـقـسـشـصـضـطـظـحـخـجـعـغـلـكـهـم'], { size: 'sm' }),
  ],
};

export default page;
