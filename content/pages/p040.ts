/**
 * Page ৩৬ (printed page ৪০ on the scan) — নবম পাঠ: ইখফা with examples and the note on heavy and light গুন্নাহ.
 * Source: DOCX page 36 / PDF page 36. Status: draft.
 * - Examples are printed 3 to a row; on a phone 2 to a row. Words with a printed stop circle are tappable
 * -   without it; the circle is shown beside them (stopTable).
 */
import { arRuns, arText, bn, br, heading, scope, stopTable } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const el_p040_ikhfa = scope('p040.ikhfa');

const page: BookPage = {
  id: 'p040',
  printedPage: 36,
  lessonId: 'lesson-09',
  status: 'draft',
  explanationAudioId: 'exp.p040',
  unresolved: ['U-031', 'U-032'],
  sections: [
    heading('p040.ikhfa-title', bn('➜ ইখফা :')),
    {
      id: 'p040.ikhfa',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ ইখফা অর্থ লুকিয়ে পড়া (গোপন করা)'), br, bn('◖ ইখফার হরফ ১৫টি '), ...arRuns(el_p040_ikhfa, 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك'), br, bn('◖ নুন সাকিন অথবা তানভীনের বামে ইখফার ১৫ হরফের যে কোন ১ হরফ থাকলে নুন সাকিন এবং তানভীনকে নাকের ভিতর লুকিয়ে গুন্নাহসহ পড়াকে ইখফা বলে। (একে ইখফায়ে হাকীকীও বলে) যেমন-')],
    },
    stopTable(
      'p040.ikhfa-words',
      2,
      [
        'اَنْتَ', 'اٰمَنْتُ',
        'اُنْثٰى', 'عِنْدَكَ',
        'اُنْزِلَ', 'نَارًا ذَاتَ',
        'صَفًّا صَفًّا ○', 'مِنْ سِجِّيلٍ ○',
        'عَنْ طَبَقٍ ○', 'يَنْطِقُ',
        'نُوحٌ سَاَلَهُمْ', 'نَفْسٌ شَيْئًا ○',
        'يَنْظُرُونَ ○', 'فَمَنْ كَانَ',
        'مَلَكٌ كَرِيمٌ ○', 'رَسُولٍ كَرِيمٍ ○',
        'غَمْرَةٍ سَاهُونَ ○', 'مُنْفَكِّينَ ○',
        'فَصَبْرٌ جَمِيلٌ ○', 'عَنْ صَلَاتِهِمْ',
        'جَنّٰتٍ تَجْرِي', 'قِسْمَةٌ ضِيزٰى',
        'مَكَانٍ قَرِيبٍ ○', 'قَوْمٌ ظَلَمُوا',
        'سَمٰوٰتٍ طِبَاقًا ○', 'عَذَابًا قَرِيبًا ○',
        'عَشَرَةٌ كَامِلَةٌ ○',
      ],
    ),
    {
      id: 'p040.note',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('বি: দ্র: নুন সাকিন এবং তানভীনের বামে '), arText('ق ط ظ ض ص'), bn(' এই পাঁচটি হরফ থাকলে গুন্নাহ মোটা করে আদায় করতে হয়। অবশিষ্ট ১০ হরফের গুন্নাহ পাতলা করে আদায় করতে হয়।')],
    },
  ],
};

export default page;
