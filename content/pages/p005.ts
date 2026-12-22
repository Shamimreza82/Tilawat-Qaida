/**
 * Page ১ (printed page ৫ on the scan) — opening duas and the 29 letters (حروف الهجاء المفردة).
 * Source: DOCX page 1 / PDF page 1. Text copied verbatim from content/_extracted/pages.json
 * (DOCX confirmed corrections already applied). Status: draft — awaiting Qari sign-off.
 */
import { banner, grid, letters, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p005',
  printedPage: 1,
  lessonId: 'intro',
  status: 'draft',
  explanationAudioId: 'exp.p005',
  unresolved: ['U-001', 'U-002', 'U-003', 'Q-001'],
  sections: [
    verse('p005.bismillah', ['بِسْــــــــمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ']),
    verse('p005.dua-ilm', ['رَبِّ زِدْنِيْ عِلْمًا']),
    verse('p005.dua-sharh', [
      'رَبِّ اشْرَحْ لِيْ صَدْرِيْ ○ وَيَسِّرْ لِيْ اَمْرِيْ ○ وَاحْلُلْ عُقْدَةً مِّنْ لِّسَانِيْ ○ يَفْقَهُوْا قَوْلِيْ',
    ]),
    banner('p005.title', 'আরবী ২৯ হরফ', 'حروف الهجاء المفردة'),
    grid(
      'p005.alphabet',
      5,
      letters('ا ب ت ث ج  ح خ د ذ ر  ز س ش ص ض  ط ظ ع غ ف  ق ك ل م ن  و ه ء ي ے'),
      { size: 'xl', kind: 'letter' },
    ),
  ],
};

export default page;
