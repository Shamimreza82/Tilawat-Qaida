/**
 * Page ৩ (printed page ৭ on the scan) — মোটা হরফ ৭টি and the first অনুশীলনী (exercise).
 * Source: DOCX page 3 / PDF page 3. Status: draft.
 * Exercise 1: the last printed row has 4 letters and an empty left cell (checked against the scan).
 */
import { banner, bn, grid, letters, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p007',
  printedPage: 3,
  lessonId: 'lesson-01',
  status: 'draft',
  explanationAudioId: 'exp.p007',
  unresolved: ['U-005', 'U-006'],
  sections: [
    banner('p007.heavy', 'মোটা হরফ ৭টি'),
    grid('p007.heavy-letters', 7, letters('ص ض ط ظ غ خ ق'), { size: 'lg', kind: 'letter' }),
    banner('p007.exercise', 'অনুশীলনী'),
    {
      id: 'p007.ex1',
      kind: 'exercise',
      prompt: [bn('১. হরফগুলোর নাম বল')],
      body: [
        grid(
          'p007.ex1.letters',
          5,
          letters('ث و ب ج ط  م ا ز ء ل  خ ظ ت ر ح  ص ي ذ ه ض  ف غ ش ن ك  س د ق ع'),
          { size: 'lg', kind: 'letter', rowLengths: [5, 5, 5, 5, 5, 4] },
        ),
      ],
    },
    {
      id: 'p007.ex2',
      kind: 'exercise',
      prompt: [bn('২. আরবী ২৯টি হরফ তোমার খাতায় সাজিয়ে লিখ ।')],
      body: [
        grid(
          'p007.ex2.board',
          8,
          letters('ا م ط ظ ب ت ث  ف ك ح خ ج ر ز  و د ذ س ش ص ض  ن ق ل ء ع غ ه ي'),
          { size: 'sm', kind: 'letter', rowLengths: [7, 7, 7, 8] },
        ),
      ],
    },
    {
      id: 'p007.ex3',
      kind: 'exercise',
      prompt: [bn('৩. নিচের হরফগুলোর প্রত্যেকটিকে নুক্তা দিয়ে\nভিন্ন হরফ তৈরি কর ।')],
      body: [grid('p007.ex3.letters', 4, letters('ب ع د س  ص ح ر ط'), { size: 'lg', kind: 'letter' })],
    },
    verse('p007.iqra', ['اِقْرَأْ بِاسْمِ رَبِّكَ الَّذِيْ خَلَقَ']),
  ],
};

export default page;
