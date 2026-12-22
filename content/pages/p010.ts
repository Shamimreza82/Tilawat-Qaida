/**
 * Page ৬ (printed page ১০ on the scan) — kasra and damma with 28 letters; notebook arrangement exercise.
 * Source: DOCX page 6 / PDF page 6. Status: draft.
 * The book prints the same 28-letter order as page ৯ with a different haraka; the cells are built
 * from that printed order + the printed haraka, and content:validate checks every cell against the
 * extracted page text.
 */
import { banner, grid, letters, para } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const FATHA = 'َ';
const KASRA = 'ِ';
const DAMMA = 'ُ';

/** Printed row order (right-to-left), 4 rows × 7. */
const ROWS = [
  letters('ا ه ع ح غ خ ق'),
  letters('ك ج ش ي ض ل ن'),
  letters('ر ط د ت ص س ز'),
  letters('ظ ذ ث ف و ب م'),
];
const withMark = (mark: string) => ROWS.flat().map((l) => l + mark);

/** Notebook sample: each printed row = 7 with damma, 7 with kasra, 7 with fatha (right-to-left). */
const SAMPLE = ROWS.flatMap((row) => [DAMMA, KASRA, FATHA].flatMap((m) => row.map((l) => l + m)));

const page: BookPage = {
  id: 'p010',
  printedPage: 6,
  lessonId: 'lesson-02',
  status: 'draft',
  explanationAudioId: 'exp.p010',
  unresolved: [],
  sections: [
    banner('p010.kasra-title', 'যের দিয়ে ২৮ হরফের উচ্চারণ'),
    grid('p010.kasra', 7, withMark(KASRA), { size: 'lg' }),
    banner('p010.damma-title', 'পেশ দিয়ে ২৮ হরফের উচ্চারণ'),
    grid('p010.damma', 7, withMark(DAMMA), { size: 'lg' }),
    para('p010.notebook', '◉ তোমার খাতায় ২৮টি হরফ নিচের নিয়মে সাজিয়ে লিখে হরকত দাও'),
    grid('p010.notebook-sample', 21, SAMPLE, { size: 'sm' }),
  ],
};

export default page;
