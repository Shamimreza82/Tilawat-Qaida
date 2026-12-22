/**
 * Page ৫ (printed page ৯ on the scan) — দ্বিতীয় পাঠ: হরকত (الحركات); spelling method; fatha with 28 letters.
 * Source: DOCX page 5 / PDF page 5. Status: draft.
 * The "finger" table keeps the printed left-to-right column order: হরফ | হরকত | নিচে.
 */
import { arRuns, arText, banner, bn, br, grid, scope } from '@/services/content/authoring';
import type { BookPage, TableSection } from '@/types/content';

const FINGER = 'p009.finger';

function fingerTable(): TableSection {
  const el = scope(FINGER);
  const alif = () => arRuns(el, 'اَ');
  return {
    id: FINGER,
    kind: 'table',
    widths: [1, 1, 1],
    rows: [
      {
        id: `${FINGER}.where`,
        cells: [
          [bn('আঙ্গুল কোন জায়গায়?'), br, ...alif(), br, bn('হরফের সঙ্গে')],
          [bn('আঙ্গুল কোন জায়গায়?'), br, ...alif(), br, bn('হরকতের সঙ্গে')],
          [bn('আঙ্গুল কোন জায়গায়?'), br, ...alif(), br, bn('নিচে')],
        ],
      },
      {
        id: `${FINGER}.say`,
        cells: [
          [bn('হরফের সঙ্গে হাত রেখে কি বলতে হবে?'), br, bn('হরফের সঙ্গে হাত রেখে\nহরফের নাম')],
          [bn('হরকতের সঙ্গে হাত রেখে কি বলতে হবে?'), br, bn('হরকতের সঙ্গে হাত রেখে\nহরকতের নাম')],
          [bn('নিচে হাত রেখে কি বলতে হবে ?'), br, bn('নিচে হাত রেখে উভয়টার\nদিকে দেখে উচ্চারণ')],
        ],
      },
      {
        id: `${FINGER}.answer`,
        cells: [
          [bn('হরফের নাম কি ?'), br, bn('হামজাহ')],
          [bn('হরকতের নাম কি ?'), br, bn('যবর')],
          [bn('উচ্চারণ কি ?'), br, bn('আ')],
        ],
      },
    ],
  };
}

const HAMZA = 'p009.hamza';
const hamzaEl = scope(HAMZA);

const page: BookPage = {
  id: 'p009',
  printedPage: 5,
  lessonId: 'lesson-02',
  status: 'draft',
  explanationAudioId: 'exp.p009',
  unresolved: ['U-008'],
  sections: [
    banner('p009.lesson', 'দ্বিতীয় পাঠ'),
    { id: 'p009.title', kind: 'heading', runs: [bn('হরকত'), arText('الحركات (ـَ ـِ ـُ)')] },
    {
      id: 'p009.facts',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◐ এক যবর, এক যের ও এক পেশকে হরকত বলে ।'), br, bn('◐ হরকতের উচ্চারণ তাড়াতাড়ি করতে হয় ।')],
    },
    { id: 'p009.method', kind: 'paragraph', style: 'note', runs: [bn('বানানের সময় নিচের নিয়মে\nপ্রতিটি হরফে আঙ্গুল রাখবে')] },
    fingerTable(),
    {
      id: HAMZA,
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('◉ আলিফে যবর, যের, পেশ, জযম হলে\nঐ আলিফকে হামজাহ বলে । যথা :'),
        br,
        // Printed as "ء - اَ اِ اُ اْ"; each form is tappable on its own.
        ...arRuns(hamzaEl, 'ء'),
        bn(' - '),
        ...arRuns(hamzaEl, 'اَ'),
        ...arRuns(hamzaEl, 'اِ'),
        ...arRuns(hamzaEl, 'اُ'),
        ...arRuns(hamzaEl, 'اْ'),
      ],
    },
    banner('p009.fatha-title', 'যবর দিয়ে ২৮ হরফের উচ্চারণ'),
    grid(
      'p009.fatha',
      7,
      [
        'اَ', 'هَ', 'عَ', 'حَ', 'غَ', 'خَ', 'قَ',
        'كَ', 'جَ', 'شَ', 'يَ', 'ضَ', 'لَ', 'نَ',
        'رَ', 'طَ', 'دَ', 'تَ', 'صَ', 'سَ', 'زَ',
        'ظَ', 'ذَ', 'ثَ', 'فَ', 'وَ', 'بَ', 'مَ',
      ],
      { size: 'lg' },
    ),
    {
      id: 'p009.spelling',
      kind: 'paragraph',
      style: 'numbered',
      runs: [bn('বানান করার সময় তিনটি কাজ করতে হয়\n১. হরফ এবং হরকতের পরিচয় দেয়া\n২. তাজভীদের কায়েদাহ বলা\n৩. সহীহ-শুদ্ধ উচ্চারণ করা')],
    },
    {
      id: 'p009.example',
      kind: 'paragraph',
      style: 'numbered',
      runs: [bn('নমুনা\n* হামজায়ে যবর\n* হরকতের উচ্চারণ তাড়া তাড়ি করতে হয়\n* “আ”')],
    },
  ],
};

export default page;
