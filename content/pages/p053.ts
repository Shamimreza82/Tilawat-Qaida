/**
 * Page ৪৯ (printed page ৫৩ on the scan) — দ্বাদশ পাঠ: ১১টি সূরা, continued — ikhlas, lahab, nasr, kafirun.
 * Source: DOCX page 49 / PDF page 49. Status: draft.
 * - Each surah: header (آيات count | name | ركوع count; the name is tappable), بسم الله, then the ayat as
 * -   running text (flow). One tappable item per ayah; the ayah sign with its number and any pause or ruku
 * -   sign (۝٤ؕ, ۝٧ع) is shown after it, never tapped.
 * - Ikhlas ayah 4 has its own clip (ownClips); page 42 prints the same words and keeps the shared clip.
 */
import { surahHeader, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p053',
  printedPage: 49,
  lessonId: 'lesson-12',
  status: 'draft',
  explanationAudioId: 'exp.p053',
  unresolved: ['U-049', 'U-050'],
  sections: [
    surahHeader('p053.ikhlas-head', 'اٰيَاتُهَا ٣', 'سُوْرَةُ الْاِخْلَاصِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p053.ikhlas-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p053.ikhlas',
      [
        'قُلْ هُوَ اللّٰهُ اَحَدٌ ۝١ۚ اَللّٰهُ الصَّمَدُ ۝٢ۚ لَمْ يَلِدْ وَلَمْ يُوْلَدْ ۝٣ۙ',
        'وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ ۝٤ع',
      ],
      '۝', { flow: true, ownClips: ['وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ'] },
    ),
    surahHeader('p053.lahab-head', 'اٰيَاتُهَا ٥', 'سُوْرَةُ اللَّهَبِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p053.lahab-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p053.lahab',
      [
        'تَبَّتْ يَدَا اَبِيْ لَهَبٍ وَّتَبَّ ۝١ؕ مَآ اَغْنٰى عَنْهُ مَالُهٗ وَمَا كَسَبَ ۝٢ؕ سَيَصْلٰى نَارًا',
        'ذَاتَ لَهَبٍ ۝٣ۙ وَّامْرَاَتُهٗؕ حَمَّالَةَ الْحَطَبِ ۝٤ۚ فِيْ جِيْدِهَا حَبْلٌ مِّنْ مَّسَدٍ ۝٥ع',
      ],
      '۝', { flow: true },
    ),
    surahHeader('p053.nasr-head', 'اٰيَاتُهَا ٣', 'سُوْرَةُ النَّصْرِ مَدَنِيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p053.nasr-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p053.nasr',
      [
        'اِذَا جَآءَ نَصْرُ اللّٰهِ وَالْفَتْحُ ۝١ وَرَاَيْتَ النَّاسَ يَدْخُلُوْنَ فِيْ دِيْنِ اللّٰهِ اَفْوَاجًا ۝٢',
        'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ؕ اِنَّهٗ كَانَ تَوَّابًا ۝٣ع',
      ],
      '۝', { flow: true },
    ),
    surahHeader('p053.kafirun-head', 'اٰيَاتُهَا ٦', 'سُوْرَةُ الْكٰفِرُوْنَ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p053.kafirun-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p053.kafirun',
      [
        'قُلْ يٰٓاَيُّهَا الْكٰفِرُوْنَ ۝١ لَآ اَعْبُدُ مَا تَعْبُدُوْنَ ۝٢ وَلَآ اَنْتُمْ عٰبِدُوْنَ مَآ اَعْبُدُ ۝٣ۚ',
        'وَلَآ اَنَا* عَابِدٌ مَّا عَبَدْتُّمْ ۝٤ؕ وَلَآ اَنْتُمْ عٰبِدُوْنَ مَآ اَعْبُدُ ۝٥ؕ لَكُمْ دِيْنُكُمْ وَلِيَ دِيْنِ ۝٦ع',
      ],
      '۝', { flow: true },
    ),
  ],
};

export default page;
