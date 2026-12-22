/**
 * Page ১০ (printed page ২০ on the scan) — তৃতীয় পাঠ: যুক্তাক্ষর (reading joined letters without harakat).
 * Source: DOCX page 16 / PDF page 16. Status: draft.
 * - The word table is printed as two 3-column blocks; the right block is read first (as on page ১৬).
 * - Each of the five long lines is one tappable item (it has no printed separators).
 * - Text is the corrected DOCX text. Where the scan seems to differ, the doubt is logged (Q-007).
 */
import { arRuns, bn, grid, heading, scope, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const FOOT = 'p020.above-below';
const footEl = scope(FOOT);

const page: BookPage = {
  id: 'p020',
  printedPage: 10,
  lessonId: 'lesson-04',
  status: 'draft',
  explanationAudioId: 'exp.p020',
  unresolved: ['U-013', 'U-014', 'U-015', 'Q-002', 'Q-007'],
  sections: [
    heading('p020.title', bn('যুক্তাক্ষর')),
    grid(
      'p020.words-right',
      3,
      [
        'بنن', 'تين', 'يتن',
        'جت', 'تحت', 'يحب',
        'يهب', 'بها', 'بهم',
        'مقطع', 'حجج', 'لطيف',
        'فقير', 'للعلمين', 'تحمل',
        'مصطفى', 'غيث', 'يتكلم',
        'تبليك', 'تضليل', 'نستعين',
      ],
      { size: 'md' },
    ),
    grid(
      'p020.words-left',
      3,
      [
        'ثثن', 'حث', 'خب',
        'جخث', 'بة', 'يه',
        'لعلك', 'جعلن', 'نعمت',
        'ممتحن', 'قلم', 'ينقلب',
        'طلب', 'نفس', 'كسب',
        'عميق', 'مسلمات', 'يستغفر',
        'والؤ', 'منين', 'شيئ',
      ],
      { size: 'md' },
    ),
    grid('p020.stacked', 5, ['تج', 'تح', 'نخ', 'يح', 'بج'], { size: 'md' }),
    verse('p020.lines', [
      'لنسئلنهم ليجمعنكم يستفتح ططعفقكلبنهيـا',
      'قل هو الله احد الله الصمد لم يلد ولم يولد',
      'ولم يكن له كفوا احد التحيات لله والصلواة والطيبات',
      'السلام عليك ايها النبى ورحمة الله وبركاته السلام',
      'علينا و على عباد الله الصا لحين اشهد ان لا اله',
    ]),
    {
      id: FOOT,
      kind: 'paragraph',
      style: 'note',
      runs: [bn('উপরে নিচে দু’টি হরফ এক সাথে থাকলে উপরের হরফটিই পড়তে হবে। যেমন :'), ...arRuns(footEl, 'ؤ أ ئ')],
    },
  ],
};

export default page;
