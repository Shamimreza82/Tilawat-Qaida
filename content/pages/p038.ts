/**
 * Page ৩৪ (printed page ৩৮ on the scan) — নবম পাঠ: the 4 ways of reading নুন সাকিন and তানভীন; ইক্বলাব and ইদগামে বা-গুন্নাহ with examples.
 * Source: DOCX page 34 / PDF page 34. Status: draft.
 * - Letter lists (ي م و ن …) are tappable letters; other Arabic inside Bengali lines (اقلاب …) is display only.
 * - Examples are printed 4 to a row; on a phone 2 to a row, same reading order.
 */
import { arRuns, arText, bn, br, grid, heading, scope } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const el_p038_letters = scope('p038.letters');
const el_p038_iqlab = scope('p038.iqlab');
const el_p038_ba_ghunnah = scope('p038.ba-ghunnah');

const page: BookPage = {
  id: 'p038',
  printedPage: 34,
  lessonId: 'lesson-09',
  status: 'draft',
  explanationAudioId: 'exp.p038',
  unresolved: ['U-029', 'U-030'],
  sections: [
    heading('p038.kinds', bn('নুন সাকিন এবং তানভীন ৪ প্রকারে পড়তে হয়')),
    {
      id: 'p038.kinds-list',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('➜ ইক্বলাব '), arText('اقلاب'), bn(' পরিবর্তন করা'), br, bn('➜ ইদগাম '), arText('ادغام'), bn(' মিলানো'), br, bn('➜ ইযহার '), arText('اظهار'), bn(' স্পষ্ট করা'), br, bn('➜ ইখফা '), arText('اخفاء'), bn(' গোপন করা')],
    },
    {
      id: 'p038.letters',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('➜ ইক্বলাবের হরফ ১টি '), ...arRuns(el_p038_letters, 'ب'), br, bn('➜ ইদগামের হরফ ৬টি '), ...arRuns(el_p038_letters, 'ي ر م ل و ن'), bn(' = '), arText('يَرْمَلُونَ'), br, bn('ইদগাম ২ প্রকার :'), br, bn('১. ইদগামে বা-গুন্নাহ, ২. ইদগামে বেলা গুন্নাহ'), br, bn('◖ ইদগামে বা-গুন্নাহর হরফ ৪টি : '), ...arRuns(el_p038_letters, 'ي م و ن'), br, bn('◖ ইদগামে বেলা গুন্নাহর হরফ ২টি : '), ...arRuns(el_p038_letters, 'ر ل'), br, bn('➜ ইযহারের হরফ ৬টি : '), ...arRuns(el_p038_letters, 'ء ه ع ح غ خ'), br, bn('➜ ইখফার হরফ ১৫টি : '), ...arRuns(el_p038_letters, 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك')],
    },
    heading('p038.iqlab-title', bn('➜ ইক্বলাব :')),
    {
      id: 'p038.iqlab',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ ইক্বলাব অর্থ পরিবর্তন করে পড়া'), br, bn('◖ ইক্বলাবের হরফ ১টি : '), ...arRuns(el_p038_iqlab, 'ب'), br, bn('◖ নুন সাকিন অথবা তানভীনের বামে ইক্বলাবের হরফ '), arText('ب'), bn(' থাকলে, নুন সাকিন এবং তানভীনকে '), arText('م'), bn(' দ্বারা পরিবর্তন করে গুন্নাহসহ পড়াকে ইক্বলাব বলে। যেমন-')],
    },
    grid(
      'p038.iqlab-words',
      2,
      [
        'مِنْۢ بَعْدِ', 'خَبِيرًۢا بَصِيرًا',
        'حَدِيثٍۢ بَعْدَهٗ', 'ضَلٰلٍۢ بَعِيدٍ',
        'لَيُنْۢبَذَنَّ', 'اِذِ انْۢبَعَثَ',
        'بِذَنْۢبِهِمْ', 'سَمِيعًۢا بَصِيرًا',
        'رَجْعٌۢ بَعِيدٌ', 'مَكَانٍۢ بَعِيدٍ',
        'مِنْۢ بَاْسٍ', 'وَاقِعٌۢ بِهِمْ',
      ],
      { size: 'md' },
    ),
    heading('p038.ba-ghunnah-title', bn('➜ ইদগামে বা-গুন্নাহ')),
    {
      id: 'p038.ba-ghunnah',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ ইদগামে বা-গুন্নাহ অর্থ গুন্নাহর সহিত মিলিয়ে পড়া।'), br, bn('◖ ইদগামে বা-গুন্নাহর হরফ ৪টি : '), ...arRuns(el_p038_ba_ghunnah, 'ي م و ن'), br, bn('◖ নুন সাকিন অথবা তানভীনের বামে ইদগামে বা-গুন্নাহর ৪ হরফের যে কোন ১ হরফ থাকলে বা-গুন্নাহর হরফকে তাশদীদ দিয়ে গুন্নাহসহ মিলিয়ে পড়াকে ইদগামে বা-গুন্নাহ বলে। যেমন-')],
    },
    grid(
      'p038.ba-ghunnah-words',
      2,
      [
        'حَبْلٌ مِّنْ مَّسَدٍ', 'لَهَبٍ وَّتَبَّ',
        'مَنْ يَّشَآءُ', 'فَمَنْ يَّنْكُثْ',
        'سَنَةً يَّتِيهُونَ', 'جَنّٰتٍ وَّعُيُونٍ',
        'اِلٰى شَيْءٍ نُّكُرٍ', 'مَنْ يَّفْعَلْ',
        'صِرَاطًا مُّسْتَقِيمًا', 'قَوْمٌ يَّعْلَمُونَ',
        'مِنْ نِّعْمَةٍ', 'نُورًا نَّهْدِي',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
