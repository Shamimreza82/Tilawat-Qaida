/**
 * Page ৩৩ (printed page ৩৭ on the scan) — অষ্টম পাঠ: অনুশীলনী; then নবম পাঠ (নুন সাকিন ও তানভীন) begins on the same page.
 * Source: DOCX page 33 / PDF page 33. Status: draft.
 * - The page is shared by lessons 8 and 9; it belongs to lesson 8 (lessons.json pageOwner).
 * - Tanwin drills are printed 9 to a row (3 letters × ًا ٍ ٌ); on a phone one letter per row.
 * - The book prints পাঠ অনুশীলনী beside the last drill row (يًا يٍ يٌ); here it heads the reading lines.
 */
import { arText, banner, bn, br, grid, heading, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p037',
  printedPage: 33,
  lessonId: 'lesson-08',
  status: 'draft',
  explanationAudioId: 'exp.p037',
  unresolved: ['U-028'],
  sections: [
    heading('p037.exercise-title', bn('অনুশীলনী')),
    {
      id: 'p037.questions',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('❖ ১ আলিফ মাদ কয় প্রকার ও কি কি? উদাহরণসহ বল।'), br, bn('❖ ৩ আলিফ মাদ কয় প্রকার ও কি কি? উদাহরণসহ বল।'), br, bn('❖ ৪ আলিফ মাদ কয় প্রকার ও কি কি? উদাহরণসহ বল।'), br, bn('❖ মাদ্দে এওয়াজ কাকে বলে? উদাহরণসহ বল।'), br, bn('❖ পাঠ অনুশীলনী থেকে ১, ৩ ও ৪ আলিফ মাদগুলো বের কর।')],
    },
    banner('p037.lesson9', 'নবম পাঠ'),
    banner('p037.title', 'নুন সাকিন ও তানভীনের বিবরণ'),
    {
      id: 'p037.intro',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('➤ জযম ওয়ালা নুনকে নুন সাকিন বলে।'), br, bn('➤ ২ যবর, ২ যের ও ২ পেশকে তানভীন বলে।'), br, bn('তানভীনের ভিতরে নুন সাকিন লুকিয়ে থাকে। যেমন-')],
    },
    grid(
      'p037.pairs',
      3,
      [
        'بَنْ - بًا', 'بِنْ - بٍ', 'بُنْ - بٌ',
        'جَنْ - جًا', 'جِنْ - جٍ', 'جُنْ - جٌ',
      ],
      { size: 'md' },
    ),
    grid(
      'p037.tanwin',
      3,
      [
        'بًا', 'بٍ', 'بٌ',
        'تًا', 'تٍ', 'تٌ',
        'ثًا', 'ثٍ', 'ثٌ',
        'جًا', 'جٍ', 'جٌ',
        'حًا', 'حٍ', 'حٌ',
        'خًا', 'خٍ', 'خٌ',
        'دًا', 'دٍ', 'دٌ',
        'ذًا', 'ذٍ', 'ذٌ',
        'رًا', 'رٍ', 'رٌ',
        'زًا', 'زٍ', 'زٌ',
        'سًا', 'سٍ', 'سٌ',
        'شًا', 'شٍ', 'شٌ',
        'صًا', 'صٍ', 'صٌ',
        'ضًا', 'ضٍ', 'ضٌ',
        'طًا', 'طٍ', 'طٌ',
        'ظًا', 'ظٍ', 'ظٌ',
        'عًا', 'عٍ', 'عٌ',
        'غًا', 'غٍ', 'غٌ',
        'فًا', 'فٍ', 'فٌ',
        'قًا', 'قٍ', 'قٌ',
        'كًا', 'كٍ', 'كٌ',
        'لًا', 'لٍ', 'لٌ',
        'مًا', 'مٍ', 'مٌ',
        'نًا', 'نٍ', 'نٌ',
        'وًا', 'وٍ', 'وٌ',
        'هًا', 'هٍ', 'هٌ',
        'ءًا', 'ءٍ', 'ءٌ',
        'يًا', 'يٍ', 'يٌ',
      ],
      { size: 'lg' },
    ),
    banner('p037.practice-title', 'পাঠ অনুশীলনী'),
    verse(
      'p037.lines',
      [
        'طَيْرًا • شَيْءٍ • عَيْنٌ • شَرَابًا • حَاسِدٍ • حَافِظٌ • مَالًا • دَافِقٍ • سَلٰمٌ • سُبَاتًا • شَاهِدٍ • قَوْلٌ • مَهْدًا • مُطَاعٍ',
        'شُهُودٌ • وِفَاقًا • يَوْمٍ • مُحِيطٌ • عَطَآءً • غُثَآءً • قَاسٍ • قُعُودٌ • قَيِّمَةٌ • عَشِيَّةً • تَوَّابًا ثَجَّاجًا • غَسَّاقًا',
        'فَعَّالٌ • اٰنِيَةٍ • كِذّٰبًا • وَهَّاجًا • مُسَنَّدَةٍ • مُكَرَّمَةٍ • مُطَهَّرَةٍ • مَوْضُوعَةٌ',
      ],
      '•',
    ),
  ],
};

export default page;
