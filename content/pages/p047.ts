/**
 * Page ৪৩ (printed page ৪৭ on the scan) — একাদশ পাঠ: পাঠ অনুশীলনী, continued (Quranic reading lines).
 * Source: DOCX page 43 / PDF page 43. Status: draft.
 * - The lines are one running text (flow): a phrase that continues onto the next printed line is one
 * -   tappable item, and every printed mark (○ ◆ ▪) is shown after its phrase.
 */
import { verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p047',
  printedPage: 43,
  lessonId: 'lesson-11',
  status: 'draft',
  explanationAudioId: 'exp.p047',
  unresolved: ['U-038', 'U-039'],
  sections: [
    verse(
      'p047.lines',
      [
        'صَفًّا صَفًّا ○ نَفْسٌ شَيْئًا ▪ سَلٰمٌ قَوْلًا مِّنْ رَّبٍّ رَّحِيْمٍ ○',
        'وَنَخِيْلٌ صِنْوَانٌ ▪ مِنْ مَّآءٍ صَدِيْدٍ ○ ذُرِّيَّةً ضِعٰفًا ▪',
        'قُوَّةٍ ضَعْفًا ▪ تِلْكَ اِذًا قِسْمَةٌ ضِيْزًا ○ صَعِيْدًا طَيِّبًا ▪',
        'سَمٰوٰتٍ طِبَاقًا ○ خَالِدًا فِيْهَا ▪ وَمَا يَنْطِقُ ▪ قَوْمٌ طَاغُوْنَ ▪',
        'فَاكِهَةٍ زَوْجُهَا ▪ رُكَّعًا سُجَّدًا ▪ يَبْتَغُوْنَ فَضْلًا ▪',
        'مَنْ يَّشَآءُ ▪ سَنَةً يَّتِيْهُوْنَ ▪ صِرَاطًا مُّسْتَقِيْمًا ▪',
        'مَلْجَاً يَّوْمَئِذٍ ▪ مِنْ وَّرَآئِهِمْ ▪ مَغْفِرَةً وَّاَجْرًا ▪',
        'اَمْ لَهُمْ سُلَّمٌ يَّسْتَمِعُوْنَ ▪ مِنْ وَّلِيٍّ ▪ مِنْ مِّثْلِهٖ ▪',
        'جَنّٰتٍ وَّعُيُوْنٍ ○ هٰذَا نَذِيْرٌ مِّنَ النُّذُرِ الْاُوْلٰى ▪',
        'رَحِيْمٌ وَّدُوْدٌ ▪ نُوْرًا نَّهْدِيْ بِهٖ ▪ شَاعِرٌ نَّتَرَبَّصُ ▪',
        'اِلٰى شَيْءٍ نُّكُرٍ ○ فَمَنْ نَّكَثَ ▪ كَثِيْرًا تَاْخُذُوْنَهَا ▪',
      ],
      '▪', { flow: true },
    ),
  ],
};

export default page;
