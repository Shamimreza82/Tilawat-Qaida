/**
 * Page ৩৫ (printed page ৩৯ on the scan) — নবম পাঠ: ইযহারে মুতলাক্ব, ইদগামে বেলা গুন্নাহ, ইযহার with examples.
 * Source: DOCX page 35 / PDF page 35. Status: draft.
 * - Examples are printed 4 to a row; on a phone 2 to a row, same reading order.
 */
import { arRuns, bn, br, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const el_p039_bila_ghunnah = scope('p039.bila-ghunnah');
const el_p039_izhar = scope('p039.izhar');

const page: BookPage = {
  id: 'p039',
  printedPage: 35,
  lessonId: 'lesson-09',
  status: 'draft',
  explanationAudioId: 'exp.p039',
  unresolved: [],
  sections: [
    heading('p039.mutlaq-title', bn('নিচের ৪টি শব্দে ইদগামে বাগুন্নাহ হয় না (ইযহারে মুতলাক্ব)')),
    grid(
      'p039.mutlaq-words',
      4,
      [
        'قِنْوَانٌ', 'صِنْوَانٌ', 'بُنْيَانٌ', 'دُنْيَا',
      ],
      { size: 'md' },
    ),
    {
      id: 'p039.mutlaq',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('ইযহারে মুতলাক্ব : একই শব্দে নুন সাকিনের বামে বাগুন্নাহর হরফ থাকলে গুন্নাহ ছাড়া পড়াকে ইযহারে মুতলাক্ব বলে।')],
    },
    heading('p039.bila-ghunnah-title', bn('➜ ইদগামে বেলা গুন্নাহ:')),
    {
      id: 'p039.bila-ghunnah',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ ইদগামে বেলা গুন্নাহ অর্থ গুন্নাহ ছাড়া মিলিয়ে পড়া'), br, bn('◖ ইদগামে বেলা গুন্নাহর হরফ ২টি : '), ...arRuns(el_p039_bila_ghunnah, 'ر ل'), br, bn('◖ নুন সাকিন অথবা তানভীনের বামে ইদগামে বেলা গুন্নাহর ২ হরফের যে কোন ১ হরফ থাকলে বেলা গুন্নাহর হরফকে তাশদীদ দিয়ে গুন্নাহ ছাড়া মিলিয়ে পড়াকে ইদগামে বেলা গুন্নাহ বলে। যেমন-')],
    },
    grid(
      'p039.bila-ghunnah-words',
      2,
      [
        'مِنْ رَّبِّكَ', 'غَفُورًا رَّحِيمًا',
        'رَحْمَةٌ لِّلْعٰلَمِينَ', 'اِنْ لَّكُمْ',
        'رِزْقًا لَّكُمْ', 'يَكُنْ لَّهٗ',
        'عَزِيزٌ رَّحِيمٌ', 'مِنْ رَّحْمَةٍ',
      ],
      { size: 'md' },
    ),
    heading('p039.izhar-title', bn('➜ ইযহার :')),
    {
      id: 'p039.izhar',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ অর্থ স্পষ্ট করে পড়া।'), br, bn('◖ ইযহারের হরফ ৬টি : '), ...arRuns(el_p039_izhar, 'ء ه ع ح غ خ'), br, bn('◖ নুন সাকিন অথবা তানভীনের বামে ইযহারের ৬ হরফের যে কোন এক হরফ থাকলে নুন সাকিন এবং তানভীনকে গুন্নাহ ছাড়া স্পষ্ট করে পড়াকে ইযহার বলে (একে ইযহারে হালকীও বলে)। যেমন-')],
    },
    grid(
      'p039.izhar-words',
      2,
      [
        'عَنْهُ', 'وَانْحَرْ',
        'مِنْ غَيْرِ', 'مِنْ خَوْفٍ',
        'فَلَا تَنْهَرْ', 'اَجْرٌ غَيْرُ',
        'مِنْ اَجْلِ', 'يَنْعِقُ',
        'عَلِيمٌ خَبِيرٌ', 'شَيْءٍ عِلْمًا',
        'مَآءً غَدَقًا', 'عَزِيزٌ حَكِيمٌ',
        'عَلِيًّا حَكِيمًا', 'وَجَنّٰتٍ اَلْفَافًا',
        'لَطِيفًا خَبِيرًا', 'وَلِيٌّ حَمِيمٌ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
