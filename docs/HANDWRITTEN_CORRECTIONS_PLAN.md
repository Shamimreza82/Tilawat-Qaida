# Handwritten Corrections Plan

**Status:** plan only, checked against the repository on 2026-12-22. No app text or audio has been changed.

**Source:** a handwritten note with 10 corrections. The note uses the old printed page numbers; the app's page number is in brackets.

**How it was checked:** the page files, the scans in `assets/book-pages/`, the clip lengths and the cut times in `assets/audio/*/CREDITS.md`. Nobody has listened to the clips for this check. Items marked **Listen** need the Qari or another listener.

## 1. The 10 notes

| # | Page | Item | Finding | Action |
|---|---|---|---|---|
| 1 | 20 (10) | بنن | Text matches the scan. Clip `ar.drill.d1786a88`, 3.2 s. | **Listen** |
| 2 | 20 (10) | احد التحيات | These words match the scan. The note says alif is said twice. They are inside the 46.1 s clip for the whole line, `ar.verse.b5ca760d`. | **Listen**, then re-cut or re-record |
| 3 | 20 (10) | ؤ أ ئ | Text matches the scan. The note says all three must say only "hamza". Clips `ar.letter.b8ff4bd5` (2.3 s), `ar.letter.5326c036` (1.4 s), `ar.letter.46e5a9a9` (2.1 s). | **Listen** |
| 4 | 25 (21) | وَرُسُلِهٖ | Text matches the scan. The note says the spelling-out (বানান) is wrong. It is inside the 25.7 s clip `ar.word.295bbe10` (وَكُتُبِهٖ وَرُسُلِهٖ). | **Listen**, then re-cut or re-record |
| 5 | 25 (21) | اُرْ | Text matches the scan. The note says it should be hamza, ra, pesh: "উর". Clip `ar.drill.04ee34c5`, 3.1 s. | **Listen**, then re-cut or re-record |
| 6 | 27 (23) | عَبْدَهٗ | The scan shows عَبْدُهٗ (pesh); the app has zabar, as in the DOCX. What the recording says is **not confirmed**. | **Listen**, then correct the text (section 3) |
| 7 | 50 (46) | ছানা | The app has two items, split between وَتَبَارَكَ and اسْمُكَ. The two clips are back to back in `p050.wav` (0.66–10.35 s and 10.35–21.23 s). | Done 2026-12-22: joined into one item, `ar.verse.91c0b701`, with the new recording `new-re-record/46j.wav`. **Listen** |
| 8 | 52 (48) | اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ | Text matches the scan. The end of the note is unclear. Clip `ar.word.95f3c53a`, 5.5 s, was shared with page 44. | Done 2026-12-22: page 48 has its own clip, `ar.word.95f3c53a.p052`, from `new-re-record/48j.wav`; page 44 keeps the old one. **Listen** |
| 9 | 53 (49) | كُفُوًا اَحَدٌ | Text matches the scan. Clip `ar.verse.a4060722`, 5.6 s, was shared with page 42. | Done 2026-12-22: page 49 has its own clip, `ar.verse.a4060722.p053`, from `new-re-record/49j.wav`; page 42 keeps the old one. **Listen** |
| 10 | 54 (50) | اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ | Text matches the scan. The note does not say what is wrong. Clip `ar.word.de1fcfcc`, 6.9 s, was shared with page 44. | Done 2026-12-22: page 50 has its own clip, `ar.word.de1fcfcc.p054`, from `new-re-record/50j.wav`; page 44 keeps the old one. **Listen** |

## 2. Other differences between the scan and the app

These are not in the note. Do not change them without a decision from the Qari: the DOCX text was reviewed, so some may be deliberate corrections of the printed book.

| Page | Scan | App | Logged? |
|---|---|---|---|
| 20 (10) | مفطع | مقطع | Q-007 |
| 20 (10) | تمليك | تبليك | Q-007 |
| 20 (10) | والمؤ | والؤ | Q-007 |
| 20 (10) | يجب | يحب | No |
| 20 (10) | بخث | جخث | Mentioned in Q-007 as confirmed by the DOCX reviewer, but the scan looks like بخث |
| 20 (10) | غيت | غيث | No |
| 20 (10) | ططعفقكلمنهيا | ططعفقكلبنهيـا | No |
| 20 (10) | ان لله اله | ان لا اله | No (the scan looks like a misprint) |
| 25 (21) | خَيْرِهٖ | خَيْرَهٗ | No |
| 25 (21) | قَالُوْ يٰشُعَيْبُ | قَالُوْا يٰشُعَيْبُ | No |
| 27 (23) | اَبْصَارَهُمْ | اَبْصَارُهُمْ | No |
| 53 (49) | Ikhlas header: 4 ayat | اٰيَاتُهَا ٣ | U-050 says the scan shows ٣; the current scan shows 4 |
| 54 (50) | Quraysh header: 4 ayat | اٰيَاتُهَا ٣ | U-052 says the scan shows ٣; the current scan shows 4 |

This is not a full proofread of the seven pages.

## 3. Constraints on the fixes

- **Items 6 and 7 will fail `content:validate` as they stand.** The validator accepts only text found in `content/_extracted/pages.json` or `content/new-edition-text.json`. The extraction has عَبْدَهٗ, and it has the two ছানা lines separately. Check the new edition PDF (`ALL---.pdf`, not in the repository) and add the wording to `new-edition-text.json` only if the PDF prints it.
- **Changing the text changes the audio ID.** For item 6, the existing recording must be saved under the new ID, and only if it really says عَبْدُهٗ. For item 7, the joined item needs a new clip and the two old clips are retired.
- **The same words share one clip by default,** because the audio ID comes from the text. If a shared clip is wrong, replace that one clip and both pages are fixed. Since 2026-12-22 a page can have its own clip through `ownClips` (`docs/CONTENT_SCHEMA.md` §5).
- `docs/UNRESOLVED_CONTENT.md` is generated. Add new entries in `scripts/extract/build_docs.py`.

## 4. Steps

1. Make a small listening page with the clips from section 1 beside their text, so each can be marked right or wrong.
2. Check items 6 and 7 and the section 2 differences against the new edition PDF.
3. Correct items 6 and 7 in the text, with the audio changes in section 3.
4. For each clip marked wrong, look for a correct reading in the original take (`recordings/pNNN.wav`) and re-cut it. If there is none, list it for the Qari. No computer-generated voice.
5. Replace a shared clip (items 8–10) once if it is wrong, then check both pages that use it.
6. Log the doubts and add their IDs to each page's `unresolved` list. Pages stay `draft`.
7. Run `content:build`, `content:validate`, typecheck, lint and tests, then check the seven pages in the app.

## 5. Questions

1. Item 8: what does the end of the note say?
2. Item 10: what is wrong with the first ayah?
3. Can the Qari re-record short clips if the original take has no correct reading?
4. Section 2: which reading is right in each row?
