/**
 * Page ২২ (printed page ২৬ on the scan) — ষষ্ঠ পাঠ: the sukun drills continued; sukun syllables and words; letters without a haraka.
 * Source: DOCX page 22 / PDF page 22. Status: draft.
 * - Drills are one letter (اَ اِ اُ) per row; the 9-to-a-row syllables are split 5 + 4 per printed row;
 * -   words 3 to a row and the phrases 2 to a row (printed 5 and 4). Reading order is unchanged.
 */
import { bn, grid, heading } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p026',
  printedPage: 22,
  lessonId: 'lesson-06',
  status: 'draft',
  explanationAudioId: 'exp.p026',
  unresolved: [],
  sections: [
    grid(
      'p026.sukun',
      3,
      [
        'اَعْ', 'اِعْ', 'اُعْ',
        'اَغْ', 'اِغْ', 'اُغْ',
        'اَفْ', 'اِفْ', 'اُفْ',
        'اَكْ', 'اِكْ', 'اُكْ',
        'اَلْ', 'اِلْ', 'اُلْ',
        'اَمْ', 'اِمْ', 'اُمْ',
        'اَنْ', 'اِنْ', 'اُنْ',
        'اَهْ', 'اِهْ', 'اُهْ',
        'اَءْ', 'اِءْ', 'اُءْ',
      ],
      { size: 'lg' },
    ),
    grid(
      'p026.syllables',
      5,
      [
        'مَسْ', 'بِسْ', 'بِلْ', 'مُسْ', 'عَمْ',
        'فِرْ', 'كُلْ', 'تَرْ', 'تَغْ', 'تَضْ',
        'مَغْ', 'بِكْ', 'نَخْ', 'نُشْ', 'بُكْ',
        'عَصْ', 'نَفْ', 'لَمْ', 'عَلْ', 'مَاْ',
        'نَعْ', 'لِلْ', 'كُمْ', 'مُعْ', 'فَلْ',
        'مِثْ', 'صَلْ',
      ],
      { size: 'lg', rowLengths: [5, 4, 5, 4, 5, 4] },
    ),
    grid(
      'p026.words',
      3,
      [
        'اَفْلَحَ', 'يَعْلَمُ', 'يَحْسَبُ',
        'اَعْبُدُ', 'اَلَمْ تَرَ', 'يَشْهَدُ',
        'يَخْرُجُ', 'اَهْلَكْتُ', 'يَشْرَبُ',
        'نَعْبُدُ', 'اَغْطَشَ', 'تَرْهَقُ',
        'كَيْدَهُمْ', 'اَمْهِلْهُمْ', 'اَلْقَتْ',
        'اَلْحَمْدُ', 'اَرْسَلَ', 'تَعْرِفُ',
        'تَرْمِيْهِمْ', 'عَلَيْهِمْ', 'يُؤْمِنُ',
        'فَلْيَعْبُدْ', 'اُخْرِجَ', 'يُوْسُفُ',
        'نَسْتَغْفِرُكَ',
      ],
      { size: 'md' },
    ),
    heading('p026.silent-title', bn('জযমের ডানে হরকত ছাড়া হরফ পড়া যায় না')),
    grid(
      'p026.silent',
      2,
      [
        'وَاهْجُرْهُمْ', 'وَاحْلُلْ',
        'بِالْغَيْبِ', 'وَاسْتَغْفِرْهُ',
        'وَالْيَوْمِ الْاٰخِرِ', 'وَالْمُسْلِمٰتِ',
        'وَالْمُؤْمِنِيْنَ', 'وَاِلَى الْاَرْضِ',
      ],
      { size: 'md' },
    ),
  ],
};

export default page;
