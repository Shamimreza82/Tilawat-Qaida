/**
 * Page ২৭ (printed page ৩১ on the scan) — সপ্তম পাঠ: অনুশীলনী (22 review questions for lessons 5–7) and ২য় মডেল টেস্ট.
 * Source: DOCX page 27 / PDF page 27. Status: draft.
 * - The model-test table keeps the printed left-to-right columns: number | subject | content; the
 * -   working-days line is printed above it (২য় ও ৩য় শ্রেণি on the left, নার্সারি ও ১ম শ্রেণি on the right).
 */
import { banner, bn, br, heading } from '@/services/content/authoring';
import type { BookPage, TableSection } from '@/types/content';

/** [number, subject, content] as printed, top to bottom (the table reads left to right). */
const TEST_ROWS: [string, string, string][] = [
  ['১', 'তিলাওয়াত কায়দা', '৫ম থেকে ৭ম পাঠ'],
  ['২', 'তাজবীদ', 'মাদ ও লীনের পরিচয়, ক্বলক্বলাহ, ওয়াজিব গুন্নাহ, আল্লাহ শব্দ'],
  ['৩', 'সূরা মুখস্থ', 'সূরা ইখলাস ও সূরা লাহাব'],
  ['৪', 'আয়াতুল কুরআন', '২টি (চরিত্র ও সহীহ কুরআন তিলাওয়াত বিষয়ক ১টি করে)'],
  ['৫', 'মাসনূন দু’আ', 'ঘুমাবার পূর্বে, ঘুম থেকে উঠে, মাসজিদে প্রবেশ ও মাসজিদ হতে বের হবার সময়'],
  ['৬', 'হাদিস', '২টি (লজ্জা ও কুরআন শিক্ষা বিষয়ক ১টি করে)'],
  ['৭', 'মাসআলাহ', 'তায়াম্মুমের ফরয, অজু করার নিয়ম'],
  ['৮', 'হাতের লেখা', 'প্রতিদিন তিলাওয়াত কায়দার যে অংশ পড়বে তা পেন্সিলের সাহায্যে খাতায় লিখবে'],
];

const modelTest: TableSection = {
  id: 'p031.model-test',
  kind: 'table',
  widths: [1, 4, 8],
  rows: TEST_ROWS.map(([no, subject, content], i) => ({
    id: `p031.model-test.r${i + 1}`,
    cells: [[bn(no)], [bn(subject)], [bn(content)]],
  })),
};

const page: BookPage = {
  id: 'p031',
  printedPage: 27,
  lessonId: 'lesson-07',
  status: 'draft',
  explanationAudioId: 'exp.p031',
  unresolved: ['U-022'],
  sections: [
    heading('p031.exercise-title', bn('অনুশীলনী')),
    {
      id: 'p031.questions',
      kind: 'paragraph',
      style: 'plain',
      runs: [
        bn('■ মাদ্দ অর্থ কি? মাদ্দ কাকে বলে?'),
        br, bn('■ মাদ্দের হরফ কয়টি ও কি কি?'),
        br, bn('■ মাদ্দের হরফ কিভাবে পড়তে হয়? উদাহরণসহ বল'),
        br, bn('■ মাদ্দের হরকত কয়টি ও কি কি?'),
        br, bn('■ মাদ্দের হরকত কিভাবে পড়তে হয়? উদাহরণসহ বল'),
        br, bn('■ লীন অর্থ কি? লীনের হরফ কয়টি ও কি কি?'),
        br, bn('■ লীনের হরফ কিভাবে পড়তে হয়? উদাহরণসহ বল'),
        br, bn('■ জযম কাকে বলে?'),
        br, bn('■ জযম ওয়ালা হরফ কিভাবে পড়তে হয়?'),
        br, bn('■ ক্বলক্বলাহ অর্থ কি?'),
        br, bn('■ ক্বলক্বলাহর হরফ কয়টি ও কি কি?'),
        br, bn('■ ক্বলক্বলাহ কখন করতে হয়?'),
        br, bn('■ তাশদীদ কাকে বলে?'),
        br, bn('■ তাশদীদ ওয়ালা হরফ কিভাবে পড়তে হয়?'),
        br, bn('■ তাশদীদের ডানে কোন কোন হরফ পড়া যায় না?'),
        br, bn('■ গুন্নাহ কাকে বলে?'),
        br, bn('■ ওয়াজিব গুন্নাহর হরফ কয়টি ও কি কি?'),
        br, bn('■ ওয়াজিব গুন্নাহ কাকে বলে?'),
        br, bn('■ আল্লাহ শব্দ কয় প্রকারে পড়তে হয় ও কি কি? উদাহরণসহ বল'),
        br, bn('■ আল্লাহ শব্দ কখন পুর হয়? উদাহরণসহ বল'),
        br, bn('■ আল্লাহ শব্দ কখন বারিক হয়?'),
        br, bn('■ জযম ও তাশদীদের পাঠ অনুশীলন দু’টি বানান করে পড়'),
      ],
    },
    banner('p031.test-title', '২য় মডেল টেস্ট'),
    {
      id: 'p031.test-days',
      kind: 'table',
      widths: [3, 2, 3],
      rows: [{ id: 'p031.test-days.r1', cells: [[bn('২য় ও ৩য় শ্রেণি : ২৬ দিন')], [bn('কার্যদিবস')], [bn('নার্সারি ও ১ম শ্রেণি : ৩২ দিন')]] }],
    },
    modelTest,
  ],
};

export default page;
