/**
 * Page ৪ (printed page ৮ on the scan) — মাখরাজ: the 17 points of articulation.
 * Source: DOCX page 4 / PDF page 4. Status: draft.
 * Table columns are kept in the printed left-to-right order: ক্রমিক | বিবরণ | হরফ.
 * The extra lines for makhraj 15 (و / ب / م), printed between বিবরণ and হরফ, are placed in the বিবরণ cell.
 */
import { arRuns, banner, bn, br, scope } from '@/services/content/authoring';
import type { BookPage, Run, TableSection } from '@/types/content';

const TABLE = 'p008.makharij';

/** [serial, description, letters] exactly as printed. */
const ROWS: [string, string, string][] = [
  ['১ নাম্বার মাখরাজ', 'হলকের (কণ্ঠনালী) শুরু হতে', 'ء ه'],
  ['২ নাম্বার মাখরাজ', 'হলকের (কণ্ঠনালী) মধ্যখান হতে', 'ع ح'],
  ['৩ নাম্বার মাখরাজ', 'হলকের (কণ্ঠনালী) শেষ হতে', 'غ خ'],
  ['৪ নাম্বার মাখরাজ', 'জিহ্বার গোড়া তার বরাবর উপরের তালুর সঙ্গে লাগিয়ে', 'ق'],
  ['৫ নাম্বার মাখরাজ', 'জিহ্বার গোড়া থেকে একটু আগে বাড়িয়ে তার বরাবর\nউপরের তালুর সঙ্গে লাগিয়ে', 'ك'],
  ['৬ নাম্বার মাখরাজ', 'জিহ্বার মধ্যখান তার বরাবর উপরের তালুর সঙ্গে লাগিয়ে', 'ج ش ي'],
  ['৭ নাম্বার মাখরাজ', 'জিহ্বার গোড়ার কিনারা উপরের মাড়ির দাঁতের গোড়ার সঙ্গে লাগিয়ে', 'ض'],
  ['৮ নাম্বার মাখরাজ', 'জিহ্বার আগার কিনারা সামনের উপরের দাঁতের মাড়ির সঙ্গে লাগিয়ে', 'ل'],
  ['৯ নাম্বার মাখরাজ', 'জিহ্বার আগা তার বরাবর উপরের তালুর সঙ্গে লাগিয়ে', 'ن'],
  ['১০ নাম্বার মাখরাজ', 'জিহ্বার আগার পিঠ তার বরাবর উপরের তালুর সঙ্গে লাগিয়ে', 'ر'],
  ['১১ নাম্বার মাখরাজ', 'জিহ্বার আগা সামনের উপরের দুই দাঁতের গোড়ার সঙ্গে লাগিয়ে', 'ط د ت'],
  ['১২ নাম্বার মাখরাজ', 'জিহ্বার আগা সামনের নিচে দুই দাঁতের পেট ও আগার সঙ্গে লাগিয়ে', 'ص س ز'],
  ['১৩ নাম্বার মাখরাজ', 'জিহ্বার আগা সামনের উপরের দুই দাঁতের আগার সঙ্গে লাগিয়ে', 'ظ ذ ث'],
  ['১৪ নাম্বার মাখরাজ', 'নিচের ঠোঁটের পেট সামনের উপরের দুই দাঁতের আগার সঙ্গে লাগিয়ে', 'ف'],
  ['১৫ নাম্বার মাখরাজ', 'দুই ঠোঁট হতে', 'و ب م'],
  ['১৬ নাম্বার মাখরাজ', 'মুখের খালি জায়গা হতে মাদ উচ্চারিত হয়', 'بَا بُوْ بِيْ'],
  ['১৭ নাম্বার মাখরাজ', 'নাকের বাঁশি হতে গুন্নাহ উচ্চারিত হয়', 'اَنَّ عَمَّ'],
];

function makharijTable(): TableSection {
  const rows = ROWS.map(([serial, desc, ar], i) => {
    const rowId = `${TABLE}.m${i + 1}`;
    const el = scope(rowId);
    const description: Run[] = [bn(desc)];
    if (i === 14) {
      // Printed beside makhraj 15: which part of the lips each letter uses.
      description.push(
        br, ...arRuns(el, 'و'), bn(' দুই ঠোঁট গোল করে'),
        br, ...arRuns(el, 'ب'), bn(' দুই ঠোঁটের ভিজা অংশ'),
        br, ...arRuns(el, 'م'), bn(' দুই ঠোঁটের শুকনা অংশ'),
      );
    }
    return { id: rowId, cells: [[bn(serial)], description, arRuns(el, ar)] };
  });
  return {
    id: TABLE,
    kind: 'table',
    header: [[bn('ক্রমিক')], [bn('বিবরণ')], [bn('হরফ')]],
    widths: [1.15, 2.6, 1.15],
    rows,
  };
}

const page: BookPage = {
  id: 'p008',
  printedPage: 4,
  lessonId: 'lesson-01',
  status: 'draft',
  explanationAudioId: 'exp.p008',
  unresolved: ['U-007'],
  sections: [
    banner('p008.title', 'মাখরাজ'),
    {
      id: 'p008.facts',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◀ হরফ উচ্চারণের স্থানকে মাখরাজ বলে ।'), br, bn('◀ আরবী হরফ ২৯টি'), br, bn('◀ মাখরাজ ১৭টি')],
    },
    makharijTable(),
  ],
};

export default page;
