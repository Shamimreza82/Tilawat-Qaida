/**
 * Page ৩৮ (printed page ৪২ on the scan) — দশম পাঠ: মীম সাকিন — ইখফায়ে শাফাভী, ইদগামে শাফাভী, ইযহারে শাফাভী; the letters table; examples.
 * Source: DOCX page 38 / PDF page 38. Status: draft.
 * - In the table the single letters ب and م are tappable; the Arabic comma between them is shown only.
 * - Examples are printed 3 to a row; on a phone 2 to a row, same reading order.
 */
import { arRuns, arText, banner, bn, br, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage, Run, TableSection } from '@/types/content';

const tEl = scope('p042.letters');
const tap = (t: string): Run => {
  const e = tEl(t);
  return { ar: e.ar, el: e };
};
/** The printed table: name | count | letters (Bengali table, laid out left to right). */
const letters: TableSection = {
  id: 'p042.letters',
  kind: 'table',
  widths: [3, 1, 3],
  rows: [
    { id: 'p042.letters.r1', cells: [[bn('১. ইখফায়ে শাফাভীর হরফ')], [bn('১টি')], [tap('ب')]] },
    { id: 'p042.letters.r2', cells: [[bn('২. ইদগামে শাফাভীর হরফ')], [bn('১টি')], [tap('م')]] },
    {
      id: 'p042.letters.r3',
      cells: [[bn('৩. ইযহারে শাফাভীর হরফ')], [bn('২৬টি')], [tap('ب'), arText('،'), tap('م'), bn(' ব্যতীত অবশিষ্ট ২৬ হরফ')]],
    },
  ],
};
const el_p042_ikhfa = scope('p042.ikhfa');
const el_p042_idgham = scope('p042.idgham');

const page: BookPage = {
  id: 'p042',
  printedPage: 38,
  lessonId: 'lesson-10',
  status: 'draft',
  explanationAudioId: 'exp.p042',
  unresolved: [],
  sections: [
    banner('p042.lesson', 'দশম পাঠ'),
    banner('p042.title', 'মীম সাকিনের বিবরণ'),
    {
      id: 'p042.intro',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('✹ জযম ওয়ালা মীমকে মীম সাকিন বলে'), br, bn('✹ মীম সাকিন ৩ প্রকারে পড়তে হয়')],
    },
    {
      id: 'p042.kinds',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('➜ ইখফায়ে শাফাভী, '), arText('اخفاء شفوي'), br, bn('➜ ইদগামে শাফাভী, '), arText('ادغام شفوي'), br, bn('➜ ইযহারে শাফাভী '), arText('اظهار شفوي')],
    },
    letters,
    heading('p042.ikhfa-title', bn('➜ ইখফায়ে শাফাভী :')),
    {
      id: 'p042.ikhfa',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ ইখফায়ে শাফাভীর হরফ ১টি '), ...arRuns(el_p042_ikhfa, 'ب'), br, bn('◖ মীম সাকিনের বামে '), arText('ب'), bn(' থাকলে মীম সাকিনকে গুন্নাহসহ পড়াকে ইখফায়ে শাফাভী বলে। যেমন-')],
    },
    grid(
      'p042.ikhfa-words',
      2,
      [
        'تَرْمِيهِمْ بِحِجَارَةٍ', 'عَلَيْهِمْ بِمُصَيْطِرٍ',
        'لَهُمْ بِالْخَيْرِ', 'رَبَّهُمْ بِالْغَيْبِ',
        'وَمَا هُمْ بِمُؤْمِنِينَ', 'يَعْتَصِمْ بِاللّٰهِ',
      ],
      { size: 'md' },
    ),
    heading('p042.idgham-title', bn('➜ ইদগামে শাফাভী :')),
    {
      id: 'p042.idgham',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ ইদগামে শাফাভীর হরফ ১টি '), ...arRuns(el_p042_idgham, 'م'), br, bn('◖ মীম সাকিনের বামে '), arText('م'), bn(' থাকলে দ্বিতীয় মীমে তাশদীদ দিয়ে গুন্নাহসহ মিলিয়ে পড়াকে ইদগামে শাফাভী বলে। যেমন-')],
    },
    grid(
      'p042.idgham-words',
      2,
      [
        'لَهُمْ مَّا يَشَآءُ', 'وَاٰمَنَهُمْ مِّنْ خَوْفٍ',
        'عَلَيْهِمْ مُّؤْصَدَةٌ', 'عَلَيْهِمْ مَّطَرًا',
        'اِلَيْكُمْ مُّرْسَلُونَ', 'وَهُمْ مُّهْتَدُونَ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
