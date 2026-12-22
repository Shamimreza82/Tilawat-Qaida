/**
 * Page ৫০ (printed page ৫৪ on the scan) — দ্বাদশ পাঠ: ১১টি সূরা, continued — kawthar, maun, quraysh, fil.
 * Source: DOCX page 50 / PDF page 50. Status: draft.
 * - Each surah: header (آيات count | name | ركوع count; the name is tappable), بسم الله, then the ayat as
 * -   running text (flow). One tappable item per ayah; the ayah sign with its number and any pause or ruku
 * -   sign (۝٤ؕ, ۝٧ع) is shown after it, never tapped.
 * - Kawthar ayah 1 has its own clip (ownClips); page 44 prints the same words and keeps the shared clip.
 */
import { surahHeader, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p054',
  printedPage: 50,
  lessonId: 'lesson-12',
  status: 'draft',
  explanationAudioId: 'exp.p054',
  unresolved: ['U-051', 'U-052', 'U-053'],
  sections: [
    surahHeader('p054.kawthar-head', 'اٰيَاتُهَا ٣', 'سُوْرَةُ الْكَوْثَرِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p054.kawthar-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p054.kawthar',
      [
        'اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ ۝١ؕ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝٢ؕ اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ ۝٣ع',
      ],
      '۝', { flow: true, ownClips: ['اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ'] },
    ),
    surahHeader('p054.maun-head', 'اٰيَاتُهَا ٧', 'سُوْرَةُ الْمَاعُوْنِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p054.maun-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p054.maun',
      [
        'اَرَاَيْتَ الَّذِيْ يُكَذِّبُ بِالدِّيْنِ ۝١ؕ فَذٰلِكَ الَّذِيْ يَدُعُّ الْيَتِيْمَ ۝٢ وَلَا يَحُضُّ',
        'عَلٰى طَعَامِ الْمِسْكِيْنِ ۝٣ؕ فَوَيْلٌ لِّلْمُصَلِّيْنَ ۝٤ الَّذِيْنَ هُمْ عَنْ صَلَاتِهِمْ سَاهُوْنَ ۝٥',
        'الَّذِيْنَ هُمْ يُرَآءُوْنَ ۝٦ وَيَمْنَعُوْنَ الْمَاعُوْنَ ۝٧ع',
      ],
      '۝', { flow: true },
    ),
    surahHeader('p054.quraysh-head', 'اٰيَاتُهَا ٣', 'سُوْرَةُ قُرَيْشٍ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p054.quraysh-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p054.quraysh',
      [
        'لِاِيْلٰفِ قُرَيْشٍ ۝١ اٖلٰفِهِمْ رِحْلَةَ الشِّتَآءِ وَالصَّيْفِ ۝٢ۚ فَلْيَعْبُدُوْا',
        'رَبَّ هٰذَا الْبَيْتِ ۝٣ الَّذِيْ اَطْعَمَهُمْ مِّنْ جُوْعٍ ۙ وَّاٰمَنَهُمْ مِّنْ خَوْفٍ ۝٤ع',
      ],
      '۝', { flow: true },
    ),
    surahHeader('p054.fil-head', 'اٰيَاتُهَا ٥', 'سُوْرَةُ الْفِيْلِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p054.fil-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p054.fil',
      [
        'اَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِاَصْحٰبِ الْفِيْلِ ۝١ؕ اَلَمْ يَجْعَلْ كَيْدَهُمْ فِيْ تَضْلِيْلٍ ۝٢ وَاَرْسَلَ',
        'عَلَيْهِمْ طَيْرًا اَبَابِيْلَ ۝٣ تَرْمِيْهِمْ بِحِجَارَةٍ مِّنْ سِجِّيْلٍ ۝٤ فَجَعَلَهُمْ كَعَصْفٍ مَّاْكُوْلٍ ۝٥ع',
      ],
      '۝', { flow: true },
    ),
  ],
};

export default page;
