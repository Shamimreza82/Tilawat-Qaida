/**
 * Page ৩২ (printed page ৩৬ on the scan) — অষ্টম পাঠ: মাদ্দে মুত্তাসিল; পাঠ অনুশীলনী (reading lines).
 * Source: DOCX page 32 / PDF page 32. Status: draft.
 * - Words are printed 4 to a row; on a phone 3 to a row, same reading order.
 * - The reading lines mix • and the verse-end circle ○; each gap shows the mark printed there (marks).
 */
import { arText, banner, bn, grid, heading, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p036',
  printedPage: 32,
  lessonId: 'lesson-08',
  status: 'draft',
  explanationAudioId: 'exp.p036',
  unresolved: ['U-027'],
  sections: [
    heading('p036.muttasil-title', bn('◉ মাদ্দে মুত্তাসিল :')),
    {
      id: 'p036.muttasil',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('মাদের হরফ বা মাদের হরকতের উপর মোটা '), arText('ٓ'), bn(' চিহ্ন বামে হামজাহ থাকলে ৪ আলিফ টেনে পড়াকে মাদ্দে মুত্তাসিল বলে। যেমন-')],
    },
    grid(
      'p036.muttasil-words',
      3,
      [
        'جَآءَ', 'شَآءَ', 'اُولٰٓئِكَ',
        'اَوْلِيَآءَ', 'سِيْٓئَتْ', 'سُوْٓءُ',
        'حَدَآئِقَ', 'مَلٰٓئِكَةُ', 'اَشِدَّآءُ',
        'شَعَآئِرِ', 'مِنَ السَّمَآءِ', 'جَزَآؤُهٗ',
        'شُهَدَآءُ', 'اِسْرَآئِيْلَ', 'مَاشَآءَ',
        'يُرَآءُوْنَ',
      ],
      { size: 'md' },
    ),
    banner('p036.practice-title', 'পাঠ অনুশীলনী'),
    verse(
      'p036.lines',
      [
        'وَلَا تَجْهَرْ بِصَلَاتِكَ • وَرُهْبَانَهُمْ • اِنَّكَ لَا تُخْلِفُ الْمِيْعَادِ ○',
        'وَوَجَدُوْا مَا عَمِلُوْا حَاضِرًا ○ وَلَا يَظْلِمُ رَبُّكَ اَحَدًا ○ فَاَمَّا •',
        'ذٰلِكَ الْكِتٰبُ • وَاِذْ قُلْنَا لِلْمَلٰٓئِكَةِ اسْجُدُوْا • لِاٰدَمَ فَسَجَدُوْآ',
        'اِلَّآ اِبْلِيْسَ ○ قٓ • وَالْقُرْاٰنِ الْمَجِيْدِ ○ وَالصّٰٓفّٰتِ • نٓ وَالْقَلَمِ',
        'اُنْزِلَ وَمَا يَسْطُرُوْنَ ○ فَلَآ اُقْسِمُ طٰسٓمّٓ • وَرَآءَ ذٰلِكَ •',
        'فَبِاَيِّ اٰلَآءِ رَبِّكُمَا تُكَذِّبٰنِ ○ كٓهٰيٰعٓصٓ • اَيُّهَا الضَّآلُّوْنَ •',
        'فَاُولٰٓئِكَ هُمُ الْعٰدُوْنَ ○ نَجْعَلْ لَّهٗ عَيْنَيْنِ ○ وَلَلْاٰخِرَةُ •',
      ],
      '•',
    ),
  ],
};

export default page;
