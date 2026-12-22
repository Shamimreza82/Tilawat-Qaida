/**
 * Page ২১ (printed page ২৫ on the scan) — পঞ্চম পাঠ: পাঠ অনুশীলনী, অনুশীলনী; then ষষ্ঠ পাঠ (জযম) begins on the same page.
 * Source: DOCX page 21 / PDF page 21. Status: draft.
 * - The page is shared by lessons 5 and 6; it belongs to lesson 5 (lessons.json pageOwner).
 * - Practice words are printed 6 to a row; on a phone 3 to a row, same reading order.
 * - The questions are printed in two columns; they are listed left column first, then right column.
 * - Sukun drills are printed 9 to a row (3 letters × اَ اِ اُ); on a phone one letter per row.
 */
import { arText, banner, bn, br, grid, heading } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p025',
  printedPage: 21,
  lessonId: 'lesson-05',
  status: 'draft',
  explanationAudioId: 'exp.p025',
  unresolved: ['U-019'],
  sections: [
    banner('p025.practice-title', 'পাঠ অনুশীলনী'),
    grid(
      'p025.practice',
      3,
      [
        'مَا كَانَ', 'دِيْنِهٖ', 'وَاَبِيْهِ',
        'مَوَازِيْنُهٗ', 'فِيْهِمَا', 'قَالَ يٰقَوْمِ',
        'بَيْنَهُمَا', 'اٰمَنُوْ مَعَهٗ', 'زَوْجَيْنِ',
        'اَوْلٰى لَكَ', 'فَاَوْلٰى', 'خٰلٰتِكَ',
        'خَيْرَهٗ', 'وَاٰلِهٖ', 'بَيْتِهٖ',
        'وَهٰذِهٖ', 'قَوْمَهٗ', 'كَذٰلِكَ',
        'وَكُتُبِهٖ وَرُسُلِهٖ', 'قَالُوْا يٰشُعَيْبُ', 'عَالِيَهَا سَافِلَهَا',
      ],
      { size: 'md' },
    ),
    heading('p025.exercise-title', bn('অনুশীলনী')),
    {
      id: 'p025.questions',
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('◉ মাদ অর্থ কি?'),
        br, bn('◉ মাদ কাকে বলে?'),
        br, bn('◉ মাদের হরফ কয়টি ও কি কি?'),
        br, bn('◉ মাদের হরফ কিভাবে পড়তে হয়? উদাহরণসহ বল।'),
        br, bn('◉ মাদের হরকত কয়টি ও কি কি?'),
        br, bn('◉ মাদের হরকত কিভাবে পড়তে হয়? উদাহরণসহ বল'),
        br, bn('◉ লীন অর্থ কি?'),
        br, bn('◉ লীনের হরফ কয়টি ও কি কি?'),
        br, bn('◉ লীনের হরফ কিভাবে পড়তে হয়? উদাহরণসহ বল।'),
        br, bn('◉ পাঠ অনুশীলনী বানান কর'),
      ],
    },
    banner('p025.lesson6', 'ষষ্ঠ পাঠ'),
    banner('p025.sukun-title', 'জযমের বিবরণ', 'السّكوْن ( ـْ )'),
    {
      id: 'p025.sukun-intro',
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('( '), arText('ـْ'), bn(' ) উপরে মাথা বাঁকা চিহ্নটিকে জযম বলে।'),
        br, bn('জযম ওয়ালা হরফ ডান দিকের উচ্চারণের সঙ্গে একত্রে ১বার পড়তে হয়।'),
      ],
    },
    grid(
      'p025.sukun',
      3,
      [
        'اَتْ', 'اِتْ', 'اُتْ',
        'اَثْ', 'اِثْ', 'اُثْ',
        'اَحْ', 'اِحْ', 'اُحْ',
        'اَخْ', 'اِخْ', 'اُخْ',
        'اَذْ', 'اِذْ', 'اُذْ',
        'اَرْ', 'اِرْ', 'اُرْ',
        'اَزْ', 'اِزْ', 'اُزْ',
        'اَسْ', 'اِسْ', 'اُسْ',
        'اَشْ', 'اِشْ', 'اُشْ',
        'اَصْ', 'اِصْ', 'اُصْ',
        'اَضْ', 'اِضْ', 'اُضْ',
        'اَظْ', 'اِظْ', 'اُظْ',
      ],
      { size: 'lg' },
    ),
  ],
};

export default page;
