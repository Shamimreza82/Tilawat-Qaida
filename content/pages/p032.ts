/**
 * Page ২৮ (printed page ৩২ on the scan) — অষ্টম পাঠ: মাদের বিবরণ — the 10 kinds of madd (1, 3 and 4 alif); মাদ্দে ত্ববাঈ with examples.
 * Source: DOCX page 28 / PDF page 28. Status: draft.
 * - The type tables keep the printed columns (Bengali name | Arabic name); the Arabic names are tappable,
 * -   as in the book-wide recording list. The ◉ bullets before them are decoration and are left out.
 * - Words are printed 5 to a row; on a phone 3 to a row, same reading order.
 */
import { banner, bn, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage, TableSection } from '@/types/content';

/** [Bengali name, Arabic name] as printed; the table reads left to right (Bengali, then Arabic). */
const ONE_ALIF: [string, string][] = [
  ['১. মাদ্দে ত্ববাঈ', 'مدّ طبيعي'],
  ['২. মাদ্দে বদল', 'مدّ بدل'],
  ['৩. মাদ্দে লীন', 'مدّ لين'],
];
const THREE_ALIF: [string, string][] = [
  ['১. মাদ্দে আরেজী', 'مدّ عارضي'],
  ['২. মাদ্দে মুনফাসিল', 'مدّ منفصل'],
];
const FOUR_ALIF: [string, string][] = [
  ['১. মাদ্দে লাযিম হরফী মুখাফফাফ', 'مدّ لازم حرفي مخفّف'],
  ['২. মাদ্দে লাযিম হরফী মুছাক্কাল', 'مدّ لازم حرفي مثقّل'],
  ['৩. মাদ্দে লাযিম কালমী মুখাফফাফ', 'مدّ لازم كلمي مخفّف'],
  ['৪. মাদ্দে লাযিম কালমী মুছাক্কাল', 'مدّ لازم كلمي مثقّل'],
  ['৫. মাদ্দে মুত্তাসিল', 'مدّ متّصل'],
];

function typeTable(id: string, rows: [string, string][]): TableSection {
  const el = scope(id);
  return {
    id,
    kind: 'table',
    widths: [1, 1],
    rows: rows.map(([name, ar], i) => {
      const e = el(ar);
      return { id: `${id}.r${i + 1}`, cells: [[bn(name)], [{ ar: e.ar, el: e }]] };
    }),
  };
}

const page: BookPage = {
  id: 'p032',
  printedPage: 28,
  lessonId: 'lesson-08',
  status: 'draft',
  explanationAudioId: 'exp.p032',
  unresolved: ['U-023'],
  sections: [
    banner('p032.lesson', 'অষ্টম পাঠ'),
    banner('p032.title', 'মাদের বিবরণ', 'المدّ'),
    heading('p032.kinds', bn('মাদ মোট ১০ প্রকার')),
    heading('p032.one-title', bn('➤ ১ আলিফ মাদ ৩ প্রকার')),
    typeTable('p032.one', ONE_ALIF),
    heading('p032.three-title', bn('➤ ৩ আলিফ মাদ ২ প্রকার')),
    typeTable('p032.three', THREE_ALIF),
    heading('p032.four-title', bn('➤ ৪ আলিফ মাদ ৫ প্রকার')),
    typeTable('p032.four', FOUR_ALIF),
    heading('p032.tabai-title', bn('◉ মাদ্দে ত্ববাঈ :')),
    {
      id: 'p032.tabai',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('মাদের হরফ হলে ডান দিকের উচ্চারকে ১ আলিফ টেনে পড়তে হয়। খাড়া যবর, খাড়া যের, উল্টা পেশ হলেও ১ আলিফ টেনে পড়তে হয়। একে মাদ্দে ত্ববাঈ বলে। যেমন-')],
    },
    grid(
      'p032.tabai-examples',
      1,
      [
        'بَا بُوْ بِيْ',
        'نُوْحِيْهَا',
        'هٰ هٖ هٗ لٰ لٖ لٗ',
      ],
      { size: 'md' },
    ),
    grid(
      'p032.tabai-words',
      3,
      [
        'كُلَّهَا', 'وَبَنٰتِ', 'يَكُوْنُوْنَ',
        'وَمَاكَانُوْ', 'وَكُتُبِهٖ', 'وَرَسُوْلِهٖ',
        'تِلَاوَتِهٖ', 'بِصَلَاتِكَ', 'سَبِيْلِكَ',
        'خَلَقَنِيْ', 'وَبَالَ اَمْرِهَا', 'وَجَعَلَنِيْ',
        'وَيَسْئَلُوْنَكَ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
