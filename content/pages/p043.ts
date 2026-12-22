/**
 * Page ৩৯ (printed page ৪৩ on the scan) — দশম পাঠ: ইযহারে শাফাভী and অনুশীলনী; then একাদশ পাঠ (ر পড়ার নিয়ম) begins on the same page.
 * Source: DOCX page 39 / PDF page 39. Status: draft.
 * - The page is shared by lessons 10 and 11; it belongs to lesson 10 (lessons.json pageOwner).
 * - Words are printed 5 (and 7) to a row; on a phone 3 (and 4) to a row, same reading order.
 */
import { arText, banner, bn, br, grid, heading, verse } from '@/services/content/authoring';
import type { BookPage } from '@/types/content';

const page: BookPage = {
  id: 'p043',
  printedPage: 39,
  lessonId: 'lesson-10',
  status: 'draft',
  explanationAudioId: 'exp.p043',
  unresolved: [],
  sections: [
    heading('p043.izhar-title', bn('➜ ইযহারে শাফাভী :')),
    {
      id: 'p043.izhar',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('◖ ইযহারে শাফাভীর হরফ ২৬টি'), br, bn('◖ মীম সাকিনের বামে '), arText('م ، ب'), bn(' ব্যতীত অবশিষ্ট ২৬ হরফ হতে যে কোন ১ হরফ থাকলে মীম সাকিনকে গুন্নাহ ছাড়া পড়াকে ইযহারে শাফাভী বলে। যেমন-')],
    },
    grid(
      'p043.izhar-words',
      3,
      [
        'اَلْحَمْدُ', 'اَلَمْ تَرَ كَيْفَ', 'اَلَمْ يَجْعَلْ',
        'وَلَمْ يُولَدْ', 'وَبِحَمْدِكَ',
      ],
      { size: 'md', rowLengths: [3, 2] },
    ),
    verse(
      'p043.izhar-line',
      [
        'اَللّٰهُ يَسْتَهْزِئُ بِهِمْ وَيَمُدُّهُمْ فِي طُغْيَانِهِمْ يَعْمَهُونَ',
      ],
      '○',
    ),
    {
      id: 'p043.note',
      kind: 'paragraph',
      style: 'note',
      runs: [bn('বি: দ্র: মীম সাকিনের বামে '), arText('و'), bn(' এবং '), arText('ف'), bn(' থাকলে ইযহারে খাস, অবশ্যই মীম সাকিনকে পরিষ্কার করে গুন্নাহ ছাড়া পড়তে হয়।')],
    },
    heading('p043.exercise-title', bn('অনুশীলনী')),
    {
      id: 'p043.questions',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('❖ মীম সাকিন কাকে বলে? মীম সাকিন কয় প্রকারে পড়তে হয়?'), br, bn('❖ ইখফায়ে শাফাভী কাকে বলে? ইখফায়ে শাফাভীর হরফ কয়টি ও কি কি?'), br, bn('❖ ইদগামে শাফাভী কাকে বলে? ইদগামে শাফাভীর হরফ কয়টি ও কি কি?'), br, bn('❖ ইযহারে শাফাভী কাকে বলে? ইযহারে শাফাভীর হরফ কয়টি ও কি কি?')],
    },
    banner('p043.lesson11', 'একাদশ পাঠ'),
    banner('p043.title', 'ر পড়ার নিয়ম'),
    {
      id: 'p043.ra-intro',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('✹ '), arText('ر'), bn(' ২ প্রকারে পড়তে হয়'), br, bn('➜ পুর (মোটা), ➜ বারিক (পাতলা)'), br, bn('➜ ৫ অবস্থায় '), arText('ر'), bn(' পুর করে পড়তে হয়।')],
    },
    {
      id: 'p043.pur1',
      kind: 'paragraph',
      style: 'plain',
      runs: [bn('১. '), arText('ر'), bn(' এ যবর অথবা পেশ থাকলে সে '), arText('ر'), bn(' পুর করে পড়তে হয়। যেমন-')],
    },
    grid(
      'p043.pur1-words',
      4,
      [
        'رَحِيمٌ', 'رَبَّنَا', 'رُزِقُوا', 'رُبَمَا',
        'رَسُولٌ', 'حُشِرَتْ', 'اَلرَّحْمٰنُ',
      ],
      { size: 'md', rowLengths: [4, 3] },
    ),
  ],
};

export default page;
