/**
 * Page ২৬ (printed page ৩০ on the scan) — সপ্তম পাঠ: how to read اَللّٰهُ — পুর (heavy) and বারিক (light), with examples; reading lines.
 * Source: DOCX page 26 / PDF page 26. Status: draft.
 * - Examples are printed 5 to a row; on a phone 2 to a row, same reading order.
 * - The reading lines keep the printed ◆ separators; each segment is one tappable item.
 */
import { banner, bn, br, grid, heading, scope, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const TITLE = 'p030.title';
const allah = scope(TITLE)('اَللّٰهُ');
const INTRO = 'p030.intro';
const allah2 = scope(INTRO)('اَللّٰهُ');

const page: BookPage = {
  id: 'p030',
  printedPage: 26,
  lessonId: 'lesson-07',
  status: 'draft',
  explanationAudioId: 'exp.p030',
  unresolved: ['U-021'],
  sections: [
    heading(TITLE, { ar: allah.ar, el: allah }, bn(' (আল্লাহ) শব্দ পড়ার নিয়ম')),
    {
      id: INTRO,
      kind: 'paragraph',
      style: 'plain',
      runs: [
        { ar: allah2.ar, el: allah2 }, bn(' (আল্লাহ) শব্দ ২ প্রকারে পড়তে হয়'),
        br, bn('১. পুর (মোটা)    ২. বারিক (পাতলা)'),
      ],
    },
    {
      id: 'p030.pur-rule',
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('➤ পুর (মোটা) আল্লাহ শব্দের তাশদীদের ডানে যখন যবর অথবা পেশ হয়, আল্লাহ শব্দের লামকে তখন পুর (মোটা) করে পড়তে হয়। যেমন-'),
      ],
    },
    grid(
      'p030.pur',
      2,
      [
        'اَللّٰهُ اَكْبَرُ', 'رَسُوْلُ اللّٰهِ',
        'وَمَا اللّٰهُ', 'اَسْتَغْفِرُ اللّٰهَ',
        'قُلْ هُوَ اللّٰهُ',
      ],
      { size: 'md' },
    ),
    {
      id: 'p030.barik-rule',
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('➤ বারিক (পাতলা) আল্লাহ শব্দের তাশদীদের ডানে যখন যের হয়, আল্লাহ শব্দের লামকে তখন বারিক (পাতলা) করে পড়তে হয়। যেমন-'),
      ],
    },
    grid(
      'p030.barik',
      2,
      [
        'اَعُوْذُ بِاللّٰهِ', 'بِسْمِ اللّٰهِ',
        'اَلْحَمْدُ لِلّٰهِ', 'اِنَّا لِلّٰهِ',
        'فِيْ دِيْنِ اللّٰهِ',
      ],
      { size: 'md' },
    ),
    banner('p030.practice-title', 'পাঠ অনুশীলনী'),
    verse(
      'p030.lines',
      [
        'فَاِنَّ الْجَنَّةَ ◆ فَمَهِّلِ الْكٰفِرِيْنَ ◆ هُمُ الْبَيِّنَةُ ◆ وَالنّٰزِعٰتِ ◆ وَالنّٰشِطٰتِ ◆',
        'وَالسّٰبِحٰتِ ◆ فَالسّٰبِقٰتِ ◆ فَالْمُدَبِّرٰتِ ◆ لِحُبِّ الْخَيْرِ ◆ وَالتِّيْنِ وَالزَّيْتُوْنِ ◆',
        'وَتُحِبُّوْنَ الْمَالَ ◆ لَكُمْ دِيْنُكُمْ وَلِيَ دِيْنِ ◆ اِلَّا الَّذِيْنَ اٰمَنُوْا وَعَمِلُوا الصّٰلِحٰتِ ◆',
        'وَكَانَ اللّٰهُ ◆ وَبِنِعْمَةِ اللّٰهِ ◆ بِنَصْرِ اللّٰهِ ◆ اِنَّا لِلّٰهِ ◆ اِنَّ اَجَلَ اللّٰهِ ◆ وَلَذِكْرُ اللّٰهِ ◆ فَضْلُ اللّٰهِ ◆',
        'بِالْخُنَّسِ الْجَوَارِ الْكُنَّسِ ◆ لَفِيْ عِلِّيِّيْنَ ◆ يَشْهَدُهُ الْمُقَرَّبُوْنَ ◆ ثُمَّ شَقَقْنَا الْاَرْضَ ◆',
        'لَا يَتَكَلَّمُوْنَ ◆ فَاَخَذَهُ اللّٰهُ نَكَالَ الْاٰخِرَةِ وَالْاُوْلٰى ◆ ثُمَّ السَّبِيْلَ يَسَّرَهُ ◆',
        'رَبِّ السَّمٰوٰتِ وَالْاَرْضِ وَمَا بَيْنَهُمَا الرَّحْمٰنِ ◆ اَوْ يَذَّكَّرُ ◆ يَوْمَ يَقُوْمُ الرُّوْحُ ◆',
      ],
      '◆',
    ),
  ],
};

export default page;
