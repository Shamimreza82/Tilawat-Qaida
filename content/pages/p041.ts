/**
 * Page ৩৭ (printed page ৪১ on the scan) — নবম পাঠ: পাঠ অনুশীলনী (reading lines) and অনুশীলনী (questions).
 * Source: DOCX page 37 / PDF page 37. Status: draft.
 * - The reading lines are one running text (flow): a phrase that continues onto the next printed line is
 * -   one tappable item, e.g. جَزَآءًۢ بِمَا كَانُوا يَكْسِبُونَ. See Q-008 for a line end with no separator.
 */
import { banner, bn, br, heading, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p041',
  printedPage: 37,
  lessonId: 'lesson-09',
  status: 'draft',
  explanationAudioId: 'exp.p041',
  unresolved: ['U-033', 'Q-008'],
  sections: [
    banner('p041.practice-title', 'পাঠ অনুশীলনী'),
    verse(
      'p041.lines',
      [
        'مِنْۢ بَيْنِ الصُّلْبِ وَالتَّرَآئِبِ • جَزَآءًۢ بِمَا كَانُوا',
        'يَكْسِبُونَ • اِنَّهٗ عَلِيمٌۢ بِذَاتِ الصُّدُورِ • يَغْفِرُ',
        'لِمَنْ يَّشَآءُ وَيُعَذِّبُ مَنْ يَّشَآءُ • نُورًا نَّهْدِي بِهٖ',
        'مَنْ نَّشَآءُ • وَقَالَ نُوحٌ رَّبِّ لَا تَذَرْ عَلَى الْاَرْضِ',
        'مَثَلًا لِّبَنِيٓ اِسْرَآءِيلَ • وَاَرْسَلَ عَلَيْهِمْ طَيْرًا',
        'اَبَابِيلَ • ذٰلِكَ لِمَنْ خَشِيَ رَبَّهٗ • قَدْ اَفْلَحَ مَنْ زَكّٰهَا عَذَابًا',
        'شَدِيدًا • مِنْ وَّرَآئِهٖ • تِلْكَ عَشَرَةٌ كَامِلَةٌ',
      ],
      '•', { flow: true },
    ),
    heading('p041.exercise-title', bn('অনুশীলনী')),
    {
      id: 'p041.questions',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('❖ নুন সাকিন এবং তানভীন কাকে বলে?'), br, bn('❖ নুন সাকিন এবং তানভীন কয় প্রকারে পড়া যায়?'), br, bn('❖ ইক্বলাব কাকে বলে? ইক্বলাবের হরফ কয়টি ও কি কি? উদাহরণসহ বল।'), br, bn('❖ ইদগামে বা-গুন্নাহ কাকে বলে? ইদগামে বা-গুন্নাহ এর হরফ কয়টি ও কি কি? উদাহরণসহ বল।'), br, bn('❖ ইদগামে বেলা গুন্নাহ কাকে বলে? ইদগামে বেলা গুন্নাহর হরফ কয়টি ও কি কি? উদাহরণসহ বল।'), br, bn('❖ ইযহার কাকে বলে? ইযহারের হরফ কয়টি ও কি কি? উদাহরণসহ বল।'), br, bn('❖ ইখফা কাকে বলে? ইখফার হরফ কয়টি ও কি কি? উদাহরণসহ বল।')],
    },
  ],
};

export default page;
