/**
 * Page ১১ (printed page ২১ on the scan) — তৃতীয় পাঠ: পাঠ অনুশীলনী (word practice), অনুশীলনী (questions), প্রথম মডেল টেস্ট.
 * Source: DOCX page 17 / PDF page 17. Status: draft.
 * - The 20 practice words are printed 8 to a row; on a phone they are 4 to a row, same reading order.
 * - Questions keep the printed ■ bullets. The model-test table keeps the printed left-to-right columns:
 *   number | subject | content; the working-days line is printed above it.
 */
import { banner, bn, grid, heading } from '@/services/content/authoring';
import type { BookPage, Section, TableSection } from '@/types/content';

const QUESTIONS = [
  '■  আরবী হরফ কয়টি এবং তা কয় ভাগে বিভক্ত করা হয়েছে?',
  '■  মোটা হরফ কয়টি ও কি কি ?',
  '■  নুক্তা ছাড়া হরফ কয়টি ও কি কি?',
  '■  উপরে ১ নুক্তা যুক্ত হরফ কয়টি ও কি কি?',
  '■  নিচে এক নুক্তা যুক্ত হরফ কয়টি ও কি কি?',
  '■  নিচে ২ নুক্তা ও উপরে ২ নুক্তা যুক্ত হরফ কয়টি ও কি কি?',
  '■  উপরে ৩ নুক্তা যুক্ত হরফ কয়টি ও কি কি?',
  '■  হরকত ১ যবর, ১ যের ও ১ পেশ দিয়ে ২৮টি হরফ উচ্চারণ কর',
  '■  মুরাক্কাব অর্থ কি ও মুরাক্কাব কাকে বলে?',
  '■  ا এর সঙ্গে কয় অবস্থায় কয়টি হরফ মুরাক্কাব হয়?',
  '■  و ى এর সঙ্গে কয় অবস্থায় কয়টি হরফ মুরাক্কাব হয়?',
  '■  ১৩ ও ৯ হরফের নকশাসহ হরফগুলো লিখ এবং নাম বল',
  '■  ا و ى এর সঙ্গে অবশিষ্ট কতটি হরফ মুরাক্কাব হয় না?',
  '■  যুক্তাক্ষরের পৃষ্ঠার হরফগুলো বল',
  '■  ২০ নং পৃষ্ঠার পাঠ অনুশীলনী বানান কর',
];

/** [number, subject, content] as printed, top to bottom. */
const TEST_ROWS: [string, string, string][] = [
  ['১', 'তিলাওয়াত কায়দা', '১ম থেকে ৪র্থ পাঠ'],
  ['২', 'সুরা মুখস্থ', 'সুরা ফাতিহা, সুরা নাস ও সুরা ফালাক'],
  ['৩', 'আয়াতুল কুরআন', '২টি (কুরআন শিক্ষা ও সালাত বিষয়ক ১টি করে)'],
  ['৪', 'দু‘আ', 'সালাম ও সালামের উত্তর, জ্ঞান বৃদ্ধি, খাবারের শুরু ও শেষে দু‘আ'],
  ['৫', 'হাদিস', '২টি (নিয়্যাত ও পবিত্রতা বিষয়ক ১টি করে)'],
  ['৬', 'মাসআলাহ', 'অযু ও গোসলের ফরয'],
  ['৭', 'হাতের লেখা', 'প্রতিদিন তিলাওয়াত কায়দার যে অংশ পড়বে তা পেন্সিলের সাহায্যে খাতায় লিখবে'],
];

const questions: Section = {
  id: 'p021.questions',
  kind: 'paragraph',
  style: 'plain',
  runs: QUESTIONS.flatMap((t, i) => (i === 0 ? [bn(t)] : [{ bn: '\n' }, bn(t)])),
};

const modelTest: TableSection = {
  id: 'p021.model-test',
  kind: 'table',
  widths: [1, 4, 8],
  rows: TEST_ROWS.map(([no, subject, content], i) => ({
    id: `p021.model-test.r${i + 1}`,
    cells: [[bn(no)], [bn(subject)], [bn(content)]],
  })),
};

const page: BookPage = {
  id: 'p021',
  printedPage: 11,
  lessonId: 'lesson-04',
  status: 'draft',
  explanationAudioId: 'exp.p021',
  unresolved: ['U-016', 'U-017'],
  sections: [
    banner('p021.practice-title', 'পাঠ অনুশীলনী'),
    grid(
      'p021.practice',
      4,
      [
        'لَنُفِدَ', 'تَبِعَكَ', 'وَزَهَقَ', 'وَخَشِىَ',
        'رُسُلِكَ', 'فَحَبِطَ', 'وَعَمِلَ', 'فَفَسَقَ',
        'وَفُتِحَتِ', 'فَخَرَجَ', 'شَجَرَةُ', 'فَنَسِىَ',
        'وَوُضِعَ', 'فَجُمِعَ', 'عُنُقِكَ', 'سَحَرَةُ',
        'بِيَدِكَ', 'وَعَمِلَكَ', 'خَلَقَكَ', 'وَرَضِىَ',
      ],
      { size: 'md' },
    ),
    heading('p021.exercise-title', bn('অনুশীলনী')),
    questions,
    banner('p021.test-title', 'প্রথম মডেল টেস্ট'),
    {
      id: 'p021.test-days',
      kind: 'table',
      widths: [3, 2, 3],
      rows: [{ id: 'p021.test-days.r1', cells: [[bn('নার্সারি ও ১ম শ্রেণি : ৪৩ দিন')], [bn('কার্যদিবস')], [bn('২য় ও ৩য় শ্রেণি : ৩৪ দিন')]] }],
    },
    modelTest,
  ],
};

export default page;
