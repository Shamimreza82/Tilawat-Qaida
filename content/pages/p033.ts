/**
 * Page ২৯ (printed page ৩৩ on the scan) — অষ্টম পাঠ: মাদ্দে বদল, মাদ্দে লীন, stopping on round ة, মাদ্দে এওয়াজ.
 * Source: DOCX page 29 / PDF page 29. Status: draft.
 * - Words printed with a stop circle (نَوْمُ ○) are tappable without the circle, which is shown beside
 * -   them as printed (stopTable); the recording is read with the stop.
 */
import { arText, bn, grid, heading, stopTable } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p033',
  printedPage: 29,
  lessonId: 'lesson-08',
  status: 'draft',
  explanationAudioId: 'exp.p033',
  unresolved: ['U-024'],
  sections: [
    heading('p033.badal-title', bn('◉ মাদ্দে বদল :')),
    {
      id: 'p033.badal',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('হামজায় ১ আলিফ টেনে যে মাদ পড়া হয় তাকে মাদ্দে বদল বলে। যেমন-')],
    },
    grid(
      'p033.badal-words',
      4,
      [
        'ءٰ ءٖ ءٗ', 'اٰمَنَ', 'اُوْمِنَ', 'اِيْمَانًا',
      ],
      { size: 'md' },
    ),
    grid(
      'p033.badal-phrases',
      2,
      [
        'وَلَلْاٰخِرَةُ', 'وَالْاُوْلٰى',
        'اُوْتُوا الْكِتٰبَ', 'اٰيَةُ الْكُبْرٰى',
      ],
      { size: 'md' },
    ),
    heading('p033.lin-title', bn('◉ মাদ্দে লীন :')),
    {
      id: 'p033.lin',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('লীনের হরফের বামের হরফে ওয়াকফ করলে ১ আলিফ টেনে পড়াকে মাদ্দে লীন বলে। যেমন-')],
    },
    stopTable(
      'p033.lin-words',
      3,
      [
        'نَوْمُ ○', 'خَوْفِ ○', 'بَيْتِ ○',
        'صَيْفِ ○', 'قُرَيْشِ ○', 'لَيْلِ ○',
        'وَاخْشَوْنِ ○', 'نَجْدَيْنِ ○', 'عَيْنَيْنِ ○',
        'وَشَفَتَيْنِ ○',
      ],
    ),
    {
      id: 'p033.sakin',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('১ যবর, ১ যের, ১ পেশ, ২ যের, ২ পেশ, খাড়া যের ও উল্টা পেশে ওয়াকফ করলে সাকিন করে পড়তে হয়।')],
    },
    {
      id: 'p033.ta',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◉ গোল '), arText('ة'), bn(' এ ওয়াকফ করলে '), arText('ة'), bn(' কে '), arText('ه'), bn(' সাকিন করে পড়তে হয়।')],
    },
    stopTable(
      'p033.ta-words',
      2,
      [
        'اَلْقَارِعَةُ ○', 'مَاالْعَقَبَةُ ○',
        'مَاالْقَارِعَةُ ○', 'فَكُّ رَقَبَةٍ ○',
      ],
    ),
    heading('p033.iwad-title', bn('◉ মাদ্দে এওয়াজ (বিশেষ ১ আলিফ মাদ) :')),
    {
      id: 'p033.iwad',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('২ যবরের বামে ওয়াকফ করলে গোল '), arText('ة'), bn(' না থাকলে ১ যবর বাদ দিয়ে ১ আলিফ টেনে পড়াকে মাদ্দে এওয়াজ বলে। যেমন-')],
    },
    stopTable(
      'p033.iwad-words',
      2,
      [
        'اَفْوَاجًا ○', 'تَوَّابًا ○',
        'كَرِيْمًا ○', 'مُسَمًّى ○',
      ],
    ),
  ],
};

export default page;
