/**
 * Page ৪৪ (printed page ৪৮ on the scan) — একাদশ পাঠ: পাঠ অনুশীলনী, continued (Quranic reading lines).
 * Source: DOCX page 44 / PDF page 44. Status: draft.
 * - The lines are one running text (flow): a phrase that continues onto the next printed line is one
 * -   tappable item, and every printed mark (○ ◆ ▪) is shown after its phrase.
 */
import { verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p048',
  printedPage: 44,
  lessonId: 'lesson-11',
  status: 'draft',
  explanationAudioId: 'exp.p048',
  unresolved: ['U-040', 'U-041'],
  sections: [
    verse(
      'p048.lines',
      [
        'مِنْ بَيْنِ الصُّلْبِ وَالتَّرَآئِبِ ○ فَعَّالٌ لِّمَا يُرِيْدُ ○',
        'وَلَا تُخَاطِبْنِيْ فِي الَّذِيْنَ ظَلَمُوْا ◆ رَبِّ مُوْسٰى وَهٰرُوْنَ ◆',
        'لَهُمْ مَّا يَشَآءُوْنَ فِيْهَا وَلَدَيْنَا مَزِيْدٌ ○ بِالْخُنَّسِ',
        'الْجَوَارِ الْكُنَّسِ ○ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ○',
        'لَقَدْ خَلَقْنَا الْاِنْسَانَ فِيْٓ اَحْسَنِ تَقْوِيْمٍ ○ وَلَقَدْ',
        'يَسَّرْنَا الْقُرْاٰنَ لِلذِّكْرِ فَهَلْ مِنْ مُّدَّكِرٍ ○ يَوْمَ',
        'يَكُوْنُ النَّاسُ كَالْفَرَاشِ الْمَبْثُوْثِ ○ ذُو الْعَرْشِ',
        'الْمَجِيْدُ ○ لَنَسْفَعًا بِالنَّاصِيَةِ ○ كَطَيِّ السِّجِلِّ لِلْكُتُبِ ◆',
        'اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ ○ وَفِرْعَوْنَ ذِي الْاَوْتَادِ ○',
        'جَآءَتِ الطَّآمَّةُ الْكُبْرٰى ○ هُدًى لِّلْمُتَّقِيْنَ ○',
        'سَيُهْزَمُ الْجَمْعُ وَيُوَلُّوْنَ الدُّبُرَ ○ كَثِيْرًا وَّنِسَآءً ○',
      ],
      '○', { flow: true },
    ),
  ],
};

export default page;
