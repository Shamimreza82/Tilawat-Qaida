/**
 * Page ২ (printed page ৬ on the scan) — প্রথম পাঠ: the 29 letters in 8 writing groups; name differences.
 * Source: DOCX page 2 / PDF page 2. Status: draft.
 */
import { banner, grid, heading, bn, letters, para, scope } from '@/services/content/authoring';
import type { BookPage, GroupRowsSection } from '@/types/content';

function groups(id: string, rows: [label: string, items: string][]): GroupRowsSection {
  return {
    id,
    kind: 'groups',
    rows: rows.map(([label, items], i) => {
      const rowId = `${id}.g${i + 1}`;
      const el = scope(rowId);
      return { id: rowId, label, cells: letters(items).map((t) => el(t, { kind: 'letter' })) };
    }),
  };
}

const page: BookPage = {
  id: 'p006',
  printedPage: 2,
  lessonId: 'lesson-01',
  status: 'draft',
  explanationAudioId: 'exp.p006',
  unresolved: ['U-004'],
  sections: [
    banner('p006.lesson', 'প্রথম পাঠ'),
    para('p006.intro', 'আরবী ২৯ হরফকে লেখার মাধ্যমে শিখার সুবিধার্থে ৮ ভাগে ভাগ করা হয়েছে'),
    groups('p006.groups', [
      ['১ নাম্বারে ৪ হরফ', 'ا م ط ظ'],
      ['২ নাম্বারে ৫ হরফ', 'ب ت ث ف ك'],
      ['৩ নাম্বারে ৩ হরফ', 'ح خ ج'],
      ['৪ নাম্বারে ৫ হরফ', 'ر ز و د ذ'],
      ['৫ নাম্বারে ৪ হরফ', 'س ش ص ض'],
      ['৬ নাম্বারে ৩ হরফ', 'ن ق ل'],
      ['৭ নাম্বারে ৩ হরফ', 'ء ع غ'],
      ['৮ নাম্বারে ২ হরফ', 'ه ي'],
    ]),
    heading('p006.name-diff', bn('হরফের নামের পার্থক্য')),
    grid('p006.pairs', 4, ['ت - ط', 'ه - ح', 'ك - ق', 'س - ش'], { size: 'md' }),
    para(
      'p006.note',
      'বিঃ দ্রঃ আরবী ২৯ হরফ শেখার পর উপরোক্ত ৮টি হরফের (৪ জোড়া) নামের পার্থক্য সহীহভাবে জেনে\nনেয়া প্রয়োজন ।',
      'note',
    ),
  ],
};

export default page;
