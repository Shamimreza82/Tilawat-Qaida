/**
 * Page ৪৮ (printed page ৫২ on the scan) — দ্বাদশ পাঠ: ১১টি সূরা — fatiha, nas, falaq.
 * Source: DOCX page 48 / PDF page 48. Status: draft.
 * - Each surah: header (آيات count | name | ركوع count; the name is tappable), بسم الله, then the ayat as
 * -   running text (flow). One tappable item per ayah; the ayah sign with its number and any pause or ruku
 * -   sign (۝٤ؕ, ۝٧ع) is shown after it, never tapped.
 * - Fatiha ayah 6 has its own clip (ownClips); page 44 prints the same words and keeps the shared clip.
 */
import { banner, bn, heading, surahHeader, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p052',
  printedPage: 48,
  lessonId: 'lesson-12',
  status: 'draft',
  explanationAudioId: 'exp.p052',
  unresolved: ['U-047', 'U-048'],
  sections: [
    banner('p052.lesson', 'দ্বাদশ পাঠ'),
    heading('p052.title', bn('১১টি সূরা')),
    surahHeader('p052.fatiha-head', 'اٰيَاتُهَا ٧', 'سُوْرَةُ الْفَاتِحَةِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p052.fatiha',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ۝١',
        'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ ۝٢ الرَّحْمٰنِ الرَّحِيْمِ ۝٣ مٰلِكِ يَوْمِ الدِّيْنِ ۝٤ؕ',
        'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ ۝٥ؕ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ۝٦ صِرَاطَ الَّذِيْنَ',
        'اَنْعَمْتَ عَلَيْهِمْ ۙ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّآلِّيْنَ ۝٧ع',
      ],
      '۝', { flow: true, ownClips: ['اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ'] },
    ),
    surahHeader('p052.nas-head', 'اٰيَاتُهَا ٦', 'سُوْرَةُ النَّاسِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p052.nas-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p052.nas',
      [
        'قُلْ اَعُوْذُ بِرَبِّ النَّاسِ ۝١ مَلِكِ النَّاسِ ۝٢ اِلٰهِ النَّاسِ ۝٣ مِنْ شَرِّ الْوَسْوَاسِۙ',
        'الْخَنَّاسِ ۝٤ الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِ ۝٥ مِنَ الْجِنَّةِ وَالنَّاسِ ۝٦ع',
      ],
      '۝', { flow: true },
    ),
    surahHeader('p052.falaq-head', 'اٰيَاتُهَا ٥', 'سُوْرَةُ الْفَلَقِ مَكِّيَّةٌ', 'رُكُوْعُهَا ١'),
    verse(
      'p052.falaq-bismillah',
      [
        'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      ],
      '○',
    ),
    verse(
      'p052.falaq',
      [
        'قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِ ۝١ مِنْ شَرِّ مَا خَلَقَ ۝٢ وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَ ۝٣',
        'وَمِنْ شَرِّ النَّفّٰثٰتِ فِي الْعُقَدِ ۝٤ وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ ۝٥ع',
      ],
      '۝', { flow: true },
    ),
  ],
};

export default page;
