/**
 * Page ৪০ (printed page ৪৪ on the scan) — একাদশ পাঠ: the 5 cases where ر is read পুর (rules 2–5) and the first 2 cases where it is read বারিক.
 * Source: DOCX page 40 / PDF page 40. Status: draft.
 * - The হরফে মুস্তা’লিয়াহ list in rule 4 is tappable letters. Words with a printed stop circle are tappable
 * -   without it. Rows of 5 are 3 + 2 on a phone, same reading order.
 */
import { arRuns, arText, bn, grid, heading, scope, stopTable } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const el_p044_pur4 = scope('p044.pur4');

const page: BookPage = {
  id: 'p044',
  printedPage: 40,
  lessonId: 'lesson-11',
  status: 'draft',
  explanationAudioId: 'exp.p044',
  unresolved: ['U-034'],
  sections: [
    {
      id: 'p044.pur2',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('২. '), arText('ر'), bn(' সাকিনের ডানে যবর অথবা পেশ থাকলে সে '), arText('ر'), bn(' পুর করে পড়তে হয়। যেমন-')],
    },
    grid(
      'p044.pur2-words',
      3,
      [
        'يَرْحَمُ', 'تُرْحَمُ', 'اَرْسَلَ',
        'تَرْمِيهِمْ', 'تُرْجَعُونَ',
      ],
      { size: 'md', rowLengths: [3, 2] },
    ),
    {
      id: 'p044.pur3',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('৩. '), arText('ر'), bn(' সাকিন তার ডানে খালি আলিফ তার ডানে যের (আরজী যের) থাকলে সে '), arText('ر'), bn(' পুর করে পড়তে হয়। যেমন-')],
    },
    grid(
      'p044.pur3-words',
      2,
      [
        'مَنِ ارْتَضٰى', 'اِنِ ارْتَبْتُمْ',
        'رَبِّ ارْجِعُونِ', 'اَمِ ارْتَابُوا',
      ],
      { size: 'md' },
    ),
    {
      id: 'p044.pur4',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('৪. '), arText('ر'), bn(' সাকিনের ডানে যের বামে একই শব্দে হরফে মুস্তা’লিয়াহ থাকলে সে '), arText('ر'), bn(' পুর করে পড়তে হয়। যেমন- (হরফে মুস্তা’লিয়াহ ৭টি '), ...arRuns(el_p044_pur4, 'ق خ غ ظ ط ض ص'), bn(')')],
    },
    grid(
      'p044.pur4-words',
      3,
      [
        'قِرْطَاسٍ', 'فِرْقَةٌ', 'مِرْصَادًا',
      ],
      { size: 'md' },
    ),
    {
      id: 'p044.pur5',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('৫. ওয়াকফের কারণে '), arText('ر'), bn(' সাকিন তার ডানে ‘ইয়া’ সাকিন ব্যতীত অন্য যে কোন হরফ সাকিন তার ডানে যবর অথবা পেশ থাকলে সে '), arText('ر'), bn(' পুর করে পড়তে হয়। যেমন-')],
    },
    stopTable(
      'p044.pur5-words',
      2,
      [
        'شَهْرٌ ○', 'لَيْلَةِ الْقَدْرِ ○',
        'وَالْفَجْرِ ○', 'لَفِي خُسْرٍ ○',
        'وَالْعَصْرِ ○',
      ],
    ),
    heading('p044.barik-title', bn('➜ ৪ অবস্থায় ‘রা’ বারিক করে পড়তে হয়।')),
    {
      id: 'p044.barik1',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('১. '), arText('ر'), bn(' এ যের থাকলে সে '), arText('ر'), bn(' বারিক করে পড়তে হয়। যেমন-')],
    },
    grid(
      'p044.barik1-words',
      3,
      [
        'رِجَالٌ', 'رِزْقًا', 'مِنْ شَرِّ',
        'اَمْرِنَا', 'جَارِيَةٌ',
      ],
      { size: 'md', rowLengths: [3, 2] },
    ),
    {
      id: 'p044.barik2',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('২. '), arText('ر'), bn(' সাকিনের ডানে যের (আসলি যের) থাকলে বামে একই শব্দে মুস্তা’লিয়ার কোন হরফ না থাকলে সে '), arText('ر'), bn(' বারিক করে পড়তে হয়। যেমন-')],
    },
    grid(
      'p044.barik2-words',
      4,
      [
        'فِرْعَوْنَ', 'مِرْفَقًا', 'اُمِرْتُ', 'وَاصْبِرْ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
