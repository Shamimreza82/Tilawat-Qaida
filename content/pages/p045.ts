/**
 * Page ৪১ (printed page ৪৫ on the scan) — একাদশ পাঠ: the last 2 cases where ر is read বারিক; ইমালাহ (مَجْرٖهَا, display only here); পাঠ অনুশীলনী.
 * Source: DOCX page 41 / PDF page 41. Status: draft.
 * - The reading lines are one running text (flow); every printed mark is shown after its phrase.
 */
import { arText, banner, bn, heading, stopTable, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p045',
  printedPage: 41,
  lessonId: 'lesson-11',
  status: 'draft',
  explanationAudioId: 'exp.p045',
  unresolved: ['U-035'],
  sections: [
    {
      id: 'p045.barik3',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('৩. ওয়াকফের কারণে '), arText('ر'), bn(' সাকিন তার ডানে ‘ইয়া’ সাকিন থাকলে সে '), arText('ر'), bn(' বারিক করে পড়তে হয়। যেমন-')],
    },
    stopTable(
      'p045.barik3-words',
      4,
      [
        'خَبِيرٌ ○', 'قَدِيرٌ ○', 'بَصِيرٌ ○', 'خَيْرٌ ○',
      ],
    ),
    {
      id: 'p045.barik4',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('৪. ওয়াকফের কারণে '), arText('ر'), bn(' সাকিন তার ডানে যে কোন হরফ সাকিন তার ডানে যের থাকলে সে '), arText('ر'), bn(' বারিক করে পড়তে হয়। যেমন-')],
    },
    stopTable(
      'p045.barik4-words',
      4,
      [
        'ذِكْرٌ ○', 'بِكْرٌ ○', 'سِحْرٌ ○', 'حِجْرٌ ○',
      ],
    ),
    heading('p045.imala-title', bn('➜ ইমালাহ :')),
    {
      id: 'p045.imala',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('ইমালাহ অর্থ ঝুকানো, কুরআনুল কারীম তিলাওয়াতের সময় কোন যবরযুক্ত হরফের উচ্চারণকে যেরের দিকে ঝুকিয়ে দেয়া, যাতে উচ্চারণের সময় আওয়াজ যবর এবং যেরের মাঝামাঝি অবস্থায় আদায় হয়। এভাবে আদায় করাকে ইমালাহ বলে।')],
    },
    {
      id: 'p045.imala-hafs',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('ইমাম হাফস রাহমাতুল্লাহি আলাইহি এর কিরাত অনুসারে সমস্ত কুরআনুল কারীমের মধ্যে শুধুমাত্র ১২ তম পারায় সূরা হূদের ৪১ নম্বর আয়াতে '), arText('مَجْرٖهَا'), bn(' শব্দটির মধ্যে '), arText('ر'), bn(' এর উচ্চারণের ক্ষেত্রে ইমালাহ আদায় করতে হয়।')],
    },
    banner('p045.practice-title', 'পাঠ অনুশীলনী'),
    verse(
      'p045.lines',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ ○',
        'رَبِّ زِدْنِي عِلْمًا ○ اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِينَ ○',
        'عَنْهُ مَالُهٗ وَمَا كَسَبَ ○ مِنْ حَبْلِ الْوَرِيدِ ○',
        'اَجْرٌ غَيْرُ مَمْنُونٍ ○ يَوْمَئِذٍ يَّصْدُرُ النَّاسُ اَشْتَاتًا ○',
        'فَاَنْذَرْتُكُمْ نَارًا تَلَظّٰى ○ وَهُوَ الْغَفُورُ الْوَدُودُ ○',
      ],
      '○', { flow: true },
    ),
  ],
};

export default page;
