/**
 * Page ৩১ (printed page ৩৫ on the scan) — অষ্টম পাঠ: মাদ্দে লাযিম (হারফী মুখাফফাফ, হারফী মুছাক্কাল, কালমী মুখাফফাফ, কালমী মুছাক্কাল).
 * Source: DOCX page 31 / PDF page 31. Status: draft.
 * - The madd sign ٓ inside the definitions is shown as printed (display only).
 * - آٰلْـٰٔنَ is printed beside its definition; here it follows it. Words: 2 to a row on a phone (printed 4).
 */
import { arText, bn, grid, heading } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p035',
  printedPage: 31,
  lessonId: 'lesson-08',
  status: 'draft',
  explanationAudioId: 'exp.p035',
  unresolved: ['U-026'],
  sections: [
    heading('p035.hm-title', bn('◉ মাদ্দে লাযিম হারফী মুখাফফাফ :')),
    {
      id: 'p035.hm',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('হরফের উপর মোটা '), arText('ٓ'), bn(' চিহ্ন বামে তাশদীদ না থাকলে হরফের নাম ৪ আলিফ টেনে পড়াকে মাদ্দে লাযিম হারফী মুখাফফাফ বলে। যেমন-')],
    },
    grid(
      'p035.hm-words',
      4,
      [
        'قٓ', 'نٓ', 'صٓ', 'حٰمٓ',
        'طٰسٓ', 'يٰسٓ', 'كٓهٰيٰعٓصٓ',
      ],
      { size: 'lg', rowLengths: [4, 3] },
    ),
    heading('p035.hth-title', bn('◉ মাদ্দে লাযিম হারফী মুছাক্কাল :')),
    {
      id: 'p035.hth',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('হরফের উপর মোটা '), arText('ٓ'), bn(' চিহ্ন বামে তাশদীদ থাকলে হরফের নাম ৪ আলিফ টেনে পড়াকে মাদ্দে লাযিম হারফী মুছাক্কাল বলে। যেমন-')],
    },
    grid(
      'p035.hth-words',
      4,
      [
        'الٓمّٓ', 'الٓمّٓصٓ', 'الٓمّٓرٰ', 'طٰسٓمّٓ',
      ],
      { size: 'lg' },
    ),
    heading('p035.km-title', bn('◉ মাদ্দে লাযিম কালমী মুখাফফাফ :')),
    {
      id: 'p035.km',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('কালিমায় মাদের হরকতের উপর মোটা '), arText('ٓ'), bn(' চিহ্ন বামে জযম থাকলে ৪ আলিফ টেনে পড়াকে মাদ্দে লাযিম কালমী মুখাফফাফ বলে। যেমন-')],
    },
    grid(
      'p035.km-word',
      1,
      [
        'آٰلْـٰٔنَ',
      ],
      { size: 'lg' },
    ),
    {
      id: 'p035.km-note',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('বি: দ্র: সম্পূর্ণ কুরআন মাজীদের মধ্যে এই ১টি শব্দ ২ জায়গায় রয়েছে।')],
    },
    heading('p035.kth-title', bn('◉ মাদ্দে লাযিম কালমী মুছাক্কাল :')),
    {
      id: 'p035.kth',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('কালিমায় মাদের হরফ ও মাদের হরকতের উপর মোটা '), arText('ٓ'), bn(' চিহ্ন বামে তাশদীদ থাকলে ৪ আলিফ টেনে পড়াকে মাদ্দে লাযিম কালমী মুছাক্কাল বলে। যেমন-')],
    },
    grid(
      'p035.kth-words',
      2,
      [
        'حَآجَّةُ', 'دَآبَّةٍ',
        'صَآخَّةُ', 'لَضَآلُّوْنَ',
        'طَآمَّةُ', 'اَلْحَآقَّةُ',
        'مَاالْحَآقَّةُ', 'لَرَآدُّكَ',
        'وَلَا تَحٰٓضُّوْنَ', 'تَاْمُرُوْٓنِّيْ',
        'اَتُحَآجُّوْٓنِّيْ', 'وَلَا الضَّآلِّيْنَ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
