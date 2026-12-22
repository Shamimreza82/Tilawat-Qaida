/**
 * Page ৪৬ (printed page ৫০ on the scan) — সালাতের দু‘আসমূহ: তাকবীরে তাহরীমাহ্, ছানা, রুকু and সিজদার তাসবীহ্ and the duas between, with meanings.
 * Source: DOCX page 46 / PDF page 46. Status: draft.
 * - Each dua is one tappable item; ছানা is two, one per printed line (its meaning box sits between them in the
 * -   source, so the joined text cannot be checked). Its meaning follows as printed.
 */
import { banner, bn, br, heading, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p050',
  printedPage: 46,
  lessonId: 'salat-duas',
  status: 'draft',
  explanationAudioId: 'exp.p050',
  unresolved: ['Q-006', 'U-044'],
  sections: [
    banner('p050.title', 'সালাতের দু‘আসমূহ'),
    heading('p050.takbir-title', bn('তাকবীরে তাহরীমাহ্')),
    verse(
      'p050.takbir',
      [
        'اَللّٰهُ اَكْبَرُ ○',
      ],
      '○',
    ),
    {
      id: 'p050.takbir-meaning',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('অর্থ : '), bn('আল্লাহ সর্বশ্রেষ্ঠ')],
    },
    heading('p050.thana-title', bn('ছানা')),
    verse(
      'p050.thana',
      [
        'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ',
        'اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَآ اِلٰهَ غَيْرُكَ ○',
      ],
      '○',
    ),
    {
      id: 'p050.thana-meaning',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('অর্থ : '), bn('সমস্ত প্রশংসা শুধু আপনারই জন্য।'), br, bn('কতই না বরকতময় আপনার নাম!'), br, bn('আপনার মর্যাদা সর্বোচ্চ স্থানে।'), br, bn('আপনি ব্যতীত আর কোন ইলাহ্ নেই।')],
    },
    heading('p050.ruku-title', bn('রুকুর তাসবীহ্')),
    verse(
      'p050.ruku',
      [
        'سُبْحَانَ رَبِّيَ الْعَظِيْمِ ○',
      ],
      '○',
    ),
    {
      id: 'p050.ruku-meaning',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('অর্থ : '), bn('আমার মহান পালনকর্তা পবিত্র')],
    },
    heading('p050.rising-title', bn('রুকু হতে উঠার দু‘আ')),
    verse(
      'p050.rising',
      [
        'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهٗ ○',
      ],
      '○',
    ),
    {
      id: 'p050.rising-meaning',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('অর্থ : '), bn('আল্লাহ প্রশংসাকারীর প্রশংসা শোনেন')],
    },
    heading('p050.standing-title', bn('রুকু হতে উঠার পর সোজা হয়ে দাঁড়িয়ে দু‘আ')),
    verse(
      'p050.standing',
      [
        'رَبَّنَا لَكَ الْحَمْدُ ○',
      ],
      '○',
    ),
    {
      id: 'p050.standing-meaning',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('অর্থ : '), bn('হে আমার রব! আপনার জন্যই সকল প্রশংসা')],
    },
    heading('p050.sajda-title', bn('সিজদার তাসবীহ্')),
    verse(
      'p050.sajda',
      [
        'سُبْحَانَ رَبِّيَ الْاَعْلٰى ○',
      ],
      '○',
    ),
    {
      id: 'p050.sajda-meaning',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('অর্থ : '), bn('আমার মহান পালনকর্তা পবিত্র')],
    },
    heading('p050.jalsa-title', bn('দুই সিজদার মাঝখানের দু‘আ')),
    verse(
      'p050.jalsa',
      [
        'رَبِّ اغْفِرْ لِيْ ○',
      ],
      '○',
    ),
    {
      id: 'p050.jalsa-meaning',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('অর্থ : '), bn('হে আমার রব! আমাকে ক্ষমা করো')],
    },
  ],
};

export default page;
