/**
 * Page ৪২ (printed page ৪৬ on the scan) — একাদশ পাঠ: পাঠ অনুশীলনী, continued (Quranic reading lines).
 * Source: DOCX page 42 / PDF page 42. Status: draft.
 * - The lines are one running text (flow): a phrase that continues onto the next printed line is one
 * -   tappable item, and every printed mark (○ ◆ ▪) is shown after its phrase.
 */
import { verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p046',
  printedPage: 42,
  lessonId: 'lesson-11',
  status: 'draft',
  explanationAudioId: 'exp.p046',
  unresolved: ['U-036', 'U-037'],
  sections: [
    verse(
      'p046.lines',
      [
        'فَصَلِّ لِرَبِّكَ وَانْحَرْ ○ مَا عَبَدْتُّمْ ◆ وَقَالَتْ طَّآئِفَةٌ ◆',
        'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ○ النَّجْمُ الثَّاقِبُ ○',
        'اَنْ لَّنْ يَّقْدِرَ عَلَيْهِ اَحَدٌ ○ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ ○',
        'مِنْ مَّنِيٍّ يُّمْنٰى ◆ اِنَّمَآ اَمْرُهٗٓ اِذَآ اَرَادَ شَيْئًا ◆',
        'فَمَا رَبِحَتْ تِّجَارَتُهُمْ ◆ لَكُمْ دِيْنُكُمْ وَلِيَ دِيْنِ ○',
        'قَالُوْآ اِنَّآ اُرْسِلْنَآ اِلٰى ◆ اِذَا زُلْزِلَتِ الْاَرْضُ ◆',
        'عَنْهُ مَالُهٗ وَمَا كَسَبَ ◆ كَالْفَرَاشِ الْمَبْثُوْثِ ◆',
        'وَلَقَدْ يَسَّرْنَا الْقُرْاٰنَ لِلذِّكْرِ فَهَلْ مِنْ مُّدَّكِرٍ ◆',
        'الرَّحْمٰنُ عَلَى الْعَرْشِ اسْتَوٰى ◆ وَمَا تِلْكَ بِيَمِيْنِكَ',
        'يٰمُوْسٰى ◆ رِزْقًا لَّكُمْ ◆ وَفِرْعَوْنَ ذِي الْاَوْتَادِ ◆',
      ],
      '◆', { flow: true },
    ),
  ],
};

export default page;
